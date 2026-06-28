from django.core.management.base import BaseCommand
from employes.models import FicheDePaie, Employe
from datetime import date
from dateutil.relativedelta import relativedelta


class Command(BaseCommand):
    help = 'Génère des fiches de paie de test pour tous les employés'

    def add_arguments(self, parser):
        parser.add_argument(
            '--mois',
            type=int,
            default=3,
            help='Nombre de mois de fiches à générer (défaut: 3)'
        )

    def handle(self, *args, **options):
        nb_mois = options['mois']
        self.stdout.write(self.style.WARNING(f'\n🔄 Génération de {nb_mois} mois de fiches de paie...\n'))

        employes = Employe.objects.all()

        if not employes.exists():
            self.stdout.write(self.style.ERROR('❌ Aucun employé trouvé dans la base de données.'))
            self.stdout.write(self.style.WARNING('💡 Créez d\'abord des employés avant de générer des fiches.'))
            return

        fiches_creees = 0
        fiches_existantes = 0

        for employe in employes:
            self.stdout.write(f'\n👤 Traitement de {employe.prenom} {employe.nom}...')
            
            for i in range(nb_mois):
                # Premier jour du mois (mois actuel - i)
                mois = date.today().replace(day=1) - relativedelta(months=i)
                
                # Vérifier si la fiche existe déjà
                if FicheDePaie.objects.filter(employe=employe, mois=mois).exists():
                    self.stdout.write(f'   ⚠️  {mois.strftime("%B %Y")} - déjà existante')
                    fiches_existantes += 1
                    continue

                # Calculer les montants
                salaire_brut = employe.salaire
                penalites = employe.penalite_totale if hasattr(employe, 'penalite_totale') else 0.0
                salaire_net = salaire_brut - penalites

                # Créer la fiche
                fiche = FicheDePaie.objects.create(
                    employe=employe,
                    mois=mois,
                    salaire_brut=salaire_brut,
                    penalites=penalites,
                    salaire_net=salaire_net
                )
                
                self.stdout.write(self.style.SUCCESS(
                    f'   ✅ {mois.strftime("%B %Y")} - '
                    f'Brut: {salaire_brut:.2f} DH, Net: {salaire_net:.2f} DH'
                ))
                fiches_creees += 1

        self.stdout.write('\n' + '='*60)
        self.stdout.write(self.style.SUCCESS(f'\n✅ Fiches créées: {fiches_creees}'))
        self.stdout.write(self.style.WARNING(f'⚠️  Fiches existantes: {fiches_existantes}'))
        self.stdout.write(self.style.SUCCESS(f'📊 Total fiches en base: {FicheDePaie.objects.count()}\n'))
