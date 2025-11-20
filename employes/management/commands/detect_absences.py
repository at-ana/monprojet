from django.core.management.base import BaseCommand
from django.utils.timezone import now
from datetime import date
from yourapp.models import Absence, Employe
from django.core.mail import send_mail
from django.conf import settings

class Command(BaseCommand):
    help = "Détecte les absences non justifiées des employés pour la journée et crée les absences correspondantes."

    def handle(self, *args, **kwargs):
        aujourd_hui = date.today()
        employes = Employe.objects.all()

        for employe in employes:
            # Vérifier la présence aujourd'hui (pas de présence = absence)
            presence_aujourdhui = employe.presence_set.filter(date=aujourd_hui).exists()

            if not presence_aujourdhui:
                absence_existante = Absence.objects.filter(
                    employe=employe,
                    date_debut=aujourd_hui,
                    date_fin=aujourd_hui,
                    type_absence='non_justifiee'
                ).exists()

                if not absence_existante:
                    Absence.objects.create(
                        employe=employe,
                        date_debut=aujourd_hui,
                        date_fin=aujourd_hui,
                        type_absence='non_justifiee',
                        statut_justification='en_attente',
                        motif='Absence automatique détectée (pas de présence enregistrée).'
                    )

                    # Envoi d'email à employé + admin
                    sujet = "Absence non justifiée détectée"
                    message = (
                        f"Bonjour {employe.nom},\n\n"
                        f"Une absence non justifiée a été détectée pour la date {aujourd_hui}.\n"
                        "Merci de fournir un justificatif si nécessaire."
                    )
                    destinataires = [employe.email, settings.EMAIL_HOST_USER]
                    send_mail(sujet, message, settings.EMAIL_HOST_USER, destinataires, fail_silently=True)

        self.stdout.write(self.style.SUCCESS('Détection et création des absences terminée.'))



def detecter_absences_et_creer():
    """
    Cette fonction recherche tous les employés qui n'ont pas de présence enregistrée
    pour la date d'hier (ou date passée en paramètre si besoin), crée une absence
    non justifiée automatiquement, et envoie un email + notification.

    À appeler quotidiennement (cron ou tâche planifiée).
    """

    hier = timezone.now().date() - timedelta(days=1)
    employes = Employe.objects.all()

    for emp in employes:
        # Vérifier s'il y a une présence enregistrée pour "hier"
        presence = Presence.objects.filter(employe=emp, date=hier).first()
        if not presence:
            # Vérifier s'il existe déjà une absence non justifiée pour cette date
            absence_existante = Absence.objects.filter(
                employe=emp,
                date_debut=hier,
                date_fin=hier,
                type_absence='non_justifiee'
            ).exists()

            if not absence_existante:
                # Créer absence non justifiée
                absence = Absence.objects.create(
                    employe=emp,
                    date_debut=hier,
                    date_fin=hier,
                    type_absence='non_justifiee',
                    statut_justification='en_attente'
                )

                # Envoyer email à l'employé et admin
                send_mail(
                    subject="Absence non justifiée détectée",
                    message=(
                        f"Bonjour {emp.nom},\n\n"
                        f"Aucune présence n'a été détectée le {hier}. "
                        f"Une absence non justifiée a été automatiquement créée. "
                        f"Merci de soumettre un justificatif sous 3 jours ou une pénalité sera appliquée.\n\n"
                        "Cordialement,\nAdministration"
                    ),
                    from_email=settings.EMAIL_HOST_USER,
                    recipient_list=[emp.email, settings.EMAIL_HOST_USER],
                    fail_silently=True
                    
        
 class Command(BaseCommand):
    help = "Créer automatiquement des absences pour les employés qui n'ont pas marqué leur présence aujourd'hui, envoyer un email et une notification"

    def handle(self, *args, **kwargs):
        today = timezone.localdate()
        three_days_ago = today - timedelta(days=3)

        # Récupérer tous les employés actifs (exclure admin si nécessaire)
        employes = Employe.objects.filter(is_active=True)

        for employe in employes:
            # Vérifier si présence marquée aujourd'hui
            presence_today = Presence.objects.filter(employe=employe, date_presence=today).exists()

            # Vérifier si absence déjà créée aujourd'hui (pour éviter doublon)
            absence_today = Absence.objects.filter(employe=employe, date_absence=today).exists()

            if not presence_today and not absence_today:
                # Créer une absence
                absence = Absence.objects.create(
                    employe=employe,
                    date_absence=today,
                    justifie=False,
                    motif="Absence non justifiée automatique"
                )

                # Envoyer un email à l'employé
                subject = "Notification d'absence non justifiée"
                message = (
                    f"Bonjour {employe.nom},\n\n"
                    f"Nous avons constaté que vous n'avez pas marqué votre présence aujourd'hui ({today}).\n"
                    "Merci de bien vouloir justifier votre absence dans un délai de 3 jours, sous peine d'application d'une pénalité.\n\n"
                    "Cordialement,\nL'équipe RH"
                )
                send_mail(
                    subject,
                    message,
                    settings.DEFAULT_FROM_EMAIL,
                    [employe.email],
                    fail_silently=False,
                )

                # Créer une notification pour l'admin
                Notification.objects.create(
                    user=None,  # Si admin, ou ajouter un système pour cibler les admins
                    message=f"L'employé {employe.nom} {employe.prenom} est absent sans justification aujourd'hui {today}.",
                    is_read=False
                )

                self.stdout.write(self.style.SUCCESS(
                    f"Absence créée et notifications envoyées pour {employe.nom} {employe.prenom}."
                ))

        self.stdout.write(self.style.SUCCESS("Vérification des absences terminée."))  
