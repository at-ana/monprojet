from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils.html import format_html
from .models import CustomUser, Employe, Absence, Conge, Presence, Penalite
from .models import Notification

class CustomUserAdmin(UserAdmin):
    list_display = ('email', 'first_name', 'last_name', 'role', 'is_active', 'is_staff')
    list_filter = ('role', 'is_staff', 'is_active')

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Informations personnelles', {'fields': ('first_name', 'last_name', 'role')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Dates importantes', {'fields': ('last_login', 'date_joined')}),
    )

    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'first_name', 'last_name', 'role', 'password1', 'password2', 'is_staff', 'is_active'),
        }),
    )

    search_fields = ('email', 'first_name', 'last_name')
    ordering = ('email',)




class EmployeAdmin(admin.ModelAdmin):
    list_display = ('nom_complet', 'poste', 'email', 'solde_conges', 'nb_retards', 'qr_code_preview')
    list_filter = ('poste', 'date_embauche')
    search_fields = ('nom', 'prenom', 'email', 'telephone')
    list_per_page = 25
    readonly_fields = ('qr_code_preview', 'nb_retards', )
    fieldsets = (
        ('Informations personnelles', {
            'fields': ('user', 'nom', 'prenom', 'email', 'telephone', 'date_naissance', )
        }),
        ('Informations professionnelles', {
            'fields': ('poste', 'salaire', 'date_embauche', 'solde_conges')
        }),
        ('Données système', {
            'fields': ('nb_retards', 'qr_code', 'qr_code_preview')
        }),
    )

    def nom_complet(self, obj):
        return f"{obj.nom} {obj.prenom}"

    nom_complet.short_description = "Nom complet"

    def qr_code_preview(self, obj):
        if obj.qr_code:
            return format_html('<img src="{}" width="100" />', obj.qr_code.url)
        return "Aucun QR Code"

    qr_code_preview.short_description = "QR Code"

    admin.site.register(Notification)

class AbsenceAdmin(admin.ModelAdmin):
    list_display = ('employe', 'type_absence', 'date_debut', 'date_fin', 'statut_justification', 'penalite_appliquee')
    list_filter = ('type_absence', 'statut_justification', 'date_debut')
    search_fields = ('employe__nom', 'employe__prenom', 'motif')
    readonly_fields = ('employe', 'date_debut', 'date_fin', 'penalite_appliquee')
    actions = ['valider_absences', 'refuser_absences']

    def valider_absences(self, request, queryset):
        updated = queryset.update(statut_justification='valide')
        self.message_user(request, f"{updated} absences validées")

    valider_absences.short_description = "Valider les absences sélectionnées"

    def refuser_absences(self, request, queryset):
        updated = queryset.update(statut_justification='refuse')
        self.message_user(request, f"{updated} absences refusées")

    refuser_absences.short_description = "Refuser les absences sélectionnées"

    def has_add_permission(self, request):
        return False


class CongeAdmin(admin.ModelAdmin):
    list_display = ('employe', 'date_debut', 'date_fin', 'statut', 'traite_par')
    list_filter = ('statut', 'date_debut')
    search_fields = ('employe__nom', 'employe__prenom', 'motif')
    readonly_fields = ('employe', 'date_debut', 'date_fin')
    actions = ['valider_conges', 'refuser_conges']

    def valider_conges(self, request, queryset):
        updated = queryset.update(statut='valide', traite_par=request.user)
        self.message_user(request, f"{updated} congés validés")

    valider_conges.short_description = "Valider les congés sélectionnés"

    def refuser_conges(self, request, queryset):
        updated = queryset.update(statut='refuse', traite_par=request.user)
        self.message_user(request, f"{updated} congés refusés")

    refuser_conges.short_description = "Refuser les congés sélectionnés"


class PresenceAdmin(admin.ModelAdmin):
    list_display = ('employe', 'date', 'heure_arrivee', 'heure_depart', 'est_retard', 'duree_travail_formatee')
    list_filter = ('est_retard', 'date')
    search_fields = ('employe__nom', 'employe__prenom')
    readonly_fields = ('employe', 'date', 'duree_travail')

    def duree_travail_formatee(self, obj):
        if obj.duree_travail:
            total_seconds = int(obj.duree_travail.total_seconds())
            heures = total_seconds // 3600
            minutes = (total_seconds % 3600) // 60
            return f"{heures}h {minutes}min"
        return "-"

    duree_travail_formatee.short_description = "Durée travail"

    def has_add_permission(self, request):
        return False


class PenaliteAdmin(admin.ModelAdmin):
    list_display = ('employe', 'montant', 'date', 'motif')
    list_filter = ('date',)
    search_fields = ('employe__nom', 'employe__prenom', 'motif')
    readonly_fields = ('employe', 'date', 'montant', 'motif')

    def has_add_permission(self, request):
        return False


# Enregistrement des modèles
admin.site.register(CustomUser, CustomUserAdmin)
admin.site.register(Employe, EmployeAdmin)
admin.site.register(Absence, AbsenceAdmin)
admin.site.register(Conge, CongeAdmin)
admin.site.register(Presence, PresenceAdmin)
admin.site.register(Penalite, PenaliteAdmin)

# Personnalisation de l'interface
admin.site.site_header = "Gestion des Employés"
admin.site.site_title = "Administration RH"
admin.site.index_title = "Tableau de bord"



