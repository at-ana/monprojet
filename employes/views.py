from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from rest_framework.generics import DestroyAPIView
from django.db.models import Q
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.decorators import action, permission_classes
from django.contrib.auth.models import BaseUserManager
import traceback
from rest_framework import status, viewsets, permissions, generics
from rest_framework.views import APIView
from django.http import FileResponse, Http404
from django.shortcuts import get_object_or_404
from rest_framework.decorators import action
from calendar import monthrange
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from .permissions import IsAdminUserRole
from rest_framework_simplejwt.tokens import RefreshToken
from calendar import monthrange
from .utils import envoyer_notification_employe
from .utils import send_notification_email
from django.contrib.auth import authenticate
from django.core.exceptions import ObjectDoesNotExist
from django.db.models import Q, Count, Sum
from django.utils import timezone
from datetime import datetime, time, timedelta
from .serializers import StatistiquesEmployeSerializer
from django_filters.rest_framework import DjangoFilterBackend
from .pdf_utils import generate_fiche_paie_pdf
from .utils import calcul_indicateurs_globaux, apercu_global, generer_fiche_paie_pdf
from .permissions import IsEmployeOrAdmin
from .filters import AnnonceFilter
from .models import (
    CustomUser,
    Employe,
    Absence,
    Conge,
    Presence,
    FicheDePaie,
    Penalite,
    Justification,
    Annonce
)
from .serializers import (
    UserSerializer,
    EmployeSerializer,
    EmployeDetailSerializer,
    AbsenceSerializer,
    CongeSerializer,
    PresenceSerializer,
    PenaliteSerializer,
    FicheDePaieSerializer,
    JustificationSerializer,
    AnnonceSerializer,
    StatistiquesEmployeSerializer,
    IndicateursGlobauxSerializer,
    ApercuGlobalSerializer
)
from .utils import (
    envoyer_notification_employe,
    generer_qr_code_employe,
    calculer_solde_conges,
    generer_fiche_paie_pdf,
    calcul_indicateurs_globaux,
    apercu_global
)
from .permissions import IsEmployeUserRole, IsRHUserRole, IsAdminUserRole, IsAdminOrOwner, CanAccessDashboard
from django.contrib.auth import get_user_model

User = get_user_model()


class APIRootView(APIView):
    """
    Vue racine de l'API qui retourne les informations sur les endpoints disponibles
    """
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            'message': 'API Employee Management System',
            'version': '1.0',
            'endpoints': {
                'auth': {
                    'register': '/api/auth/register/',
                    'login': '/api/auth/login/',
                    'refresh': '/api/auth/refresh/',
                },
                'employes': '/api/employes/',
                'conges': '/api/conges/',
                'absences': '/api/absences/',
                'presences': '/api/presences/',
                'annonces': '/api/annonces/',
                'dashboard': '/api/dashboard/',
            },
            'documentation': 'Accédez aux endpoints avec un token JWT obtenu via /api/auth/login/'
        })


class RegisterView(APIView):
    """
    Vue pour l'enregistrement des utilisateurs
    """
    permission_classes = []

    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()

            # Création du profil employé si rôle=employe
            if user.role == 'employe':
                Employe.objects.create(
                    user=user,
                    nom=user.last_name,
                    prenom=user.first_name,
                    email=user.email
                )

            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """
    Authentification via email + mot de passe avec retour des tokens JWT
    """
    permission_classes = []

    def post(self, request):
        email = request.data.get('email')
        password = request.data.get('password')

        if not email or not password:            return Response({'error': 'Email et mot de passe requis.'},
                                                                 status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(request, email=email, password=password)

        if user is not None:
            if not user.is_active:
                return Response({'error': 'Compte inactif.'}, status=status.HTTP_403_FORBIDDEN)

            refresh = RefreshToken.for_user(user)
            employe_id = Employe.objects.filter(user=user).values_list('id', flat=True).first()
            return Response({
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': {
                    'id': user.id,
                    'employe_id': employe_id,
                    'email': user.email,
                    'role': user.role,
                    'nom': user.last_name,
                    'prenom': user.first_name,
                    'doit_changer_mot_de_passe': user.doit_changer_mot_de_passe
                }
            })

        return Response({'error': 'Identifiants invalides.'}, status=status.HTTP_401_UNAUTHORIZED)


