from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _


class EmployesConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'employes'
    verbose_name = _("Gestion des Employés")

    def ready(self):
        # Activation des signaux
        import employes.signals

        # Optionnel : Valider la configuration email à l'initialisation
        self._validate_email_config()

    def _validate_email_config(self):
        """Vérifie que les paramètres email essentiels sont définis."""
        from django.conf import settings
        required_settings = [
            'EMAIL_HOST_USER',
            'EMAIL_HOST_PASSWORD',
            'DEFAULT_FROM_EMAIL'
        ]

        for param in required_settings:
            if not getattr(settings, param, None):
                raise RuntimeError(
                    f"Le paramètre {param} est requis pour l'envoi d'e-mails dans l'application 'employes'."
                )

