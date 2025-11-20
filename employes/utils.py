import qrcode
from io import BytesIO
from django.core.files import File
from django.core.mail import send_mail
from django.conf import settings
from datetime import datetime, timedelta, date
import openpyxl
from openpyxl.styles import Font
from django.utils import timezone
from django.template.loader import render_to_string
from django.db.models import Sum
from weasyprint import HTML
import os

from .models import Employe, Absence, Conge, Presence, Penalite

# -----------------------------
# QR Code
# -----------------------------
def generer_qr_code_employe(employe):
    data = f"EMPLOYE:{employe.id}:{employe.nom}:{employe.prenom}"
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")

    buffer = BytesIO()
    img.save(buffer, format="PNG")
    filename = f"qr_employe_{employe.id}_{datetime.now().strftime('%Y%m%d%H%M%S')}.png"
    employe.qr_code.save(filename, File(buffer), save=True)

# -----------------------------
# Email
# -----------------------------
def envoyer_notification_employe(employe, sujet, message):
    print(f"[SIMULATION] Notification employé : {employe.nom} - {sujet}")
    # Envoi d'email désactivé
    pass

def send_notification_email(subject, message, recipients):
    print(f"[SIMULATION] Notification admin : {subject} - Destinataires : {recipients}")
    # Envoi d'email désactivé
    pass

# -----------------------------
# PDF (fiche de paie)
# -----------------------------
def generer_fiche_paie_pdf(fiche_paie):
    html_string = render_to_string("fiche_paie_template.html", {"fiche": fiche_paie})
    pdf_file_path = os.path.join(settings.MEDIA_ROOT, 'fiches_paie', f"fiche_{fiche_paie.id}.pdf")
    os.makedirs(os.path.dirname(pdf_file_path), exist_ok=True)
    HTML(string=html_string).write_pdf(pdf_file_path)
    fiche_paie.fichier_pdf.name = f"fiches_paie/fiche_{fiche_paie.id}.pdf"
    fiche_paie.save()
    return fiche_paie.fichier_pdf.url

# -----------------------------
# Export Excel
# -----------------------------
def exporter_donnees_excel(queryset, model_name):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = f"Export_{model_name}"

    headers = []
    if model_name == 'Employe':
        headers = ["ID", "Nom", "Prénom", "Email", "Poste", "Salaire", "Solde Congés"]
    elif model_name == 'Conge':
        headers = ["ID", "Employé", "Date Début", "Date Fin", "Statut"]

    for col_num, header in enumerate(headers, 1):
        ws.cell(row=1, column=col_num, value=header).font = Font(bold=True)

    for row_num, obj in enumerate(queryset, 2):
        if model_name == 'Employe':
            data_row = [
                obj.id, obj.nom, obj.prenom, obj.email, obj.poste,
                obj.salaire, obj.solde_conges
            ]
        elif model_name == 'Conge':
            data_row = [
                obj.id,
                f"{obj.employe.nom} {obj.employe.prenom}",
                obj.date_debut,
                obj.date_fin,
                obj.get_statut_display()
            ]

        for col_num, value in enumerate(data_row, 1):
            ws.cell(row=row_num, column=col_num, value=value)

    # Ajustement des colonnes
    for col in ws.columns:
        max_length = 0
        for cell in col:
            try:
                if cell.value and len(str(cell.value)) > max_length:
                    max_length = len(str(cell.value))
            except:
                pass
        ws.column_dimensions[col[0].column_letter].width = (max_length + 2) * 1.2

    buffer = BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer

# -----------------------------
# Solde Congés
# -----------------------------
def calculer_solde_conges(employe):
    conges_utilises = Conge.objects.filter(
        employe=employe,
        statut='valide',
        date_debut__year=timezone.now().year
    ).aggregate(total=Sum('date_fin') - Sum('date_debut'))['total'] or 0
    return employe.solde_conges_annuel - conges_utilises

# -----------------------------
# Absences automatiques
# -----------------------------
def verifier_absences_automatiques():
    aujourdhui = timezone.now().date()
    seuil_justification = aujourdhui - timedelta(days=3)

    absences = Absence.objects.filter(
        date_debut__lte=seuil_justification,
        statut_justification='en_attente',
        type_absence='non_justifiee'
    )

    for absence in absences:
        absence.statut_justification = 'refuse'
        absence.save()
        # Option : appliquer pénalité manuellement ici

def detecter_absences_et_creer():
    today = date.today()
    nb_crees = 0
    employes = Employe.objects.all()

    for employe in employes:
        presence_today = employe.presence_set.filter(date=today).exists()
        absence_today = employe.absences.filter(date_debut=today).exists()

        if not presence_today and not absence_today:
            Absence.objects.create(
                employe=employe,
                type_absence='non_justifiee',
                date_debut=today,
                date_fin=today,
                statut_justification='en_attente',
                motif='Absence détectée automatiquement.',
                penalite_appliquee=False
            )
            send_mail(
                subject="Absence non justifiée détectée",
                message=f"Bonjour {employe.nom},\n\nNous avons détecté que vous n'avez pas marqué votre présence aujourd'hui ({today}).",
                from_email=settings.EMAIL_HOST_USER,
                recipient_list=[employe.email],
                fail_silently=True
            )
            nb_crees += 1

    return nb_crees

# -----------------------------
# Statistiques
# -----------------------------
def calcul_indicateurs_globaux():
    total_employes = Employe.objects.count()
    nb_jours = 22  # Hypothèse mensuelle
    total_attendu = total_employes * nb_jours
    total_absences = Absence.objects.filter(date_debut__month=date.today().month).count()
    taux_absenteisme = (total_absences / total_attendu) * 100 if total_attendu else 0

    total_heures = Presence.objects.aggregate(total=Sum('duree_travail'))['total'] or timedelta(0)
    productivite_moyenne = total_heures.total_seconds() / 3600 / total_employes if total_employes else 0

    return {
        'total_employes': total_employes,
        'taux_absenteisme': round(taux_absenteisme, 2),
        'productivite_moyenne': round(productivite_moyenne, 2)
    }

def apercu_global():
    return {
        'salaires_total': sum([e.salaire for e in Employe.objects.all()]),
        'conges_total': Conge.objects.count(),
        'absences_total': Absence.objects.count(),
        'presence_total': Presence.objects.count()
    }

