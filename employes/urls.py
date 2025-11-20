from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework.routers import DefaultRouter
from .import views
from .views import (
    # Root
    APIRootView,
    # Auth
    RegisterView, LoginView,
    # Employés
    EmployeListView, EmployeDetailView, DashboardView, MonEspaceView,
    # Absences
    AbsenceListView,
   ValiderAbsenceView, AbsenceAdminViewSet,
    # Congés
    CongeListView, ValiderCongeView,
    # Présences
    PresenceView,
    ScannerQRCodeView,
    # Annonces 
    AnnonceCreateView,
    AnnonceListView,
    AnnonceDeleteView,
    AnnonceUpdateView,
    # Utilitaires
    
    FicheDePaieViewSet, FicheDePaieListView, FicheDePaiePDFView,
    # Statistiques et Dashboard
    StatistiquesIndividuellesView, IndicateursGlobauxView, ApercuGlobalView,DashboardView,
    ChangerMotDePasseView
)

router = DefaultRouter()
router.register(r'absences', AbsenceAdminViewSet, basename='absence')
router.register(r'fichesdepaie', FicheDePaieViewSet, basename='fichesdepaie')


urlpatterns = [
    ######################
    ## Authentification ##
    ######################
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/refresh/',TokenRefreshView.as_view(), name='token_refresh'),
    ####################
    ## Employés ##
    ####################
    path('employes/', EmployeListView.as_view(), name='employe-list'),
    path('employes/<int:pk>/', EmployeDetailView.as_view(), name='employe-detail'),
    path('employes/<int:pk>/dashboard/', DashboardView.as_view(), name='dashboard'),
    path('mon-espace/', MonEspaceView.as_view(), name='mon-espace'),
    ####################
    ## Absences ##
    ####################
    path('absences/', AbsenceListView.as_view(), name='absence-list'),
    path('mes-absences/', AbsenceListView.as_view(), name='mes-absences'),
    path('absences/<int:pk>/justifier/', ValiderAbsenceView.as_view(), name='justifier-absence'),

    ##################
    ## Congés ##
    ##################
    path('conges/', CongeListView.as_view(), name='conge-list'),
    path('conges/<int:pk>/valider/', ValiderCongeView.as_view(), name='valider-conge'),
    path("conges/<int:pk>/", CongeListView.as_view(), name="conge-delete"),

    ####################
    ## Présence ##
    ####################
    path('presences/', PresenceView.as_view(), name='presence-list'),
    path('scanner-qrcode/', ScannerQRCodeView.as_view(), name='scanner-qrcode'),
    path("presences/mark/", PresenceView.as_view(), name="mark-presence"),

    ####################
    ## Pénalités ##
    ####################
    path('fiches_paie_liste/', FicheDePaieListView.as_view(), name='fiche-paie-list'),
    path('fiches_paie/<int:pk>/pdf/', FicheDePaiePDFView.as_view(), name='fiche-paie-pdf'),
   
    
    ##########################
    ## Annonces ##
    ##########################
    path('annonces/', AnnonceListView.as_view(), name='annonce-list'),
    path('annonces/create/', AnnonceCreateView.as_view(), name='annonce-create'),
    path('annonces/<int:pk>/delete/', AnnonceDeleteView.as_view(), name='annonce-delete'),
    path('annonces/<int:pk>/update/', AnnonceUpdateView.as_view(), name='annonce-update'),
    ########################
    ## Espace Personnel ##
    ########################
    path('mon-espace/', include([
        path('dashboard/', DashboardView.as_view(), name='espace-dashboard'),
        path('absences/', AbsenceListView.as_view(), name='espace-absences'),
        path('conges/', CongeListView.as_view(), name='espace-conges'),

    ])),

    #########################
    ## Statistiques ##
    #########################
   path('dashboard/', DashboardView.as_view(), name='dashboard'),
   path('dashboard/statistiques/', StatistiquesIndividuellesView.as_view(), name='statistiques-individuelles'),
   path('dashboard/indicateurs/', IndicateursGlobauxView.as_view(), name='indicateurs-globaux'),
   path('dashboard/apercu/', ApercuGlobalView.as_view(), name='apercu-global'),


    #########################
    ## API Router DRF ##
    #########################
    path("change-password/", ChangerMotDePasseView.as_view(), name="change-password"),
    
]
 
urlpatterns += router.urls

# Route racine de l'API (doit être en dernier pour ne pas interférer avec les autres routes)
urlpatterns.insert(0, path('', APIRootView.as_view(), name='api-root'))
