from django.core.management.base import BaseCommand
from django.core.mail import send_mail
from employes.models import Employe
from django.conf import settings

class Command(BaseCommand):
    help = "Envoie un rappel quotidien aux employés pour marquer leur présence"

    def handle(self, *args, **kwargs):
        employes = Employe.objects.filter(user__is_active=True)

        for emp in employes:
            user = emp.user
            if not user.email:
                continue  # ignorer ceux sans email

            subject = "⏰ Rappel de présence"
            message = (
                f"Bonjour {user.first_name},\n\n"
                f"Ceci est un rappel automatique pour vous rappeler de marquer votre présence ce matin.\n"
                f"Veuillez utiliser votre QR code entre 08h00 et 08h15.\n\n"
                f"Merci.\n"
            )

            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )

        self.stdout.write(self.style.SUCCESS("📧 Rappel de présence envoyé à tous les employés actifs."))
