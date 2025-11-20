from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from io import BytesIO
from datetime import datetime

def generate_fiche_paie_pdf(fiche):
    """
    Génère un PDF de fiche de paie à partir d'une instance FicheDePaie
    et retourne un fichier en mémoire (BytesIO)
    """
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)

    # Mise en page
    width, height = A4
    y = height - 40

    # En-tête
    p.setFont("Helvetica-Bold", 16)
    p.drawString(50, y, f"FICHE DE PAIE - {fiche.mois.strftime('%B %Y')}")
    y -= 40

    # Informations personnelles
    p.setFont("Helvetica", 12)
    p.drawString(50, y, f"Nom complet : {fiche.employe.nom} {fiche.employe.prenom}")
    y -= 20
    p.drawString(50, y, f"Poste : {fiche.employe.poste}")
    y -= 20
    p.drawString(50, y, f"Période : {fiche.mois.strftime('%d/%m/%Y')}")
    y -= 30

    # Détail salarial
    p.setFont("Helvetica-Bold", 14)
    p.drawString(50, y, "Détails du salaire")
    y -= 20

    p.setFont("Helvetica", 12)
    p.drawString(50, y, f"Salaire brut     : {fiche.salaire_brut:.2f} DA")
    y -= 20
    p.drawString(50, y, f"Total pénalités  : -{fiche.penalites:.2f} DA")
    y -= 20
    p.drawString(50, y, f"Salaire net      : {fiche.salaire_net:.2f} DA")
    y -= 40

    # Signature
    p.setFont("Helvetica-Bold", 12)
    p.drawString(50, y, "Signature RH : ________________________")

    # Finaliser
    p.showPage()
    p.save()
    buffer.seek(0)

    return buffer

