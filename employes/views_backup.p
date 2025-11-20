from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Employe
from .serializers import EmployeSerializer
from rest_framework.views import APIView
from django.urls import reverse  # Ajout de l'import
from django.http import HttpResponse  # Ajout pour la vue home
class ApiRoot(APIView):
    """
    Point d'entrée principal de l'API
    Affiche tous les endpoints disponibles avec leur documentation
    """
    def get(self, request):
        return Response({
            'employes': {
                'list_url': reverse('employe-list', request=request),
                'detail_pattern': 'employes/<int:pk>/',
                'description': 'Gestion complète des employés (CRUD)',
                'methods_available': ['GET', 'POST', 'PUT', 'DELETE']
            },
            'documentation': {
                'swagger': request.build_absolute_uri('/swagger/') if 'swagger' in reverse('api-root') else None,
                'postman_collection': 'http://votre-lien/postman'
            },
            'status': 'API opérationnelle'
        })
class ApiRoot(APIView):
    """
    Vue racine de l'API qui liste les endpoints disponibles
    """
    def get(self, request):
        return Response({
            'employes': reverse('employe-list', request=request),
        })

def home(request):
    return HttpResponse("Bienvenue sur l'API Employés")

@api_view(['GET', 'POST'])
def employe_list(request):
    if request.method == 'GET':
        employes = Employe.objects.all()
        serializer = EmployeSerializer(employes, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = EmployeSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

@api_view(['GET', 'PUT', 'DELETE'])
def employe_detail(request, pk):
    try:
        employe = Employe.objects.get(pk=pk)
    except Employe.DoesNotExist:
        return Response(status=404)

    if request.method == 'GET':
        serializer = EmployeSerializer(employe)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        serializer = EmployeSerializer(employe, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
    
    elif request.method == 'DELETE':
        employe.delete()
        return Response(status=204)
