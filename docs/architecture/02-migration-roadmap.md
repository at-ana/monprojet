# ERP-RH — Roadmap de migration (Strangler Pattern)

## Vue d’ensemble
Migration en 4 vagues, chacune livrable en production sans interruption majeure.

## Vague 0 — Foundation (1 à 2 semaines)
Objectif: préparer le terrain sans casser le monolithe.

Livrables:
- API Gateway en façade (même si simple reverse proxy initialement).
- Keycloak opérationnel (realm, client frontend, rôles).
- Normalisation des variables d’environnement et secrets.
- Convention de logs + `correlation_id`.
- Base tests: smoke API + pipeline CI minimal.

Critères d’acceptation:
- login OIDC fonctionnel en environnement local,
- frontend passe par gateway pour au moins 1 endpoint,
- CI exécute lint + tests backend de base.

## Vague 1 — Extraction Attendance (2 à 3 semaines)
Objectif: extraire le domaine présence (faible dépendance et forte valeur démonstrative).

Livrables:
- `attendance-service` autonome.
- Publication `PresenceRecorded` vers RabbitMQ.
- Consommation côté monolithe/notification (transitoire).
- Tests API et contrats d’événements.

Critères d’acceptation:
- parcours pointage complet via gateway,
- event traité au moins une fois sans doublon métier,
- rollback documenté.

## Vague 2 — Absences/Congés (2 à 4 semaines)
Objectif: isoler la logique de validation RH/manager.

Livrables:
- `leave-service` autonome.
- événements `AbsenceDetected`, `LeaveApproved`.
- règles métier centralisées et testées.

Critères d’acceptation:
- création/validation congé fonctionnelle de bout en bout,
- couverture tests métier en hausse significative,
- suppression des dépendances directes au monolithe sur ce domaine.

## Vague 3 — Paie + Notifications (3 à 4 semaines)
Objectif: finaliser les flux événementiels et la valeur RH complète.

Livrables:
- `payroll-service` + `notification-service`.
- `PayrollGenerated` + envoi notifications.
- intégration CI/CD complète + premiers manifests K8s.

Critères d’acceptation:
- génération fiche de paie fiable et traçable,
- E2E critiques verts (auth, présence, congés, paie),
- runbook d’exploitation prêt.

## Risques majeurs et parades
- **Couplage implicite du monolithe** → cartographier dépendances avant extraction.
- **Régression auth/rôles** → tests d’autorisation dédiés.
- **Perte ou doublon d’événements** → idempotence + DLQ + monitoring.
- **Dérive planning** → limiter WIP et valider chaque vague par critères mesurables.

## Définition of Done (globale)
- Architecture documentée et comprise.
- Tests automatisés fiables à chaque merge.
- Déploiement reproductible (Docker + CI).
- Observabilité suffisante pour diagnostiquer un incident rapidement.
