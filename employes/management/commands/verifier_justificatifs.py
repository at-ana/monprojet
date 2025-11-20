from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta

from employes.models import Absence

class Command(BaseCommand):
    help = "Vérifie les absences en attente depuis plus de 3 jours et applique les pénalités si aucun justificatif n’a été fourni."

    def handle(self, *args, **kwargs):
        today = timezone.now().date()
        delai_max = today - timedelta(days=3)

        absences_en_retard = Absence.objects.filter(
            statut_justification='en_attente',
            date_debut__lte=delai_max
        )

        total = 0
        for absence in absences_en_retard:
            if not absence.penalite_appliquee:
                absence.statut_justification = 'refuse'
                absence.appliquer_penalite()
                absence.save()
                total += 1

        self.stdout.write(self.style.SUCCESS(
            f'Verification terminée : {total} absences ont été pénalisées.'
        ))

