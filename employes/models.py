from django.db import models
from django.contrib.auth.models import AbstractUser
from django.contrib.auth import get_user_model
from django.core.validators import RegexValidator
from datetime import date
from datetime import datetime, time, timedelta
from django.utils import timezone
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.models import BaseUserManager


class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("L'adresse e-mail est obligatoire")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('role', 'admin')  # Seulement si le champ `role` existe

        if not extra_fields.get('is_staff'):
            raise ValueError('Le superutilisateur doit avoir is_staff=True.')
        if not extra_fields.get('is_superuser'):
            raise ValueError('Le superutilisateur doit avoir is_superuser=True.')

        return self.create_user(email, password, **extra_fields)


class CustomUser(AbstractUser):
    ROLE_CHOICES = (
        ('admin', 'Administrateur'),
        ('employe', 'Employé'),
    )

    username = None  # Désactivation de username
    email = models.EmailField(unique=True)

    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='employe')
    doit_changer_mot_de_passe = models.BooleanField(default=False)

    USERNAME_FIELD = 'email'  # Email devient identifiant principal
    REQUIRED_FIELDS = []  # Aucun champ requis en plus de l'email et password
    objects = CustomUserManager()

    def __str__(self):
        return self.email


# --------------------------
# EMPLOYÉ
# --------------------------

class Employe(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, null=True, blank=True)
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    telephone = models.CharField(
        max_length=10,
        validators=[
            RegexValidator(regex=r'^0\d{9}$', message='Le numéro doit commencer par 0 et contenir 10 chiffres')],
        unique=True
    )
    poste = models.CharField(max_length=100)
    salaire = models.FloatField(default=0.0)
    date_naissance = models.DateField(null=True, blank=True)
    solde_conges = models.FloatField(default=30.0)  # par défaut 30 jours par an
    date_embauche = models.DateField(null=True, blank=True)
    nb_retards = models.IntegerField(default=0)
    qr_code = models.ImageField(upload_to='qrcodes/', blank=True, null=True)
    is_active = models.BooleanField(default=True)  # Pour filtrer les employés actifs
    penalite_totale = models.FloatField(default=0.0)

    def __str__(self):
        return f"{self.nom} {self.prenom}"

    def appliquer_penalite(self, motif, date_cible):
        penalite = (self.salaire * settings.PENALTY_PERCENTAGE) / 100
        self.penalite_totale += penalite
        self.save()
        Penalite.objects.create(employe=self, montant=penalite, motif=motif, date=timezone.now(), date_cible=date_cible)

        if self.user:
            send_mail(
                subject="Pénalité appliquée",
                message=f"Une pénalité de {penalite} a été appliquée pour : {motif} ({date_cible}).",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[self.user.email],
                fail_silently=True,
            )


# --------------------------
# ABSENCE
# --------------------------

class Absence(models.Model):
    TYPE_CHOICES = [
        ('maladie', 'Maladie'),
        ('conge_payé', 'Congé payé'),
        ('non_justifiee', 'Non justifiée'),
        ('justifiee', 'Justifiée'),
        ('deplacement_travail', 'Déplacement de travail'),
    ]

    STATUT_CHOICES = [
        ('en_attente', 'En attente'),
        ('valide', 'Validé'),
        ('refuse', 'Refusé'),
    ]

    type_absence = models.CharField(max_length=50, choices=TYPE_CHOICES, default='maladie')
    date_debut = models.DateField(default=date.today)
    date_fin = models.DateField(default=date.today)
    motif = models.TextField(blank=True, null=True)
    statut_justification = models.CharField(max_length=20, choices=STATUT_CHOICES, default='en_attente')
    penalite_appliquee = models.BooleanField(default=False)
    justificatif = models.FileField(upload_to='justificatifs/', blank=True, null=True)

    employe = models.ForeignKey('Employe', on_delete=models.CASCADE, related_name='absences')
    justifie_par = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='absences_validées'
    )
    date_justification = models.DateTimeField(null=True, blank=True)

    def jours_absence(self):
        return (self.date_fin - self.date_debut).days + 1

    def appliquer_penalite_si_refusee(self):
        if not self.penalite_appliquee and (
                self.statut_justification == 'refuse' or self.type_absence == 'non_justifiee'
        ):
            if self.employe.salaire > 0:
                jours = self.jours_absence()
                montant_par_jour = self.employe.salaire / 30
                total_penalite = montant_par_jour * jours
                self.employe.salaire -= total_penalite
                self.employe.save()
                self.penalite_appliquee = True
                self.save()

    def verifier_delai_justificatif(self):
        # Si pas de justificatif 3 jours après date_debut et toujours en attente, applique pénalité
        if self.statut_justification == 'en_attente':
            limite = self.date_debut + timedelta(days=3)
            if date.today() > limite:
                self.type_absence = 'non_justifiee'
                self.statut_justification = 'refuse'
                self.appliquer_penalite_si_refusee()
                self.save()


