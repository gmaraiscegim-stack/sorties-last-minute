# À portée

MVP web pour trouver une sortie de dernière minute qui convient à tout un groupe. Les participants définissent leur point de départ, le trajet maximum, le budget, la catégorie et l’horaire. L’application calcule une shortlist, puis chacun vote depuis un lien partagé avant d’ouvrir le site du lieu pour réserver.

## Périmètre de cette version

- Démo limitée à Paris, pour 2 à 6 participants.
- Catégories : cinéma, restaurant et spa, ou toutes les catégories.
- Huit points de départ parisiens prédéfinis.
- Calcul estimatif des distances et temps de trajet pour chaque participant.
- Filtres par catégorie, budget, trajet maximal et prochain créneau.
- Session partageable par URL, vote modifiable et suppression du vote.
- Classement par correspondance, votes, trajet ou prix.
- Détection du consensus lorsque tous les participants votent pour la même activité.
- Liens externes vers les sites des établissements.
- Sessions persistées dans un fichier JSON local.

**Important : les tarifs, notes, créneaux et temps de trajet sont des données de démonstration.** Ils ne proviennent d’aucun flux en temps réel. Les établissements et liens sont fournis à titre illustratif ; les informations réelles doivent être vérifiées sur le site du lieu. Le vote ne comporte pas d’authentification : toute personne ayant le lien peut sélectionner un prénom et voter à sa place. Ces limites sont affichées dans l’interface.

## Stack

- React 19, TypeScript et Vite pour le frontend.
- Express pour l’API.
- Zod pour la validation des requêtes.
- Vitest et Supertest pour les tests.
- Aucun compte, clé API ou service externe requis pour lancer la démo.

## Lancer le projet

Prérequis : Node.js 22 et npm.

```bash
npm install
npm run dev
```

- Interface Vite : `http://127.0.0.1:5173`
- API Express : `http://127.0.0.1:3001`
- Les deux serveurs écoutent uniquement sur la loopback par défaut.

Pour servir le frontend et l’API sur le même port :

```bash
npm run build
npm start
```

Puis ouvrir `http://127.0.0.1:3001`.

## Vérifications

```bash
npm run typecheck
npm test
npm run build
```

## Configuration

- `PORT` : port HTTP, `3001` par défaut.
- `DATA_FILE` : chemin du fichier de persistance. Par défaut, `a-portee-sessions.json` dans le dossier temporaire du système.
- `NODE_ENV=production` : active le service du build frontend par Express via `npm start`.

## Structure

- `src/` : pages, composants et styles React.
- `server/` : API, données de démo, moteur de recherche et persistance.
- `shared/` : types et lieux partagés entre le client et le serveur.
- `tests/` : tests unitaires et tests d’intégration de l’API.

## Prochaines étapes hors MVP

- Géocodage d’adresses et temps de transport temps réel via un fournisseur de mobilité.
- Flux de disponibilités et tarifs vérifiés avec les partenaires.
- Comptes ou liens de vote individuels non usurpables.
- Réservation et paiement intégrés après accords avec les établissements.
- Base de données et file de persistance adaptée à une montée en charge.
- Accessibilité des lieux, préférences alimentaires et autres contraintes du groupe.
