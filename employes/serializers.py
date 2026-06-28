from rest_framework import serializers
from .models import (
    CustomUser, Employe, Absence, Conge, Presence,
    Penalite, Notification, Justification, FicheDePaie, Annonce

)
from django.contrib.auth.password_validation import validate_password
from django.core.validators import RegexValidator
from datetime import timedelta

# --------------------------
# UTILISATEUR / COMPTE
# --------------------------

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    role = serializers.ChoiceField(choices=CustomUser.ROLE_CHOICES)

    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name', 'role']
        extra_kwargs = {
            'password': {'write_only': True},
            'role': {'required': True}
        }

    def create(self, validated_data):
        user = CustomUser.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role=validated_data.get('role', 'employe')
        )
        return user

# --------------------------
# EMPLOYE
# --------------------------

class EmployeSerializer(serializers.ModelSerializer):
    telephone = serializers.CharField(
        validators=[RegexValidator(regex=r'^0\d{9}$', message="Le numéro doit commencer par 0 et contenir 10 chiffres.")]
    )
    qr_code_url = serializers.SerializerMethodField()

    class Meta:
        model = Employe
        fields = [
            'id', 'user', 'nom', 'prenom', 'email', 'telephone', 'poste',
            'salaire', 'date_naissance', 'solde_conges', 'date_embauche',
            'nb_retards', 'qr_code', 'qr_code_url'
        ]
        read_only_fields = ['qr_code', 'nb_retards', 'solde_conges']

    def get_qr_code_url(self, obj):
        if obj.qr_code:
            return obj.qr_code.url
        return None

# --------------------------
# PENALITÉ
# --------------------------

class PenaliteSerializer(serializers.ModelSerializer):
    employe_nom = serializers.CharField(source='employe.nom', read_only=True)

    class Meta:
        model = Penalite
        fields = ['id', 'employe', 'employe_nom', 'montant', 'date', 'motif']
        read_only_fields = ['date']

# --------------------------
# ABSENCE
# --------------------------

class AbsenceSerializer(serializers.ModelSerializer):
    jours_absence = serializers.SerializerMethodField()
    employe_nom = serializers.CharField(source='employe.nom', read_only=True)

    class Meta:
        model = Absence
        fields = [
            'id', 'employe', 'employe_nom', 'type_absence', 'date_debut',
            'date_fin', 'motif', 'statut_justification', 'penalite_appliquee',
            'date_justification', 'jours_absence', 'justifie_par'
        ]
        read_only_fields = ['penalite_appliquee', 'jours_absence']

    def get_jours_absence(self, obj):
        return (obj.date_fin - obj.date_debut).days + 1

    def validate(self, data):
        if data.get('date_fin') and data.get('date_debut'):
            if data['date_fin'] < data['date_debut']:
                raise serializers.ValidationError("La date de fin doit être postérieure à la date de début.")
        if data.get('type_absence') == 'justifiee' and not data.get('motif'):
            raise serializers.ValidationError("Un motif est requis pour une absence justifiée.")
        return data

# --------------------------
# CONGÉ
# --------------------------

class CongeSerializer(serializers.ModelSerializer):
    employe_nom = serializers.CharField(source='employe.nom', read_only=True)
    statut = serializers.ChoiceField(choices=Conge.STATUT_CHOICES)
    duree = serializers.SerializerMethodField()

    class Meta:
        model = Conge
        fields = [
            'id', 'employe', 'employe_nom', 'date_debut', 'date_fin',
            'motif', 'statut', 'traite_par', 'date_traitement', 'duree'
        ]
        read_only_fields = ['traite_par', 'date_traitement']

    def get_duree(self, obj):
        return (obj.date_fin - obj.date_debut).days + 1

    def validate(self, data):
        if data.get('date_fin') and data.get('date_debut'):
            if data['date_fin'] < data['date_debut']:
                raise serializers.ValidationError("La date de fin doit être postérieure à la date de début.")
        return data

class CongeAdminSerializer(serializers.ModelSerializer):
    employe_nom = serializers.CharField(source='employe.nom', read_only=True)
    employe_prenom = serializers.CharField(source='employe.prenom', read_only=True)

    class Meta:
        model = Conge
        fields = ['id', 'employe_nom', 'employe_prenom', 'date_debut', 'date_fin', 'motif', 'statut']

