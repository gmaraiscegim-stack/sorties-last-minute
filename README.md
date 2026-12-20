# À portée

MVP web pour trouver une sortie de dernière minute qui convient à tout un groupe. Les participants définissent leur point de départ, le trajet maximum, le budget, la catégorie et l’horaire. L’application calcule une shortlist, puis chacun vote depuis un lien partagé avant d’ouvrir un lien externe vers le lieu.

## Périmètre de cette version

- Démo pour 2 à 6 participants dans huit zones : Paris, Lyon, Marseille, Toulouse, Bordeaux, Lille, Nantes et Rouen.
- Catégories : cinéma, restaurant et spa, ou toutes les catégories.
- Points de départ prédéfinis propres à chaque zone, avec quatre propositions par métropole hors Paris et huit à Paris.
- Géolocalisation navigateur facultative, ou sélection manuelle d’une agglomération et d’un point de départ.
- Détection de la zone configurée la plus proche lorsque la position GPS se trouve dans son rayon d’influence.
- Calcul estimatif des distances et temps de trajet pour chaque participant.
- Filtres par catégorie, budget, trajet maximal et prochain créneau.
- Activités filtrées selon la métropole de la session.
- Session partageable par URL, vote modifiable et suppression du vote.
- Classement par correspondance, votes, trajet ou prix.
- Détection du consensus lorsque tous les participants votent pour la même activité.
- Liens externes vers le site ou une recherche cartographique du lieu.
- Sessions persistées dans un fichier JSON local.

**Important : les tarifs, notes, créneaux, coordonnées des fiches et temps de trajet sont des données de démonstration.** Ils ne proviennent d’aucun flux en temps réel. Les fiches parisiennes sont illustratives ; les fiches des sept autres métropoles sont explicitement fictives et leurs liens ouvrent une recherche cartographique de catégorie. Les informations réelles doivent être vérifiées via le lien externe. La réservation et le paiement ne sont pas intégrés.

Le vote ne comporte pas d’authentification : toute personne ayant le lien peut sélectionner un prénom et voter à sa place. Ces limites sont affichées dans l’interface.

## Géolocalisation et zones métropolitaines

Le bouton **Autour de moi** ou le bouton GPS d’un participant demande l’autorisation du navigateur. Aucune position n’est collectée sans cette action. La position est comparée aux centres configurés dans `shared/metros.ts` ; la zone la plus proche est retenue si sa distance est inférieure ou égale à `influenceRadiusKm`. Ces rayons sont des zones de démonstration configurables, pas des limites administratives officielles.

Si la position est hors des zones disponibles, si l’autorisation est refusée ou si le navigateur ne fournit pas la géolocalisation, l’utilisateur peut choisir manuellement une agglomération et un point de départ. La géolocalisation nécessite un contexte sécurisé : HTTPS ou `localhost`.

Les coordonnées sont arrondies à trois décimales, soit environ 100 m, avant validation et enregistrement. Elles sont transmises à l’API et conservées dans la session partagée pour calculer les trajets ; toute personne ayant accès à cette session peut donc accéder aux données qu’elle contient. Les temps de trajet restent des estimations démonstratives et n’utilisent pas les transports en commun réels.

### Gérer les agglomérations

La configuration centrale se trouve dans `shared/metros.ts` :

- `id` : identifiant utilisé par les lieux, activités et sessions ;
- `name` et `shortName` : libellés affichés ;
- `center` : latitude et longitude du centre de référence ;
- `influenceRadiusKm` : rayon de détection et de validation GPS.

Pour ajouter une zone, il faut également ajouter ses points de départ dans `shared/locations.ts` et ses activités dans `server/data.ts` ou `server/metro-data.ts`. L’API expose `GET /api/metros` et `GET /api/locations?metroId=lyon`. Il n’y a pas encore d’interface d’administration CRUD : la gestion des zones est actuellement une configuration de code.

Les anciennes requêtes API sans `metroId` et les anciennes sessions JSON sans zone sont compatibles : elles sont normalisées sur Paris.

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

## Préparer un test public sur Render

Le fichier `render.yaml` décrit un service web Node.js unique qui sert le frontend et l’API. La version Node.js est fixée dans `.node-version`, le health check utilise `/api/health` et les déploiements automatiques sont désactivés avec `autoDeployTrigger: 'off'`.

Pour tester une branche depuis le tableau de bord Render :

1. Dans **New > Web Service**, connecter le dépôt GitHub et sélectionner la branche à tester.
2. Choisir le runtime **Node**, le plan **Free** s’il est proposé et la région **Frankfurt**.
3. Utiliser `npm ci --include=dev && npm run build` comme commande de build et `npm start` comme commande de démarrage.
4. Ajouter `NODE_ENV=production` et `HOST=0.0.0.0`, puis indiquer `/api/health` comme chemin de health check.
5. Désactiver **Auto-Deploy**, vérifier les réglages et lancer manuellement le déploiement. Render affiche ensuite l’URL HTTPS du service.

**Validation requise avant la mise en ligne :** cette démo est publique et sans authentification. Toute personne ayant l’URL peut créer des sessions et voter ; toute personne ayant un lien de session peut accéder à ses données, y compris aux coordonnées GPS approximatives. Ne pas y saisir de données personnelles. Le plan gratuit peut mettre l’instance en veille et le stockage JSON local est éphémère : les sessions peuvent disparaître lors d’un redémarrage ou d’un redéploiement.

En local, `HOST` vaut `127.0.0.1` par défaut. La valeur `0.0.0.0` du fichier Render est uniquement destinée au service hébergé par Render.

## Vérifications

```bash
npm run typecheck
npm test
npm run build
npm audit --audit-level=high
```

Le workflow `.github/workflows/ci.yml` exécute ces vérifications sur les pull requests et sur `main`.

## Configuration

- `PORT` : port HTTP, `3001` par défaut.
- `HOST` : interface d’écoute, `127.0.0.1` par défaut ; Render utilise `0.0.0.0` pour son service hébergé.
- `DATA_FILE` : chemin du fichier de persistance. Par défaut, `a-portee-sessions.json` dans le dossier temporaire du système.
- `NODE_ENV=production` : active le service du build frontend par Express via `npm start`.
- `.node-version` : version Node.js utilisée par Render, actuellement `22.24.0`.

## Structure

- `src/` : pages, composants et styles React.
- `server/` : API, données de démo, moteur de recherche et persistance.
- `shared/` : types, coordonnées, zones et lieux partagés entre le client et le serveur.
- `tests/` : tests unitaires et tests d’intégration de l’API.

## Prochaines étapes hors MVP

- Interface d’administration pour gérer les zones, les lieux et les activités.
- Géocodage d’adresses et temps de transport temps réel via un fournisseur de mobilité.
- Flux de disponibilités et tarifs vérifiés avec les partenaires.
- Comptes ou liens de vote individuels non usurpables.
- Réservation et paiement intégrés après accords avec les établissements.
- Base de données et file de persistance adaptée à une montée en charge.
- Accessibilité des lieux, préférences alimentaires et autres contraintes du groupe.