class EmployeListView(APIView):
    """
    Liste et création des employés (RH/Admin seulement)
    """
    permission_classes = [IsAuthenticated & (IsRHUserRole | IsAdminUserRole)]

    def get(self, request):
        employes = Employe.objects.all()
        serializer = EmployeSerializer(employes, many=True)
        return Response(serializer.data)

    def post(self, request):
        print("✅ Requête POST reçue pour créer un employé.")
        print("📦 Données reçues :", request.data)

        email = request.data.get("email")
        nom = request.data.get("nom")
        prenom = request.data.get("prenom")

        try:
            # 1. Créer un utilisateur
            user = CustomUser.objects.create_user(
                email=email,
                password="test1234",
                role="employe"
            )

            # 2. Créer un employé lié à ce user
            employe = Employe.objects.create(
                user=user,
                nom=nom,
                prenom=prenom,
                email=email,
                telephone=request.data.get("telephone"),
                date_naissance=request.data.get("date_naissance"),
                date_embauche=request.data.get("date_embauche"),
                poste=request.data.get("poste"),
                salaire=request.data.get("salaire"),
                solde_conges=request.data.get("solde_conges", 0)
            )

            # 3. Générer un QR code
            generer_qr_code_employe(employe)

            print("✅ Employé créé avec succès :", employe)

            serializer = EmployeSerializer(employe)
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        except Exception as e:
            print("❌ Erreur lors de la création d’un employé :", str(e))
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class EmployeDetailView(APIView):
    """
    Détail, mise à jour et suppression d'un employé
    """
    permission_classes = [IsAuthenticated & (IsRHUserRole | IsAdminUserRole)]

    def get_object(self, pk):
        try:
            return Employe.objects.get(pk=pk)
        except Employe.DoesNotExist:
            raise Http404

    def get(self, request, pk):
        employe = self.get_object(pk)
        serializer = EmployeDetailSerializer(employe)
        return Response(serializer.data)

    def put(self, request, pk):
        employe = self.get_object(pk)
        serializer = EmployeSerializer(employe, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        employe = self.get_object(pk)
        employe.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MonEspaceView(APIView):
    """
    Vue pour l'espace personnel de l'employé
    """
    permission_classes = [IsAuthenticated & IsEmployeUserRole]

    def get(self, request):
        employe = request.user.employe
        serializer = EmployeDetailSerializer(employe)
        return Response(serializer.data)


class AbsenceListView(APIView):
    """
    Liste et création des absences
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role == 'employe':
            absences = Absence.objects.filter(employe=request.user.employe)
        else:
            absences = Absence.objects.all()

        serializer = AbsenceSerializer(absences, many=True)
        return Response(serializer.data)

    def post(self, request):
        if request.user.role == 'employe':
            request.data['employe'] = request.user.employe.id

        serializer = AbsenceSerializer(data=request.data)
        if serializer.is_valid():
            absence = serializer.save()

            # Notification à l'admin
            if request.user.role == 'employe':
                envoyer_notification_employe(
                    sujet="Nouvelle absence à valider",
                    message=f"L'employé {absence.employe.nom} a déclaré une absence",
                    recipients=CustomUser.objects.filter(role='admin')
                )

            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ValiderAbsenceView(APIView):
    """
    Validation d'une absence par le RH/Admin
    """
    permission_classes = [IsAuthenticated & (IsRHUserRole | IsAdminUserRole)]

    def patch(self, request, pk):
        try:
            absence = Absence.objects.get(pk=pk)
        except Absence.DoesNotExist:
            return Response(
                {'error': 'Absence introuvable'},
                status=status.HTTP_404_NOT_FOUND
            )

        statut = request.data.get('statut')
        if statut not in ['valide', 'refuse']:
            return Response(
                {'error': 'Statut invalide'},
                status=status.HTTP_400_BAD_REQUEST
            )

        absence.statut_justification = statut
        absence.justifie_par = request.user
        absence.date_justification = timezone.now()
        absence.save()

        # Notification à l'employé
        envoyer_notification_employe(
            absence.employe,
            f"Votre absence a été {statut}",
            f"Votre absence du {absence.date_debut} au {absence.date_fin} a été {statut}."
        )

        return Response(AbsenceSerializer(absence).data)

class CongeListView(APIView):
    """
    Liste et création des congés
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
    
        statut = request.GET.get('statut')  #  récupère filtre
        
        if request.user.role == 'employe':
            conges = Conge.objects.filter(employe=request.user.employe)
        else:
            conges = Conge.objects.all()
        if statut in ['en_attente', 'valide', 'refuse']:  #  applique filtre si valide
            conges = conges.filter(statut=statut)
        serializer = CongeSerializer(conges, many=True)
        return Response(serializer.data)

    def post(self, request):
        print("✅ Méthode POST appelée pour création de congé")

        try:
            if request.user.role == 'employe':
                request.data['employe'] = request.user.employe.id

            serializer = CongeSerializer(data=request.data)

            if serializer.is_valid():
                conge = serializer.save()

                admins = CustomUser.objects.filter(role="admin").values_list("email", flat=True)
                send_notification_email(
                    subject=f"Nouvelle demande de congé - {request.user.get_full_name()}",
                    message=f"Du {conge.date_debut} au {conge.date_fin} - Motif: {conge.motif}",
                    recipients=list(admins)
                )

                return Response(serializer.data, status=status.HTTP_201_CREATED)

            print("❌ Erreur validation congé :", serializer.errors)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            import traceback
            print("❌ ERREUR INTERNE SERVEUR :")
            traceback.print_exc()
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def delete(self, request, pk):
        try:
            conge = Conge.objects.get(pk=pk, employe=request.user.employe)
            if conge.statut != "en_attente":
                return Response({"error": "Vous ne pouvez supprimer qu'une demande en attente."}, status=403)
            conge.delete()
            return Response({"message": "Supprimé avec succès."}, status=204)
        except Conge.DoesNotExist:
            return Response({"error": "Demande non trouvée."}, status=404)


class ValiderCongeView(APIView):
    """
    Validation d'un congé par le RH/Admin
    """
    permission_classes = [IsAuthenticated & (IsRHUserRole | IsAdminUserRole)]

    def patch(self, request, pk):
        try:
            conge = Conge.objects.get(pk=pk)
        except Conge.DoesNotExist:
            return Response(
                {'error': 'Congé introuvable'},
                status=status.HTTP_404_NOT_FOUND
            )

        statut = request.data.get('statut')
        if statut not in ['valide', 'refuse']:
            return Response(
                {'error': 'Statut invalide'},
                status=status.HTTP_400_BAD_REQUEST
            )

        conge.statut = statut
        conge.traite_par = request.user
        conge.date_traitement = timezone.now()
        conge.save()

        # Mise à jour du solde si validation
        if statut == 'valide':
            duree = (conge.date_fin - conge.date_debut).days + 1
            conge.employe.solde_conges -= duree
            conge.employe.save()

        # Notification à l'employé
        envoyer_notification_employe(
            conge.employe,
            f"Votre congé a été {statut}",
            f"Votre congé du {conge.date_debut} au {conge.date_fin} a été {statut}."
        )

        return Response(CongeSerializer(conge).data)

    def post(self, request, pk):
        print("✅ Reçu POST pour valider congé", pk)
        return self.patch(request, pk)



def traiter_presence(employe, maintenant, aujourdhui):
    """
    Fonction utilitaire pour gérer la logique de présence (arrivée/départ, retard, pénalité)
    """
    presence, _ = Presence.objects.get_or_create(employe=employe, date=aujourdhui)

    # Marquage arrivée
    if not presence.heure_arrivee:
        presence.heure_arrivee = maintenant

        if maintenant > time(8, 0):
            presence.est_retard = True
            employe.nb_retards += 1
            employe.save()

            envoyer_notification_employe(
                employe,
                "Retard enregistré",
                f"Vous êtes arrivé à {maintenant.strftime('%H:%M')}"
            )

        # Vérifier le nombre de retards cette semaine
        start_week = aujourdhui - timedelta(days=aujourdhui.weekday())
        end_week = start_week + timedelta(days=6)

        nb_retards = Presence.objects.filter(
            employe=employe,
            est_retard=True,
            date__range=(start_week, end_week)
        ).count()

        if nb_retards >= 3 and not presence.penalite_appliquee:
            penalite = employe.salaire * 0.02
            employe.salaire -= penalite
            employe.save()

            presence.penalite_appliquee = True

            envoyer_notification_employe(
                employe,
                "Pénalité pour retards",
                f"Vous avez cumulé {nb_retards} retards cette semaine. Une pénalité de 2% ({penalite:.2f}) a été appliquée."
            )

    # Marquage départ
    elif not presence.heure_depart:
        presence.heure_depart = maintenant
        arrivee_dt = datetime.combine(aujourdhui, presence.heure_arrivee)
        depart_dt = datetime.combine(aujourdhui, maintenant)
        presence.duree_travail = depart_dt - arrivee_dt
    presence.save()
    return presence


class PresenceView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        print("📥 Requête GET /presences/ reçue par :", request.user.email)

        if request.user.role == "admin":
            presences = Presence.objects.select_related("employe").all()
        elif request.user.role == "employe":
            try:
                presences = Presence.objects.select_related("employe").filter(employe=request.user.employe)
            except Exception as e:
                print("❌ Erreur récupération des présences employé :", str(e))
                return Response({"error": "Impossible de récupérer les présences."}, status=500)
        else:
            return Response({"error": "Accès non autorisé."}, status=403)

        print("👀 Présences retournées :", presences)
        serializer = PresenceSerializer(presences, many=True)
        return Response(serializer.data)

    def post(self, request):
        print("✅ POST reçu pour marquer une présence")
        try:
            employe = request.user.employe
            aujourdhui = timezone.localdate()
            maintenant = timezone.localtime().time()

            presence = traiter_presence(employe, maintenant, aujourdhui)

            print("✅ Présence enregistrée :", presence)
            print("🧪 EMPLOYE DE LA PRÉSENCE :", presence.employe, "ID:", presence.employe.id)

            return Response(PresenceSerializer(presence).data)
        except Exception as e:
            import traceback
            print("❌ ERREUR lors du marquage de présence :")
            traceback.print_exc()
            return Response({"error": str(e)}, status=500)



class ScannerQRCodeView(APIView):
    """
    Marquage de présence via QR Code
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        qr_data = request.data.get('qr_data')
        if not qr_data:
            return Response({'error': 'QR Code manquant'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            _, employe_id, _, _ = qr_data.split(':')
            employe = Employe.objects.get(pk=int(employe_id))
        except (ValueError, Employe.DoesNotExist):
            return Response({'error': 'QR Code invalide'}, status=status.HTTP_400_BAD_REQUEST)

        if request.user.role == 'employe' and request.user.employe != employe:
            return Response({'error': 'Action non autorisée'}, status=status.HTTP_403_FORBIDDEN)

        aujourdhui = timezone.localdate()
        maintenant = timezone.localtime().time()

        presence = traiter_presence(employe, maintenant, aujourdhui)
        return Response(PresenceSerializer(presence).data)


class AbsenceAdminViewSet(viewsets.ModelViewSet):
    """
    ViewSet d'administration des absences
    """
    queryset = Absence.objects.all()
    serializer_class = AbsenceSerializer
    permission_classes = [IsAuthenticated & (IsRHUserRole | IsAdminUserRole)]

    @action(detail=True, methods=['post'])
    def valider(self, request, pk=None):
        absence = self.get_object()
        absence.statut_justification = 'valide'
        absence.justifie_par = request.user
        absence.date_justification = timezone.now()
        absence.save()
        return Response({'status': 'Absence validée'})

    @action(detail=True, methods=['post'])
    def refuser(self, request, pk=None):
        absence = self.get_object()
        absence.statut_justification = 'refuse'
        absence.justifie_par = request.user
        absence.date_justification = timezone.now()
        absence.appliquer_penalite_si_refusee()
        absence.save()
        return Response({'status': 'Absence refusée, pénalité appliquée si nécessaire'})


class DetecterEtCreerAbsencesView(APIView):
    permission_classes = [IsAuthenticated & (IsRHUserRole | IsAdminUserRole)]

    def post(self, request):
        aujourd_hui = date.today()
        employes = Employe.objects.all()
        absences_creees = []

        for employe in employes:
            presence_aujourdhui = Presence.objects.filter(employe=employe, date=aujourd_hui).exists()

            if not presence_aujourdhui:
                absence_existante = Absence.objects.filter(
                    employe=employe,
                    date_debut=aujourd_hui,
                    date_fin=aujourd_hui,
                    type_absence='non_justifiee'
                ).exists()

                if not absence_existante:
                    absence = Absence.objects.create(
                        employe=employe,
                        date_debut=aujourd_hui,
                        date_fin=aujourd_hui,
                        type_absence='non_justifiee',
                        statut_justification='en_attente',
                        motif='Absence automatique détectée (pas de présence enregistrée).'
                    )
                    absences_creees.append(absence)

                    # Envoi email
                    sujet = "Absence non justifiée détectée"
                    message = (
                        f"Bonjour {employe.nom},\n\nUne absence non justifiée a été détectée pour la date {aujourd_hui}. "
                        f"Veuillez fournir un justificatif sous 3 jours, sans quoi une pénalité sera appliquée."
                    )
                    destinataires = [employe.email, settings.EMAIL_HOST_USER]
                    send_mail(sujet, message, settings.EMAIL_HOST_USER, destinataires, fail_silently=True)

        serializer = AbsenceSerializer(absences_creees, many=True)
        return Response({"absences_creees": serializer.data}, status=status.HTTP_201_CREATED)


class AbsenceListAdminView(generics.ListAPIView):
    permission_classes = [IsAuthenticated & (IsRHUserRole | IsAdminUserRole)]
    serializer_class = AbsenceSerializer

    def get_queryset(self):
        return Absence.objects.filter(statut_justification='en_attente')


class AbsenceUpdateStatusView(generics.UpdateAPIView):
    permission_classes = [IsAuthenticated & (IsRHUserRole | IsAdminUserRole)]
    serializer_class = AbsenceSerializer
    queryset = Absence.objects.all()

    def perform_update(self, serializer):
        nouvelle_valeur = self.request.data.get('statut_justification')

        if nouvelle_valeur not in ['valide', 'refuse']:
            raise serializers.ValidationError("Statut invalide.")

        instance = serializer.save()

        if nouvelle_valeur == 'refuse' and not instance.penalite_appliquee:
            instance.appliquer_penalite_si_refusee()


class JustificationViewSet(viewsets.ModelViewSet):
    queryset = Justification.objects.all()
    serializer_class = JustificationSerializer
    permission_classes = [IsAuthenticated, IsAdminOrOwner]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return Justification.objects.all()
        return Justification.objects.filter(employe=user.employe)

    def perform_create(self, serializer):
        justification = serializer.save(employe=self.request.user.employe)

        # Notification à l'admin
        send_mail(
            subject="Nouvelle justification soumise",
            message=f"L'employé {self.request.user.get_full_name()} a soumis une justification.",
            from_email=None,
            recipient_list=[admin.email for admin in CustomUser.objects.filter(is_superuser=True)],
        )

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def valider(self, request, pk=None):
        if not request.user.is_superuser:
            return Response({"detail": "Permission refusée."}, status=status.HTTP_403_FORBIDDEN)

        justification = self.get_object()
        justification.etat = 'validee'
        justification.save()

        # Supprimer les pénalités liées à cette date
        Penalite.objects.filter(
            employe=justification.employe,
            date=justification.date_cible
        ).delete()

        send_mail(
            subject="Justification acceptée",
            message="Votre justification a été acceptée. Aucune pénalité ne sera appliquée.",
            from_email=None,
            recipient_list=[justification.employe.email]
        )

        return Response({"detail": "Justification validée."})

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def refuser(self, request, pk=None):
        if not request.user.is_superuser:
            return Response({"detail": "Permission refusée."}, status=status.HTTP_403_FORBIDDEN)

        justification = self.get_object()
        justification.etat = 'refusee'
        justification.save()

        # Appliquer une pénalité
        Penalite.objects.get_or_create(
            employe=justification.employe,
            date=justification.date_cible,
            motif="Justification refusée"
        )

        send_mail(
            subject="Justification refusée",
            message="Votre justification a été refusée. Une pénalité sera appliquée.",
            from_email=None,
            recipient_list=[justification.employe.email]
        )

        return Response({"detail": "Justification refusée et pénalité appliquée."})



class FicheDePaieViewSet(viewsets.ModelViewSet):
    queryset = FicheDePaie.objects.all()
    serializer_class = FicheDePaieSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            queryset = FicheDePaie.objects.all()
        else:
            queryset = FicheDePaie.objects.filter(employe__user=user)
        
        # Filtrage par employé (pour admin)
        employe_id = self.request.query_params.get('employe')
        if employe_id and user.role == 'admin':
            queryset = queryset.filter(employe_id=employe_id)
            
        return queryset.order_by('-mois')
    
    def get_permissions(self):
        if self.action in ['generer_fiche', 'generer_toutes']:
            return [IsAuthenticated()]
        return super().get_permissions()
    
    @action(detail=False, methods=['post'], url_path='generer')
    def generer_fiche(self, request):
        """Générer une fiche pour un employé spécifique"""
        employe_id = request.data.get('employe')
        if not employe_id:
            return Response({"error": "ID employé requis"}, status=400)
        
        try:
            employe = Employe.objects.get(id=employe_id)
        except Employe.DoesNotExist:
            return Response({"error": "Employé non trouvé"}, status=404)
        
        # Vérifier les permissions
        if request.user.role != 'admin' and employe.user != request.user:
            return Response({"error": "Permission refusée"}, status=403)
        
        today = date.today()
        mois = date(today.year, today.month, 1)
        
        # Calculer les pénalités
        penalites = Penalite.objects.filter(
            employe=employe,
            date__month=mois.month,
            date__year=mois.year
        ).aggregate(total=Sum('montant'))['total'] or 0
        
        salaire_brut = employe.salaire
        salaire_net = max(0, salaire_brut - penalites)
        
        # Créer ou mettre à jour la fiche
        fiche, created = FicheDePaie.objects.get_or_create(
            employe=employe,
            mois=mois,
            defaults={
                'salaire_brut': salaire_brut,
                'penalites': penalites,
                'salaire_net': salaire_net,
            }
        )
        
        # Générer le PDF
        try:
            generer_fiche_paie_pdf(fiche)
            return Response({
                "detail": "Fiche de paie générée avec succès",
                "fiche_id": fiche.id,
                "created": created
            })
        except Exception as e:
            return Response({"error": f"Erreur lors de la génération du PDF: {str(e)}"}, status=500)
    
    @action(detail=False, methods=['post'], url_path='generer_toutes')
    def generer_toutes(self, request):
        """Générer les fiches pour tous les employés"""
        if request.user.role != 'admin':
            return Response({"error": "Permission refusée"}, status=403)
        
        today = date.today()
        mois = date(today.year, today.month, 1)
        
        fiches_creees = 0
        fiches_mises_a_jour = 0
        erreurs = []
        
        for employe in Employe.objects.all():
            try:
                # Calculer les pénalités
                penalites = Penalite.objects.filter(
                    employe=employe,
                    date__month=mois.month,
                    date__year=mois.year
                ).aggregate(total=Sum('montant'))['total'] or 0
                
                salaire_brut = employe.salaire
                salaire_net = max(0, salaire_brut - penalites)
                
                # Créer ou mettre à jour la fiche
                fiche, created = FicheDePaie.objects.get_or_create(
                    employe=employe,
                    mois=mois,
                    defaults={
                        'salaire_brut': salaire_brut,
                        'penalites': penalites,
                        'salaire_net': salaire_net,
                    }
                )
                
                if created:
                    fiches_creees += 1
                else:
                    fiches_mises_a_jour += 1
                
                # Générer le PDF si nécessaire
                if created or not fiche.fichier_pdf:
                    generer_fiche_paie_pdf(fiche)
                    
            except Exception as e:
                erreurs.append(f"Erreur pour {employe.nom}: {str(e)}")
        
        return Response({
            "detail": "Génération terminée",
            "fiches_creees": fiches_creees,
            "fiches_mises_a_jour": fiches_mises_a_jour,
            "erreurs": erreurs,
            "total": fiches_creees + fiches_mises_a_jour
        })

# 📋 Liste filtrée par mois avec lien PDF
class FicheDePaieListView(generics.ListAPIView):
    serializer_class = FicheDePaieSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            queryset = FicheDePaie.objects.all()
        else:
            queryset = FicheDePaie.objects.filter(employe__user=user)
        
        # Filtrage par mois
        mois_param = self.request.query_params.get('mois')
        if mois_param:
            try:
                mois_date = datetime.strptime(mois_param, '%Y-%m').date()
                queryset = queryset.filter(mois__year=mois_date.year, mois__month=mois_date.month)
            except ValueError:
                pass
        
        # Filtrage par employé (pour admin)
        employe_id = self.request.query_params.get('employe')
        if employe_id and user.role == 'admin':
            queryset = queryset.filter(employe_id=employe_id)
            
        return queryset.order_by('-mois')
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

# 📥 Téléchargement dynamique du PDF
class FicheDePaiePDFView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, pk):
        fiche = get_object_or_404(FicheDePaie, pk=pk)
        
        # Vérifier les permissions
        if request.user.role != 'admin' and fiche.employe.user != request.user:
            raise Http404
        
        try:
            buffer = generate_fiche_paie_pdf(fiche)
            filename = f"fiche_paie_{fiche.employe.nom}_{fiche.mois.strftime('%Y_%m')}.pdf"
            return FileResponse(buffer, as_attachment=True, filename=filename)
        except Exception as e:
            return Response({"error": f"Erreur lors de la génération du PDF: {str(e)}"}, status=500)

class AnnonceCreateView(generics.CreateAPIView):
    queryset = Annonce.objects.all()
    serializer_class = AnnonceSerializer
    permission_classes = [IsAdminUserRole]

    def perform_create(self, serializer):
        instance = serializer.save(auteur=self.request.user)
        employes = CustomUser.objects.filter(role='employe')  # ou groupe 'Employe'
        instance.destinataires.set(employes)


class AnnonceListView(generics.ListAPIView):
    serializer_class = AnnonceSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['titre', 'date_expiration']
    filterset_class = AnnonceFilter

    def get_queryset(self):
        today = timezone.now().date()
        user = self.request.user
        print(f"AnnonceListView get_queryset called by user: {user} (id={user.id})")
        try:
            if user.role == 'admin':
                # L'admin voit toutes les annonces qu'il a créées (ou toutes si tu préfères)
                queryset = Annonce.objects.filter(auteur=user).order_by('-date_publication')
            else:
                # Employé voit uniquement ses annonces valides
                queryset = Annonce.objects.filter(
                    destinataires__in=[user]
                ).filter(
                    Q(date_expiration__isnull=True) | Q(date_expiration__gte=today)
                ).order_by('-date_publication')

            print(f"Queryset count: {queryset.count()}")
            return queryset
        except Exception as e:
            print("Erreur dans get_queryset:", e)
            raise

    def perform_create(self, serializer):
        try:
            instance = serializer.save(auteur=self.request.user)
            employes = CustomUser.objects.filter(role='employe')
            instance.destinataires.set(employes)
        except Exception as e:
            print("Erreur création annonce:", e)
            raise


class AnnonceUpdateView(generics.UpdateAPIView):
    queryset = Annonce.objects.all()
    serializer_class = AnnonceSerializer
    permission_classes = [IsAdminUser]  # ou ton IsAdminUserRole

    def get_queryset(self):
        # Optionnel : limiter aux annonces créées par l’admin connecté
        user = self.request.user
        return Annonce.objects.filter(auteur=user)

class AnnonceDeleteView(DestroyAPIView):
    queryset = Annonce.objects.all()
    permission_classes = [IsAdminUser]
    lookup_field = 'pk'

class DashboardView(APIView):
    permission_classes = [IsAuthenticated, IsEmployeOrAdmin]

    def get(self, request, pk=None):
        user = request.user

        # Admin ou RH : il peut voir le dashboard de n'importe quel employé
        if user.role in ['admin', 'rh']:
            if pk is None:
                return Response({"error": "Identifiant employé requis."}, status=400)
            try:
                employe = Employe.objects.get(pk=pk)
            except Employe.DoesNotExist:
                return Response({"error": "Employé non trouvé."}, status=404)

        # Employé : il ne peut voir que son propre dashboard
        elif user.role == 'employe':
            try:
                employe = Employe.objects.get(user=user)
                if pk is not None and employe.pk != pk:
                    return Response({"error": "Accès interdit à ce dashboard."}, status=403)
            except Employe.DoesNotExist:
                return Response({"error": "Employé non trouvé."}, status=404)

        # Construire la réponse du dashboard
        data = {
            "nom": employe.nom,
            "prenom": employe.prenom,
            "poste": employe.poste,
            "total_absences": Absence.objects.filter(employe=employe).count(),
            "total_conges": Conge.objects.filter(employe=employe).count(),
            "total_presences": Presence.objects.filter(employe=employe).count(),
            "dernier_fiche_paie": FicheDePaie.objects.filter(employe=employe).order_by('-mois').first().mois.strftime(
                "%B %Y") if FicheDePaie.objects.filter(employe=employe).exists() else "Aucune"
        }
        
        salaire_data = {
        'salaire_brut_total': Employe.objects.aggregate(total=Sum('salaire'))['total'] or 0,
        'penalites_total': Employe.objects.aggregate(total=Sum('penalite_tot'))['total'] or 0,
    }
        salaire_data['salaire_net_total'] = salaire_data['salaire_brut_total'] - salaire_data['penalites_total']


        return Response(data)


class StatistiquesIndividuellesView(APIView):
    permission_classes = [CanAccessDashboard]

    def get(self, request):
        mois = int(request.GET.get('mois', date.today().month))
        annee = int(request.GET.get('annee', date.today().year))

        stats = []
        for emp in Employe.objects.filter(user__is_active=True):
            presences = Presence.objects.filter(employe=emp, date__month=mois, date__year=annee)
            heures = presences.aggregate(total=Sum('duree_travail'))['total'] or timedelta(0)
            nb_retards = presences.filter(est_retard=True).count()
            nb_absences = Absence.objects.filter(employe=emp, date_debut__month=mois, date_debut__year=annee).count()

            stats.append({
                'id': emp.id,
                'nom': emp.nom,
                'prenom': emp.prenom,
                'heures_totales': heures,
                'nb_retards': nb_retards,
                'nb_absences': nb_absences
            })

        serializer = StatistiquesEmployeSerializer(stats, many=True)
        return Response(serializer.data)


class IndicateursGlobauxView(APIView):
    permission_classes = [CanAccessDashboard]

    def get(self, request):
        data = calcul_indicateurs_globaux()
        serializer = IndicateursGlobauxSerializer(data)
        return Response(serializer.data)


class ApercuGlobalView(APIView):
    permission_classes = [CanAccessDashboard]

    def get(self, request):
        data = apercu_global()
        serializer = ApercuGlobalSerializer(data)
        return Response(serializer.data)


class ChangerMotDePasseView(APIView):
    """
    Permet à un employé de changer son mot de passe à la première connexion
    """
    permission_classes = [IsAuthenticated & IsEmployeUserRole]

    def post(self, request):
        ancien_mdp = request.data.get("ancien_mdp")
        nouveau_mdp = request.data.get("nouveau_mdp")
        confirmation = request.data.get("confirmation")

        if not request.user.check_password(ancien_mdp):
            return Response({"error": "Ancien mot de passe incorrect"}, status=400)

        if nouveau_mdp != confirmation:
            return Response({"error": "Les mots de passe ne correspondent pas"}, status=400)

        request.user.set_password(nouveau_mdp)
        request.user.doit_changer_mot_de_passe = False
        request.user.save()

        return Response({"message": "Mot de passe modifié avec succès"})

def calcul_indicateurs_globaux():
    total_employes = Employe.objects.filter(user__is_active=True).count()

    total_presences = Presence.objects.count()
    total_absences = Absence.objects.count()
    total_retards = Presence.objects.filter(est_retard=True).count()

    # Pour le taux d'absentéisme : (absences / (absences + présences)) * 100
    total_jours = total_presences + total_absences
    if total_jours > 0:
        taux_absenteisme = round((total_absences / total_jours) * 100, 2)
    else:
        taux_absenteisme = 0.0

    # Productivité moyenne : nombre moyen d'heures travaillées par employé
    total_heures = Presence.objects.aggregate(s=Sum('duree_travail'))['s'] or timedelta()
    if total_employes > 0:
        heures_par_employe = total_heures.total_seconds() / 3600 / total_employes
    else:
        heures_par_employe = 0.0

    return {
        "total_employes": total_employes,
        "total_presences": total_presences,
        "total_absences": total_absences,
        "total_retards": total_retards,
        "taux_absenteisme": taux_absenteisme,
        "productivite_moyenne": round(heures_par_employe, 2),
    }


