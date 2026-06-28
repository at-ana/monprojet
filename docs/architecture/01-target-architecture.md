# ERP-RH — Architecture cible (PFE Enterprise)

## 1) Pourquoi cette architecture ?
Le monolithe actuel fonctionne, mais mélange plusieurs domaines métier dans une seule app Django (`employes`) et rend la montée en charge, les tests ciblés et l’évolution d’équipe plus difficiles.

Objectif cible:
- découper par domaines métier (bounded contexts),
- garder une migration progressive (sans Big Bang),
- standardiser sécurité, observabilité et déploiement.

## 2) Bounded Contexts (microservices cibles)
Services recommandés:
- **iam-service**: authentification/autorisation via Keycloak (OIDC), mapping rôles/claims.
- **employee-service**: profils employés, données RH de base.
- **attendance-service**: présence, scan QR, retards.
- **leave-service**: congés et absences, validation RH/manager.
- **payroll-service**: calcul paie/pénalités et génération de fiches.
- **notification-service**: emails, annonces, rappels.
- **api-gateway**: point d’entrée unique frontend → backend.

> Règle de ownership: chaque donnée métier a un seul service propriétaire (source of truth).

## 3) Communication inter-services
### 3.1 Synchrone
- HTTP REST via API Gateway pour les requêtes frontend.
- Appels inter-services synchrones limités aux besoins stricts.

### 3.2 Asynchrone (broker)
Choix retenu pour PFE: **RabbitMQ**.

Pourquoi RabbitMQ ici:
- plus simple à opérer qu’un cluster Kafka pour une première architecture event-driven,
- excellent pour workflows métier (files + retry + dead-letter),
- très pédagogique pour montrer idempotence et résilience.

Événements métier initiaux:
- `EmployeeCreated`
- `PresenceRecorded`
- `AbsenceDetected`
- `LeaveApproved`
- `PayrollGenerated`

Bonnes pratiques:
- payload versionné (`event_version`),
- identifiant de corrélation (`correlation_id`),
- idempotence côté consumer,
- retry exponentiel + DLQ.

## 4) Sécurité & SSO (OIDC)
Choix retenu: **Keycloak self-hosted**.

Principes:
- Keycloak devient Identity Provider (IdP).
- Frontend React s’authentifie via OIDC (Authorization Code + PKCE).
- API Gateway valide le JWT et propage les claims utiles (`sub`, `roles`, `email`).
- Les services appliquent l’autorisation fine (RBAC métier).

Mapping initial des rôles:
- `admin`, `rh`, `manager`, `employe`.

## 5) Contrats API et versioning
- Exposer les APIs via `/api/v1/...` derrière gateway.
- Éviter les changements cassants: ajouter avant de supprimer.
- Maintenir compatibilité transitoire avec routes monolithe existantes.

## 6) Données
Cible long terme:
- **database per service**.

Trajectoire de migration:
1. phase transitoire avec schéma partagé contrôlé,
2. extraction progressive des tables/données par service,
3. synchronisation via événements (event-carried state transfer) selon besoin.

## 7) Observabilité (dès la fondation)
- Logs structurés JSON, corrélables via `correlation_id`.
- Metrics (latence, taux d’erreur, queue depth).
- Tracing distribué (OpenTelemetry) après la 1re extraction réussie.

## 8) Alignement avec l’existant
Ce blueprint s’aligne avec:
- routes centralisées actuelles dans `monprojet/urls.py` et `employes/urls.py`,
- auth JWT existante dans `monprojet/settings.py`,
- frontend actuellement branché en direct sur backend (`frontend/src/api.js`).

Le passage se fait par **strangler pattern**: la gateway prend progressivement le trafic, puis chaque domaine est extrait.