# --------------------------
# CONGE
# --------------------------

class Conge(models.Model):
    STATUT_CHOICES = [
        ('en_attente', 'En attente'),
        ('en_traitement', 'En traitement'),
        ('valide', 'Validé'),
        ('refuse', 'Refusé'),
    ]

    employe = models.ForeignKey('Employe', on_delete=models.CASCADE)
    date_debut = models.DateField()
    date_fin = models.DateField()
    motif = models.TextField(blank=True, null=True)
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES, default='en_attente')
    utilise = models.BooleanField(default=False)  # marquer si déjà décrémenté
    # Champ ajouté pour savoir si la demande a été vue par l'admin (pour pastille/notification)
    vu_par_admin = models.BooleanField(default=False)

    traite_par = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='conges_traite'
    )
    date_traitement = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Congé de {self.employe.nom} ({self.date_debut} → {self.date_fin})"

    def jours_demandes(self):
        return (self.date_fin - self.date_debut).days + 1


# NOTE: la validation du solde de congés est gérée par ValiderCongeView (source
# unique). L'ancien override save() ci-dessous reste volontairement au niveau
# module (inactif) pour éviter une double décrémentation du solde.
def save(self, *args, **kwargs):
    if self.pk:  # Si mise à jour
        old = Conge.objects.get(pk=self.pk)
        if old.statut != self.statut:
            if self.statut == 'valide':
                self.appliquer_validation()
            elif self.statut == 'refuse':
                self.envoyer_mail_refus()
    super().save(*args, **kwargs)


def appliquer_validation(self):
    jours = self.jours_demandes()
    if self.employe.solde_conges >= jours:
        self.employe.solde_conges -= jours
        self.employe.save()
        self.envoyer_mail_validation()
    else:
        self.statut = 'refuse'
        self.save()
        self.envoyer_mail_refus(solde_insuffisant=True)


def envoyer_mail_validation(self):
    sujet = "Congé validé"
    message = (
        f"Bonjour {self.employe.prenom},\n\n"
        f"Votre congé du {self.date_debut} au {self.date_fin} a été validé.\n"
        f"Votre solde restant est de {self.employe.solde_conges} jours.\n\n"
        f"Cordialement."
    )
    send_mail(
        sujet,
        message,
        settings.EMAIL_HOST_USER,
        [self.employe.email, settings.ADMIN_EMAIL],
        fail_silently=True
    )


def envoyer_mail_refus(self, solde_insuffisant=False):
    sujet = "Demande de congé refusée"
    if solde_insuffisant:
        raison = "en raison d’un solde de congés insuffisant"
    else:
        raison = "par l’administration"
    message = (
        f"Bonjour {self.employe.prenom},\n\n"
        f"Votre demande de congé du {self.date_debut} au {self.date_fin} a été refusée {raison}.\n\n"
        f"Cordialement."
    )
    send_mail(
        sujet,
        message,
        settings.EMAIL_HOST_USER,
        [self.employe.email, settings.ADMIN_EMAIL],
        fail_silently=True
    )


# --------------------------
# PRÉSENCE
# --------------------------