# --------------------------
# PRÉSENCE
# --------------------------

class PresenceSerializer(serializers.ModelSerializer):
    employe_nom = serializers.CharField(source='employe.nom', read_only=True)
    retard = serializers.BooleanField(source="est_retard", read_only=True)
    duree_travail_formatee = serializers.SerializerMethodField()

    class Meta:
        model = Presence
        fields = [
            'id', 'employe', 'employe_nom', 'date', 'heure_arrivee',
            'heure_depart', 'retard', 'penalite_appliquee',
            'duree_travail', 'duree_travail_formatee'
        ]
        read_only_fields = ['est_retard', 'penalite_appliquee', 'duree_travail']

    def get_duree_travail_formatee(self, obj):
        if obj.duree_travail:
            total_seconds = int(obj.duree_travail.total_seconds())
            heures = total_seconds // 3600
            minutes = (total_seconds % 3600) // 60
            return f"{heures}h {minutes}min"
        return None

    def validate(self, data):
        if data.get('heure_depart') and not data.get('heure_arrivee'):
            raise serializers.ValidationError("L'heure d'arrivée doit être renseignée avant le départ.")
        return data

# --------------------------
# EMPLOYÉ EN DÉTAIL
# --------------------------

class EmployeDetailSerializer(EmployeSerializer):
    absences = AbsenceSerializer(many=True, read_only=True)
    conges = CongeSerializer(many=True, read_only=True)
    presences = PresenceSerializer(many=True, read_only=True)
    penalites = PenaliteSerializer(many=True, read_only=True)

    class Meta(EmployeSerializer.Meta):
        fields = EmployeSerializer.Meta.fields + ['absences', 'conges', 'presences', 'penalites']

# --------------------------
# JUSTIFICATION
# --------------------------

class JustificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Justification
        fields = '__all__'

    def create(self, validated_data):
        justification = super().create(validated_data)

        # Optionnel : Lier automatiquement à une absence du jour
        if justification.type == 'absence':
            try:
                absence = Absence.objects.get(employe=justification.employe, date_debut=justification.date_cible)
                absence.statut_justification = 'valide'
                absence.save()
            except Absence.DoesNotExist:
                pass

        return justification

# --------------------------
# NOTIFICATION
# --------------------------

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'user', 'message', 'created_at', 'is_read']

# --------------------------
# DASHBOARD
# --------------------------
class StatistiquesEmployeSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    nom = serializers.CharField()
    prenom = serializers.CharField()
    heures_totales = serializers.DurationField()
    nb_retards = serializers.IntegerField()
    nb_absences = serializers.IntegerField()

class IndicateursGlobauxSerializer(serializers.Serializer):
    total_employes = serializers.IntegerField()
    taux_absenteisme = serializers.FloatField()
    productivite_moyenne = serializers.FloatField()
    total_presences = serializers.IntegerField(default=0)
    total_absences = serializers.IntegerField(default=0)
    total_retards = serializers.IntegerField(default=0)

class ApercuGlobalSerializer(serializers.Serializer):
    salaires_total = serializers.FloatField()
    conges_total = serializers.IntegerField()
    absences_total = serializers.IntegerField()
    presence_total = serializers.IntegerField()

# --------------------------
# FICHE DE PAIE
# --------------------------

class FicheDePaieSerializer(serializers.ModelSerializer):
    mois_formate = serializers.SerializerMethodField()
    employe_nom = serializers.CharField(source='employe.nom', read_only=True)
    
    class Meta:
        model = FicheDePaie
        fields = ['id', 'mois', 'mois_formate', 'salaire_brut', 'penalites', 'salaire_net', 'employe_nom']
    
    def get_mois_formate(self, obj):
        return obj.mois.strftime('%B %Y')
        
# --------------------------
# Annonce
# --------------------------
class AnnonceSerializer(serializers.ModelSerializer):
    auteur_nom = serializers.CharField(source='auteur.get_full_name', read_only=True)
    auteur = serializers.PrimaryKeyRelatedField(read_only=True) 
    destinataires = serializers.PrimaryKeyRelatedField(many=True, read_only=True)

    class Meta:
        model = Annonce
        fields = '__all__'
