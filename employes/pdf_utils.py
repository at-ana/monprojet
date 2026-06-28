from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, black, white
from io import BytesIO
from datetime import datetime

def generate_fiche_paie_pdf(fiche):
    """Génère une fiche de paie professionnelle"""
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    
    # Couleurs
    blue_header = HexColor('#1e3a8a')
    light_gray = HexColor('#f3f4f6')
    dark_gray = HexColor('#374151')
    green_net = HexColor('#059669')
    
    left_margin = 50
    right_margin = width - 50
    y = height - 40
    
    # EN-TÊTE
    c.setFillColor(blue_header)
    c.rect(0, height - 80, width, 80, fill=True, stroke=False)
    c.setFillColor(white)
    c.setFont("Helvetica-Bold", 20)
    c.drawString(left_margin, height - 35, "ENTREPRISE RH")
    c.setFont("Helvetica", 10)
    c.drawString(left_margin, height - 55, "123 Rue de l'Entreprise")
    c.drawRightString(right_margin, height - 50, "BULLETIN DE PAIE")
    
    y = height - 100
    
    # PÉRIODE
    c.setFillColor(dark_gray)
    c.setFont("Helvetica-Bold", 12)
    mois_str = fiche.mois.strftime('%B %Y').upper()
    c.drawCentredString(width / 2, y, f"PÉRIODE: {mois_str}")
    y -= 30
    
    # INFORMATIONS EMPLOYEUR
    c.setFillColor(light_gray)
    c.rect(left_margin, y - 80, 230, 80, fill=True, stroke=True)
    c.setFillColor(black)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(left_margin + 5, y - 15, "EMPLOYEUR")
    c.setFont("Helvetica", 9)
    c.drawString(left_margin + 5, y - 30, "Raison sociale: ENTREPRISE RH")
    c.drawString(left_margin + 5, y - 45, "Adresse: 123 Rue de l'Entreprise")
    c.drawString(left_margin + 5, y - 60, "SIRET: 123 456 789 00000")
    
    # INFORMATIONS EMPLOYÉ
    c.setFillColor(light_gray)
    c.rect(right_margin - 230, y - 80, 230, 80, fill=True, stroke=True)
    c.setFillColor(black)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(right_margin - 225, y - 15, "SALARIÉ")
    c.setFont("Helvetica", 9)
    nom_complet = f"{fiche.employe.nom} {fiche.employe.prenom}"
    c.drawString(right_margin - 225, y - 30, f"Nom: {nom_complet}")
    c.drawString(right_margin - 225, y - 45, f"Poste: {fiche.employe.poste}")
    email_salarie = getattr(fiche.employe.user, "email", None) or fiche.employe.email or "—"
    c.drawString(right_margin - 225, y - 60, f"Email: {email_salarie}")
    
    y -= 110
    
    # TABLEAU RÉMUNÉRATION
    c.setFillColor(blue_header)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(left_margin, y, "RÉMUNÉRATION")
    y -= 25
    
    # Calculs
    salaire_brut = float(fiche.salaire_brut)
    penalites = float(fiche.penalites)
    cotisation_secu = salaire_brut * 0.076
    cotisation_retraite = salaire_brut * 0.115
    cotisation_chomage = salaire_brut * 0.024
    total_cotisations = cotisation_secu + cotisation_retraite + cotisation_chomage
    salaire_net_avant_pen = salaire_brut - total_cotisations
    salaire_net_final = float(fiche.salaire_net)
    
    # En-tête tableau
    c.setFillColor(blue_header)
    c.rect(left_margin, y - 20, 500, 20, fill=True, stroke=False)
    c.setFillColor(white)
    c.setFont("Helvetica-Bold", 9)
    c.drawString(left_margin + 5, y - 13, "LIBELLÉ")
    c.drawString(left_margin + 220, y - 13, "BASE")
    c.drawString(left_margin + 320, y - 13, "TAUX")
    c.drawString(left_margin + 400, y - 13, "MONTANT")
    y -= 25
    
    # Lignes du tableau
    c.setFillColor(black)
    c.setFont("Helvetica", 9)
    
    # Salaire de base
    c.drawString(left_margin + 5, y, "SALAIRE DE BASE")
    c.drawRightString(left_margin + 310, y, f"{salaire_brut:.2f} €")
    c.drawRightString(left_margin + 490, y, f"{salaire_brut:.2f} €")
    y -= 20
    
    # Cotisations
    c.setFont("Helvetica-Bold", 9)
    c.drawString(left_margin + 5, y, "COTISATIONS SOCIALES")
    y -= 15
    c.setFont("Helvetica", 8)
    c.drawString(left_margin + 15, y, "Sécurité sociale")
    c.drawRightString(left_margin + 310, y, f"{salaire_brut:.2f} €")
    c.drawRightString(left_margin + 380, y, "7.6%")
    c.drawRightString(left_margin + 490, y, f"-{cotisation_secu:.2f} €")
    y -= 15
    c.drawString(left_margin + 15, y, "Retraite")
    c.drawRightString(left_margin + 310, y, f"{salaire_brut:.2f} €")
    c.drawRightString(left_margin + 380, y, "11.5%")
    c.drawRightString(left_margin + 490, y, f"-{cotisation_retraite:.2f} €")
    y -= 15
    c.drawString(left_margin + 15, y, "Assurance chômage")
    c.drawRightString(left_margin + 310, y, f"{salaire_brut:.2f} €")
    c.drawRightString(left_margin + 380, y, "2.4%")
    c.drawRightString(left_margin + 490, y, f"-{cotisation_chomage:.2f} €")
    y -= 20
    
    # Total cotisations
    c.setFont("Helvetica-Bold", 9)
    c.drawString(left_margin + 5, y, "TOTAL COTISATIONS")
    c.drawRightString(left_margin + 490, y, f"-{total_cotisations:.2f} €")
    y -= 20
    
    # Net avant pénalités
    c.drawString(left_margin + 5, y, "SALAIRE NET AVANT RETENUES")
    c.drawRightString(left_margin + 490, y, f"{salaire_net_avant_pen:.2f} €")
    y -= 20
    
    # Pénalités
    if penalites > 0:
        c.setFont("Helvetica-Bold", 9)
        c.drawString(left_margin + 5, y, "RETENUES / PÉNALITÉS")
        y -= 15
        c.setFont("Helvetica", 8)
        c.drawString(left_margin + 15, y, "Pénalités retards/absences")
        c.drawRightString(left_margin + 490, y, f"-{penalites:.2f} €")
        y -= 25
    
    # NET À PAYER
    c.setFillColor(green_net)
    c.rect(left_margin, y - 30, right_margin - left_margin, 30, fill=True, stroke=False)
    c.setFillColor(white)
    c.setFont("Helvetica-Bold", 14)
    c.drawString(left_margin + 10, y - 18, "NET À PAYER:")
    c.drawRightString(right_margin - 10, y - 18, f"{salaire_net_final:.2f} €")
    
    y -= 50
    
    # PIED DE PAGE
    c.setFillColor(dark_gray)
    c.setFont("Helvetica", 7)
    c.drawString(left_margin, 40, "Ce bulletin de paie doit être conservé sans limitation de durée.")
    c.drawString(left_margin, 30, f"Document généré le {datetime.now().strftime('%d/%m/%Y à %H:%M')}")
    
    c.setFillColor(blue_header)
    c.setFont("Helvetica", 8)
    c.drawCentredString(width / 2, 15, "ENTREPRISE RH - Bulletin de paie - Page 1/1")
    
    # Finaliser
    c.showPage()
    c.save()
    buffer.seek(0)
    
    return buffer