class Presence(models.Model):
    employe = models.ForeignKey(Employe, on_delete=models.CASCADE)
    date = models.DateField(default=timezone.now)
    heure_arrivee = models.TimeField(null=True, blank=True)
    heure_depart = models.TimeField(null=True, blank=True)
    est_retard = models.BooleanField(default=False)
    penalite_appliquee = models.BooleanField(default=False)
    duree_travail = models.DurationField(null=True, blank=True)  # ajout du champ durée

    def save(self, *args, **kwargs):
        heure_limite = time(8, 0)
        heure_sortie_min = time(18, 0)

        # Détection de retard
        if self.heure_arrivee and self.heure_arrivee > heure_limite:
            self.est_retard = True
            self.employe.nb_retards += 1
            self.employe.save()

            # Vérifier le nombre de retards dans la semaine
            start_week = self.date - timedelta(days=self.date.weekday())
            end_week = start_week + timedelta(days=6)
            nb_retards = Presence.objects.filter(
                employe=self.employe,
                est_retard=True,
                date__range=(start_week, end_week)
            ).count()

            # Appliquer la pénalité si >= 3
            if nb_retards >= 3 and not self.penalite_appliquee:
                self.penalite_appliquee = True
                penalite = self.employe.salaire * 0.02
                self.employe.salaire -= penalite
                self.employe.save()
                print(f"[SIMULATION] Pénalité appliquée à {self.employe.nom} : -{penalite:.2f}")

        # Calcul de durée de travail uniquement si arrivée et départ valides
        if self.heure_arrivee and self.heure_depart:
            if self.heure_depart >= heure_sortie_min:
                arrivee_dt = datetime.combine(self.date, self.heure_arrivee)
                depart_dt = datetime.combine(self.date, self.heure_depart)
                self.duree_travail = depart_dt - arrivee_dt
            else:
                self.heure_depart = None  # Ignore les départs avant 18:00
                self.duree_travail = None

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.employe.nom} - {self.date}"


# --------------------------
# JUSTIFICATION
# --------------------------

class Justification(models.Model):
    TYPE_CHOICES = (
        ('retard', 'Retard'),
        ('absence', 'Absence'),
    )
    employe = models.ForeignKey(Employe, on_delete=models.CASCADE)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    date_cible = models.DateField()
    date_soumission = models.DateField(auto_now_add=True)
    motif = models.TextField()
    etat = models.CharField(max_length=20, choices=[
        ('en_attente', 'En attente'),
        ('validee', 'Validée'),
        ('refusee', 'Refusée')
    ], default='en_attente')

    def __str__(self):
        return f"{self.type.upper()} - {self.employe} - {self.date_cible}"

    def verifier_etat(self):
        if self.etat == 'refusee':
            self.employe.appliquer_penalite(f"{self.type.capitalize()} refusé", self.date_cible)


# --------------------------
# PÉNALITÉ
# --------------------------

class Penalite(models.Model):
    employe = models.ForeignKey(Employe, on_delete=models.CASCADE)
    montant = models.DecimalField(max_digits=10, decimal_places=2)
    motif = models.CharField(max_length=255)
    date = models.DateField()
    date_cible = models.DateField()

    def __str__(self):
        return f"{self.employe} - {self.montant} ({self.motif})"


# --------------------------
# Fichepai
# --------------------------

class FicheDePaie(models.Model):
    employe = models.ForeignKey(Employe, on_delete=models.CASCADE, related_name='fiches_paie')
    mois = models.DateField()  # doit pointer vers le premier jour du mois
    salaire_brut = models.FloatField()
    penalites = models.FloatField(default=0.0)
    salaire_net = models.FloatField()
    fichier_pdf = models.FileField(upload_to='fiches_paie/', null=True, blank=True)

    class Meta:
        unique_together = ('employe', 'mois')

    def __str__(self):
        return f"Fiche de paie - {self.employe.nom} {self.mois.strftime('%B %Y')}"


# --------------------------
# Notification 
# --------------------------       

class Notification(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications'
    )
    employe = models.ForeignKey(
        Employe,
        null=True,
        blank=True,
        on_delete=models.SET_NULL)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    def __str__(self):
        return f"Notification pour {self.user.email} - {self.message[:30]}"


# --------------------------
# Annonce
# --------------------------

class Annonce(models.Model):
    User = get_user_model()
    titre = models.CharField(max_length=200)
    contenu = models.TextField()
    date_publication = models.DateTimeField(auto_now_add=True)
    date_expiration = models.DateTimeField(null=True, blank=True)
    auteur = models.ForeignKey('CustomUser', on_delete=models.CASCADE)
    vue_par = models.ManyToManyField(User, related_name='annonces_vues', blank=True)
    destinataires = models.ManyToManyField('CustomUser', related_name='annonces_recues')
    date_expiration = models.DateField(null=True, blank=True)

    def est_active(self):
        """Renvoie True si l'annonce est encore valable"""
        return self.date_expiration is None or self.date_expiration >= timezone.now().date()

    def __str__(self):
        return self.titre
