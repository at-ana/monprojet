from django.core.management.base import BaseCommand
from employes.models import CustomUser, Employe
from datetime import date
import random


class Command(BaseCommand):
    help = 'Crée des profils employés pour les comptes admin qui n\'en ont pas'

    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING('\n🔄 Vérification des profils employés pour les admins...\n'))

        admins = CustomUser.objects.filter(role='admin')

        if not admins.exists():
            self.stdout.write(self.style.ERROR('❌ Aucun compte admin trouvé.'))
            return

        crees = 0
        existants = 0

        for index, admin in enumerate(admins):
            self.stdout.write(f'\n👤 {admin.email} (Admin)')
            
            try:
                employe = Employe.objects.get(user=admin)
                self.stdout.write(self.style.WARNING(
                    f'   ⚠️  Profil employé existe déjà: {employe.prenom} {employe.nom}'
                ))
                existants += 1
            except Employe.DoesNotExist:
                # Vérifier si un employé avec cet email existe déjà (non lié à ce user)
                existing_employe = Employe.objects.filter(email=admin.email).first()
                
                if existing_employe:
                    # Lier l'employé existant à ce user admin
                    existing_employe.user = admin
                    existing_employe.save()
                    self.stdout.write(self.style.SUCCESS(
                        f'   ✅ Profil existant lié: {existing_employe.prenom} {existing_employe.nom}'
                    ))
                    crees += 1
                else:
                    # Générer un numéro de téléphone unique
                    telephone_unique = f'06{str(random.randint(10000000, 99999999))}'
                    
                    # Vérifier l'unicité et régénérer si nécessaire
                    while Employe.objects.filter(telephone=telephone_unique).exists():
                        telephone_unique = f'06{str(random.randint(10000000, 99999999))}'
                    
                    # Créer un nouveau profil employé
                    employe = Employe.objects.create(
                        user=admin,
                        nom=admin.last_name or 'Admin',
                        prenom=admin.first_name or 'Utilisateur',
                        email=admin.email,
                        telephone=telephone_unique,
                        poste='Administrateur',
                        salaire=50000.0,
                        date_embauche=date.today(),
                        solde_conges=30.0
                    )
                    self.stdout.write(self.style.SUCCESS(
                        f'   ✅ Profil créé: {employe.prenom} {employe.nom} '
                        f'(Tél: {telephone_unique}, Salaire: {employe.salaire} DH)'
                    ))
                    crees += 1

        self.stdout.write('\n' + '='*60)
        self.stdout.write(self.style.SUCCESS(f'\n✅ Profils créés: {crees}'))
        self.stdout.write(self.style.WARNING(f'⚠️  Profils existants: {existants}'))
        self.stdout.write(self.style.SUCCESS(f'📊 Total employés en base: {Employe.objects.count()}\n'))
