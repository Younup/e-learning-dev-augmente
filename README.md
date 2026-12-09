# Projet fil rouge : Développeur augmenté par l'IA

Application Angular de suivi de tickets (équipe support). Vous y ajoutez une fonctionnalité avec l'aide d'un agent IA, puis vous prouvez, livrables à l'appui, que vous avez cadré, vérifié et validé le travail.

**Durée estimée :** 2 h 30 à 3 h.

**Outil IA imposé : [OpenCode](https://opencode.ai)**, en version **desktop** ou en **CLI** (terminal), au choix. Le parcours est identique dans les deux cas. Le fournisseur suggéré ici est **OpenRouter** et le choix du modèle est libre, cependant il faudra prendre en compte que vous aurez un budget limité en tokens. Notez le fournisseur et le modèle choisi dans vos livrables.

## Ce que vous allez démontrer

- Collaborer efficacement avec un agent IA
- Accélérer le développement sans sacrifier la qualité
- Cadrer, vérifier et valider le code généré
- Passer du vibe coding à une démarche structurée

## Démarrage

1. Cliquez sur **Use this template** (en haut de cette page) pour créer **votre propre dépôt**. Ne faites pas de fork : le contrôle automatique a besoin de l'historique d'origine.
2. Clonez votre dépôt, puis :
   ```bash
   nvm use          # Node 26
   npm ci
   npm test         # tests unitaires (Vitest)
   npm start        # application sur http://localhost:4200
   ```
3. Installez et configurez OpenCode (voir ci-dessous).
4. Lisez la demande métier : [`docs/DEMANDE_METIER.md`](docs/DEMANDE_METIER.md).

## Utiliser OpenCode

1. **Installation.** Suivez la page officielle [opencode.ai](https://opencode.ai) : application desktop (à télécharger) ou CLI (`npm install -g opencode-ai`, ou le script d'installation de la documentation).
2. **Connexion à un modèle.** Au premier lancement, connectez un fournisseur (commande `/connect` dans l'interface).

   2.1 **Choisir OpenRouter comme fournisseur.** Ajoutez un compte, puis entrez votre clé API qui vous aura été fournie.

   2.2 **Choisir un modèle d'IA.** Sélectionnez un modèle avec de bonnes capacités de code, nous recommandons ici un modèle comme _Claude Haiku 5.5_.

3. **Ouverture du projet.** Desktop : ouvrez le dossier de votre dépôt. CLI : placez-vous à la racine du dépôt et lancez `opencode`.
4. **Commandes utiles.** `/init` analyse le projet et génère un fichier `AGENTS.md` ; la touche `Tab` bascule entre le mode _Plan_ (réfléchir sans modifier le code) et le mode _Build_ (modifier). Vérifiez ces commandes dans la documentation de votre version : l'outil évolue vite.

Ne collez pas de secret dans vos échanges, et faites toujours vos commits vous-même après relecture du diff.

## Déroulé

Chaque étape a son livrable dans le dossier [`livrables/`](livrables/). Les consignes détaillées sont dans chaque fichier.

| Étape                      | Ce que vous faites                                                                                                                                                                                                                                         | Livrable                                       |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| 1. Vibe coding             | Vous donnez **uniquement** la demande métier à l'IA et vous acceptez la première proposition. Vous gardez cette tentative sur une branche `etape-1-vibe`.                                                                                                  | `01-vibe-observations.md`                      |
| 2. Analyse humaine         | Vous répondez aux questions de jugement technique sur ce que l'IA a produit.                                                                                                                                                                               | `02-analyse-humaine.md`                        |
| 3. Reprise avec contexte   | Vous créez le fichier de contexte `AGENTS.md` à la racine (OpenCode le lit automatiquement ; `/init` peut servir de point de départ, mais relisez-le et corrigez-le), puis vous demandez un **plan** (mode Plan) et le validez avant toute implémentation. | `AGENTS.md` + `03-plan-valide.md`              |
| 4. Tests et cas limites    | L'IA propose des cas de test, vous les triez et relisez chaque assertion.                                                                                                                                                                                  | `04-cas-de-test.md` + tests dans le code       |
| 5. Revue et responsabilité | Vous relisez le diff et décidez : accepter, corriger ou refuser.                                                                                                                                                                                           | `05-revue.md` + description de la Pull Request |

Tout au long du parcours, notez vos échanges avec l'IA dans [`livrables/prompts-log.md`](livrables/prompts-log.md).

## Règles du jeu

- Vous êtes responsable du résultat, pas l'outil.
- Faites au moins un commit par étape : l'historique Git fait partie des preuves.
- Ouvrez une **Pull Request** de votre branche de travail vers `main` et remplissez son modèle.
- Ne collez jamais de secret (clé d'API, mot de passe, données personnelles) dans un prompt ni dans un livrable.
- Le projet est volontairement imparfait, comme un vrai projet : documentation partielle, historique, choix discutables. C'est à vous de le lire avec un œil critique.

## Contrôle automatique

À chaque push et chaque Pull Request, GitHub Actions lance deux vérifications :

1. **Build et tests** : l'application compile et les tests passent.
2. **Livrables** : `scripts/check-livrables.mjs` contrôle que les livrables existent, sont renseignés et cohérents avec l'historique Git. Il distingue les **erreurs** (bloquantes) des **avertissements** (à lire, à justifier, non bloquants).

Vous pouvez l'exécuter en local avant de pousser :

```bash
npm run check:livrables
```

Le script ne juge pas la qualité de votre raisonnement. Il vérifie que les traces existent. Un parcours qui passe tous les contrôles avec des livrables bâclés reste un mauvais parcours.

## Structure

```
docs/               Demande métier et documentation du projet
livrables/          Vos preuves, une par étape
src/app/tickets/    Le code de la fonctionnalité (modèle, service, composant, tests)
scripts/            Contrôle automatique des livrables
.github/            CI et modèle de Pull Request
LICENSE             Licence du code (MIT)
LICENSE-CONTENU     Licence des contenus pédagogiques (CC BY-NC-SA 4.0)
```

## Licence

- Le **code** (`src/`, `scripts/`, configuration) est sous licence **MIT** : voir [`LICENSE`](LICENSE).
- Les **contenus pédagogiques** (ce README, `docs/`, `livrables/`, modèle de Pull Request) sont sous licence **CC BY-NC-SA 4.0** : voir [`LICENSE-CONTENU`](LICENSE-CONTENU). Vous pouvez les réutiliser avec mention de l'auteur, sans usage commercial, et en conservant la même licence.
- Le nom et les logos de Younup ne sont pas couverts par ces licences.
- Votre dépôt, votre code et vos livrables vous appartiennent.
