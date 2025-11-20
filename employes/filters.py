import django_filters
from .models import Annonce

class AnnonceFilter(django_filters.FilterSet):
    titre = django_filters.CharFilter(lookup_expr='icontains')  # filtre partiel

    class Meta:
        model = Annonce
        fields = ['titre', 'date_expiration']
