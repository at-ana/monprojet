from django.contrib.auth.backends import ModelBackend
from django.contrib.auth import get_user_model

class EmailBackend(ModelBackend):
    """
    Authentifie un utilisateur via son email (au lieu du nom d'utilisateur).
    Compatible avec DRF et l'admin Django.
    """
    def authenticate(self, request, email=None, username=None, password=None, **kwargs):
        # Supporte "email" ou "username" (car DRF utilise "username" dans JWT par défaut)
        email = email or username or kwargs.get('email')
        UserModel = get_user_model()

        try:
            user = UserModel.objects.get(email=email)
        except UserModel.DoesNotExist:
            return None

        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None


