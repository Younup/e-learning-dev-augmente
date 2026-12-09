# Suivi des tickets : documentation du projet

> Dernière mise à jour : 2025 (version 0.3)

## Présentation

Petite application interne qui affiche la liste des tickets de l'équipe support.

## Lancer le projet

```bash
npm install
npm start
```

## Tests

Les tests unitaires utilisent **Jasmine** et **Karma** :

```bash
ng test --browsers=ChromeHeadless
```

## Structure

- `src/app/tickets/` : tout ce qui concerne les tickets.
- `ticket.service.ts` : fournit les tickets (données simulées pour l'instant).
- `ticket-list.ts` : composant d'affichage.

## Modèle de données

Un ticket possède un `id`, un `title`, un `status`, une `priority` et une date de création.

Statuts possibles : `open`, `in_progress`, `done`.
Priorités possibles : `low`, `medium`, `high`.

## Conventions

À compléter.
