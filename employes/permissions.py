from rest_framework.permissions import BasePermission, SAFE_METHODS
from rest_framework import permissions


# ----------------------------
# RÔLES SPÉCIFIQUES
# ----------------------------

class IsAdminUserRole(BasePermission):
    """Autorise uniquement les utilisateurs avec le rôle 'admin'"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'

class IsRHUserRole(BasePermission):
    """Autorise les utilisateurs avec le rôle 'admin' ou 'rh'"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'rh']

class IsEmployeUserRole(BasePermission):
    """Autorise les utilisateurs avec le rôle 'employe'"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'employe'

class IsStrictRHUserRole(BasePermission):
    """
    Autorise uniquement les utilisateurs avec le rôle 'rh'
    """
    def has_permission(self, request, view):
        return hasattr(request.user, 'role') and request.user.role == 'rh'
        
# ----------------------------
# ACCÈS SELON OBJET
# ----------------------------

class IsSelfOrAdmin(BasePermission):
    """
    Autorise l'accès à ses propres données ou aux admins
    """
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        if hasattr(obj, 'user'):
            return obj.user == request.user
        if hasattr(obj, 'employe'):
            return obj.employe.user == request.user
        return False

class IsOwnerOrReadOnly(BasePermission):
    """
    Lecture autorisée pour tous les utilisateurs, modification uniquement pour le propriétaire ou un admin
    """
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user.role == 'admin':
            return True
        if hasattr(obj, 'user'):
            return obj.user == request.user
        if hasattr(obj, 'employe'):
            return obj.employe.user == request.user
        return False

# ----------------------------
# PERMISSIONS FONCTIONNELLES
# ----------------------------

class CanValidateAbsence(BasePermission):
    """
    Autorise la validation des absences uniquement aux RH/Admin
    """
    def has_permission(self, request, view):
        return request.user.is_authenticated and \
               request.user.role in ['admin', 'rh'] and \
               getattr(view, 'action', None) in ['validate', 'reject']



# ----------------------------
# Mixte Employé ou Admin
# ----------------------------

class IsEmployeOrAdmin(BasePermission):
    """
    Autorise les employés à accéder à leurs propres données, et admin à tout voir
    """
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'employe']

    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        if hasattr(obj, 'employe'):
            return obj.employe.user == request.user
        return False

class IsAdminOrOwner(BasePermission):
    """
    Autorise seulement l'utilisateur propriétaire de l'objet OU les administrateurs.
    """

    def has_object_permission(self, request, view, obj):
        return request.user.is_staff or obj.user == request.user

class CanAccessDashboard(BasePermission):
    """
    Autorise l'accès au dashboard RH/Admin/Manager
    """
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['admin', 'rh', 'manager']
