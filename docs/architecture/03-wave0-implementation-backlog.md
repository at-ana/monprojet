# Wave 0 — Backlog d’implémentation (actionnable)

## But de la vague
Mettre en place les fondations techniques avant extraction microservices.

## Epic A — API Gateway
### Tâches
- Créer un composant gateway (Nginx/Kong/Traefik, choix simple: Nginx en premier).
- Router `/api/*` vers backend actuel sans changer la logique métier.
- Ajouter en-têtes de corrélation (`X-Correlation-Id`).

### Validation
- Requête frontend via gateway retourne les mêmes réponses que l’accès direct.
- Logs backend contiennent l’identifiant de corrélation.

## Epic B — SSO Keycloak
### Tâches
- Démarrer Keycloak local (Docker) avec un realm `erp-rh`.
- Créer client OIDC pour React (PKCE) et client service pour API.
- Définir rôles (`admin`, `rh`, `manager`, `employe`) et mapper claims.

### Validation
- Login/logout via Keycloak fonctionnels.
- Token JWT contient les rôles attendus.
- Endpoint protégé refuse accès sans rôle adéquat.

## Epic C — Messaging RabbitMQ
### Tâches
- Ajouter RabbitMQ local (Docker).
- Définir convention d’événements JSON (enveloppe standard).
- Implémenter un premier publisher de démonstration depuis le monolithe.

### Validation
- Événement publié et consommé avec ACK.
- Retry + DLQ testés sur scénario d’erreur simulée.

## Epic D — Quality Gate minimale
### Tâches
- Ajouter tests backend prioritaires (auth + présence + congés).
- Ajouter base E2E frontend (Cypress) avec 1 scénario critique.
- Configurer GitHub Actions: lint + tests backend + build frontend.

### Validation
- Pipeline passe sur une PR saine.
- Pipeline échoue volontairement si test cassé.

## Epic E — Conteneurisation de base
### Tâches
- Écrire Dockerfile backend, frontend.
- Ajouter `docker-compose.yml` pour backend + frontend + mysql + keycloak + rabbitmq.
- Documenter commandes de démarrage local.

### Validation
- Stack complète démarre via une seule commande.
- Frontend accessible, login opérationnel, API joignable via gateway.

## Ordre d’exécution recommandé
1. Gateway
2. Keycloak
3. RabbitMQ
4. Tests et CI
5. Docker compose complet

## Contraintes pédagogiques (anti copier-coller)
Pour chaque technologie introduite:
1) expliquer le pourquoi dans ERP-RH,
2) expliquer chaque bloc de config/code,
3) valider compréhension avec mini-quiz,
4) passer à l’étape suivante uniquement après validation.
