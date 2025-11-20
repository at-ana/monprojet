import qrcode
from io import BytesIO
from django.core.files import File
from employes.models import Employe
import hashlib
import os
from django.conf import settings
import logging

# Configuration du logger
logger = logging.getLogger(__name__)

def generate_employee_qr_code(employee):
    """
    Génère un QR Code unique et permanent pour un employé
    """
    try:
        # Vérifier si un QR Code existe déjà
        if employee.qr_code:
            logger.info(f"QR Code existe déjà pour l'employé {employee.id}")
            return False

        # Données permanentes et uniques
        unique_data = f"EMP-PERMANENT:{employee.id}:{employee.user.username}"
        
        # Hash pour sécurité supplémentaire
        hash_data = hashlib.sha256(unique_data.encode()).hexdigest()[:20]
        qr_data = f"{unique_data}:{hash_data}"

        # Configuration du QR Code
        qr = qrcode.QRCode(
            version=1,
            error_correction=qrcode.constants.ERROR_CORRECT_H,
            box_size=10,
            border=4,
        )
        qr.add_data(qr_data)
        qr.make(fit=True)

        # Création de l'image
        img = qr.make_image(fill_color="black", back_color="white")

        # Sauvegarde dans un buffer
        buffer = BytesIO()
        img.save(buffer, format="PNG")
        buffer.seek(0)

        # Nom de fichier unique et permanent
        filename = f"qr_codes/employee_{employee.id}_permanent.png"

        # Sauvegarde dans le modèle
        employee.qr_code.save(filename, File(buffer), save=True)
        logger.info(f"QR Code permanent généré pour l'employé {employee.id}")

        return True

    except Exception as e:
        logger.error(f"Erreur génération QR Code employé {employee.id}: {str(e)}")
        return False

def generate_all_missing_qr_codes():
    """
    Génère les QR Codes manquants pour tous les employés actifs
    """
    try:
        count = 0
        employees = Employe.objects.filter(user__is_active=True, qr_code__isnull=True)
        
        for employee in employees:
            if generate_employee_qr_code(employee):
                count += 1
        
        logger.info(f"{count} QR Codes permanents générés")
        return count
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération des QR Codes: {str(e)}")
        return 0

def get_qr_code_data(employee):
    """
    Récupère les données du QR Code d'un employé
    """
    if not employee.qr_code:
        return None
        
    try:
        # Lecture des données encodées
        # Note: En production, utilisez une librairie spécialisée pour décoder les QR Codes
        unique_data = f"EMP-PERMANENT:{employee.id}:{employee.user.username}"
        hash_data = hashlib.sha256(unique_data.encode()).hexdigest()[:20]
        return f"{unique_data}:{hash_data}"
    except Exception as e:
        logger.error(f"Erreur lecture données QR Code {employee.id}: {str(e)}")
        return None

def verify_qr_code(employee, qr_input):
    """
    Vérifie si un QR Code scanné correspond à l'employé
    """
    if not employee.qr_code:
        return False
        
    expected_data = get_qr_code_data(employee)
    return expected_data and (qr_input.strip() == expected_data)
