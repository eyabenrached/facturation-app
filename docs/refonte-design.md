# Refonte visuelle et éditoriale — EURAFR TOURS

## Modifications

- Site public : identité bleu pétrole, sable et or, accueil avec visuel et présentation détaillée, fiches services, destinations, parcours de demande de devis, engagements et partenaires.
- Services : descriptions, liste des prestations, liens directs et FAQ.
- À propos : présentation de l'agence, publics accompagnés et méthode de travail.
- Contact : formulaire enrichi (service, dates et effectif), préremplissage depuis les liens, contacts directs. L'envoi continue à utiliser le client de messagerie du visiteur : aucun message n'est envoyé automatiquement par le site.
- Connexion : mise en page dédiée, affichage/masquage du mot de passe, libellés accessibles.
- Gestion : navigation latérale regroupée par fonction, nouvelle présentation des tableaux, formulaires, cartes et boutons. Les rôles et les routes sont conservés.

Le backend, les règles de facturation, les écritures comptables, les données et la génération des PDF n'ont pas été modifiés. Les coordonnées, le logo et les photos proviennent du projet d'origine.

## Installation et mise à jour

Conservez une copie de votre projet actuel et de votre base. Le fichier ZIP contient l'ensemble du projet source. Pour mettre à jour une installation qui fonctionne déjà, appliquez les fichiers du dossier frontend à votre frontend existant, sans écraser votre fichier .env personnel. Les dépendances n'ont pas changé.

Dans PowerShell, depuis le dossier frontend :

```powershell
npm ci
npm run dev
```

Pour une compilation de production :

```powershell
npm run build
```

Ouvrez http://localhost:5173 pour le développement. Le backend FastAPI doit être démarré avec sa propre configuration PostgreSQL pour accéder à l'espace professionnel.

## Vérifications effectuées

- Compilation TypeScript et Vite : réussie.
- Rendu statique React des cinq pages publiques avec contrôle des titres, liens, champs et préremplissage de destination : réussi.
- Vérification d'intégrité de l'archive et préservation du backend : effectuée lors de la livraison.
- Le navigateur de test local ne pouvait pas démarrer. Le rendu visuel interactif et l'authentification avec une base réelle restent à valider sur votre poste.
- Les textes commerciaux sont proposés pour validation par l'agence. Aucune offre tarifaire ou garantie commerciale nouvelle n'a été ajoutée.
