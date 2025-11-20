import logging
import hashlib
from datetime import timedelta

from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
from .models import Employe, Absence, Conge, Presence, Penalite, Annonce, Notification 
from django.core.files import File
from io import BytesIO
import qrcode

logger = logging.getLogger(__name__)

# === QR CODE À LA CRÉATION D’UN EMPLOYÉ === #
@receiver(post_save, sender=Employe)
def generer_qr_code_employe(sender, instance, created, **kwargs):
    if created and not instance.qr_code:
        try:
            unique_data = f"EMP-PERMANENT:{instance.id}:{instance.user.username}"
            hash_data = hashlib.sha256(unique_data.encode()).hexdigest()[:20]
            qr_data = f"{unique_data}:{hash_data}"

            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_H,
                box_size=10,
                border=4,
            )
            qr.add_data(qr_data)
            qr.make(fit=True)
            img = qr.make_image(fill_color="black", back_color="white")

            buffer = BytesIO()
            img.save(buffer, format="PNG")
            filename = f"qr_employe_{instance.id}_permanent.png"
            instance.qr_code.save(filename, File(buffer), save=True)

            logger.info(f"QR code généré pour employé {instance.id}")
        except Exception as e:
            logger.error(f"Erreur QR code employé {instance.id}: {e}")

# === PÉNALITÉ AUTOMATIQUE POUR RETARDS RÉPÉTÉS === #
@receiver(post_save, sender=Presence)
def verifier_retards_employe(sender, instance, created, **kwargs):
    try:
        if instance.est_retard and not instance.penalite_appliquee:
            start_week = instance.date - timedelta(days=instance.date.weekday())
            end_week = start_week + timedelta(days=6)

            nb_retards = Presence.objects.filter(
                employe=instance.employe,
                est_retard=True,
                date__range=(start_week, end_week)
            ).count()

            if nb_retards >= 3:
                penalite = instance.employe.salaire * 0.02
                Penalite.objects.create(
                    employe=instance.employe,
                    montant=penalite,
                    motif=f"3 retards la semaine du {start_week}"
                )
                instance.penalite_appliquee = True
                instance.save()

                send_mail(
                    subject="Pénalité pour retards",
                    message=f"Bonjour {instance.employe.nom},\n\nVous avez cumulé 3 retards cette semaine. Une pénalité de {penalite:.2f}€ a été appliquée.",
                    from_email=settings.EMAIL_HOST_USER,
                    recipient_list=[instance.employe.email],
                    fail_silently=True
                )
    except Exception as e:
        logger.error(f"Erreur retard employé {instance.employe_id}: {e}")

# === CHANGEMENT DE STATUT D'ABSENCE === #
@receiver(pre_save, sender=Absence)
def gerer_justification_absence(sender, instance, **kwargs):
    if not instance.pk:
        return

    try:
        original = Absence.objects.get(pk=instance.pk)
        if original.statut_justification != instance.statut_justification:
            instance.date_justification = timezone.now().date()

            if instance.statut_justification == 'valide':
                _envoyer_notification_absence(instance, "validée")
            elif instance.statut_justification == 'refuse':
                instance.appliquer_penalite()
                _envoyer_notification_absence(instance, "refusée")
    except Exception as e:
        logger.error(f"Erreur justification absence {instance.pk}: {e}")

def _envoyer_notification_absence(absence, statut):
    try:
        send_mail(
            subject=f"Absence {statut}",
            message=f"Votre absence du {absence.date_debut} a été {statut}.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[absence.employe.email],
            fail_silently=True
        )
    except Exception as e:
        logger.error(f"Erreur envoi email absence {absence.id}: {e}")

# === CHANGEMENT DE STATUT DE CONGÉ === #
@receiver(pre_save, sender=Conge)
def gerer_validation_conge(sender, instance, **kwargs):
    if not instance.pk:
        return

    try:
        original = Conge.objects.get(pk=instance.pk)
        if original.statut != instance.statut:
            instance.date_traitement = timezone.now()

            if instance.statut == 'valide':
                jours = (instance.date_fin - instance.date_debut).days + 1
                instance.employe.solde_conges -= jours
                instance.employe.save()

            if instance.statut in ['valide', 'refuse']:
                _envoyer_notification_conge(instance)
    except Exception as e:
        logger.error(f"Erreur traitement congé {instance.pk}: {e}")

def _envoyer_notification_conge(conge):
    try:
        sujet = "Congé validé" if conge.statut == 'valide' else "Congé refusé"
        send_mail(
            subject=sujet,
            message=f"Votre congé du {conge.date_debut} au {conge.date_fin} a été {conge.statut}.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[conge.employe.email],
            fail_silently=True
        )
    except Exception as e:
        logger.error(f"Erreur envoi email congé {conge.id}: {e}")

@receiver(post_save, sender=Conge)
def decrementer_solde_conge(sender, instance, created, **kwargs):
    if instance.statut == 'valide' and not instance.utilise:
        jours = (instance.date_fin - instance.date_debut).days + 1
        employe = instance.employe
        employe.solde_conges -= jours
        employe.save()

        instance.utilise = True  # éviter re-décrémentation
        instance.save()


# === NOTIFICATION ADMIN NOUVELLE ABSENCE === #
@receiver(post_save, sender=Absence)
def notify_admin_employe_absence(sender, instance, created, **kwargs):
    if created:
        try:
            send_mail(
                subject=f"Nouvelle absence de {instance.employe.nom}",
                message=f"L'employé {instance.employe.nom} a déclaré une absence du {instance.date_debut} au {instance.date_fin}.",
                from_email=settings.EMAIL_HOST_USER,
                recipient_list=[settings.EMAIL_HOST_USER],
                fail_silently=True
            )
        except Exception as e:
            logger.error(f"Erreur email admin absence {instance.id}: {e}")



@receiver(post_save, sender=Annonce)
def notification_annonce(sender, instance, created, **kwargs):
    if created:
        for user in instance.destinataires.all():
            Notification.objects.create(
                user=user,
                message=f"Nouvelle annonce : {instance.titre}",
                is_read=False
            )
            send_mail(
                subject="Nouvelle annonce",
                message=f"Bonjour {user.first_name},\n\n{instance.contenu}",
                from_email="no-reply@entreprise.com",
                recipient_list=[user.email],
                fail_silently=True,
            )
