# Modification groupée du prix des mouvements

## Objectif
Depuis la page **Mouvements**, appliquer un même prix à plusieurs navettes sélectionnées en une seule action.

## Utilisation
1. Cliquer sur « Sélectionner des mouvements à refaire » et cocher les mouvements voulus.
2. Cliquer sur « Modifier le prix (N sélectionnés) ».
3. Saisir le nouveau prix (TND) puis « Appliquer ».

Le bouton est visible pour l'admin, et pour le gestionnaire uniquement si les tarifs automatiques sont débloqués (même règle que le prix manuel).

## API
`POST /mouvements/modifier-prix-groupe` (utilisateur connecté)

Requête :
```json
{ "ids": [12, 13, 14], "nouveau_prix": 120 }
```
Réponse :
```json
{ "modifies": 2, "ignores_factures": [14], "ignores_offerts": [] }
```

Erreurs : `400` si aucune sélection, `404` si un identifiant est introuvable, `422` si le prix est négatif.

## Règles métier
- Les mouvements déjà facturés sont ignorés (modification bloquée).
- Les mouvements offerts (prix 0) sont ignorés.
- Sur un remplacement de véhicule, le mode de prix passe à `manuel` (prix négocié).
- Le tarif client appris (`tarifs_clients`) n'est pas modifié : seuls les prix des mouvements changent.

## Fichiers modifiés
- `backend/app/routers/mouvements.py` : route `modifier-prix-groupe`
- `backend/app/schemas.py` : `MouvementsPrixGroupeIn` / `MouvementsPrixGroupeOut`
- `frontend/src/pages/Mouvements.tsx` : bouton et fenêtre de saisie
