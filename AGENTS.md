# brand-assets

Identité de Hermez (l'agence digitale qui porte les produits) et icônes et bannières de ses projets open source, rassemblées dans un système visuel unique.

## Stack

- `projects/` : des images (`.png`) organisées par projet, sans code.
- `site/` : le site du design system — React 19, Vite, Tailwind CSS v4, composants shadcn (base-luma) et `react-resource-view` (gabarit d'administration `AdminLayout`). Statique, sans backend, publié sur GitHub Pages par `.github/workflows/pages.yml` à chaque push sur `main`. Gestionnaire : pnpm.

## Commandes

Rien à exécuter à la racine. Dans `site/` :

- `pnpm install`
- `pnpm dev` : serveur de développement (port 3000)
- `pnpm typecheck`
- `pnpm build` : sortie dans `site/dist` ; `SITE_BASE=/brand-assets/` pour le préfixe de GitHub Pages
- `pnpm render:check` : contrôle du rendu des composants dans Chrome, sur le site construit (donc après `pnpm build`)
- `pnpm sync:test` : les tests de `brand-sync` (`scripts/brand-sync.test.mjs`, registry local et vraie CLI shadcn), lancés par la CI
- `pnpm chat:test` : les tests du rendu Markdown du kit de chat (`scripts/chat-markdown.test.mjs`), lancés par la CI
- `pnpm registry:build` : le registry shadcn dans `site/public/r` (lancé par `pnpm build`, non versionné)

Il n'y a ni lint ni autre test que ceux de `brand-sync` et du Markdown du chat. La CI lance `pnpm render:check` à chaque pull request et à chaque push sur `main` (`.github/workflows/render-check.yml`).

## Site (`site/`)

- Les tokens vivent dans `site/src/styles.css`, seule source. Les pages de tokens relisent les variables dans le navigateur (`useCssVar`), elles ne les recopient pas.
- Les composants shadcn sont dans `site/src/ui` (copie de ceux de Resource View).
- Variantes d'orientation : les composants écrivent `data-horizontal:` et `data-vertical:`, mais Base UI pose `data-orientation="horizontal"`. `styles.css` déclare donc ces deux `@custom-variant` (mêmes définitions que `shadcn/tailwind.css`, que le site n'importe pas) et le registry les livre avec le style `hermez`. Les écrire en bloc avec `@slot` : `build-registry.ts` ignore les instructions sans bloc, comme `@custom-variant dark (…)`, que le CLI shadcn pose lui-même. Un composant qui utilise une autre variante `data-*` : vérifier que Base UI pose vraiment cet attribut, sinon la déclarer là aussi.
- Contrôle du rendu (`scripts/check-render.ts`, playwright-core avec le Chrome installé, sans navigateur téléchargé) : des mesures, pas d'images de référence, sur les pages de démo, en sombre et en clair, à 1280 et 375 px (séparateurs, onglets, groupe de boutons, barre de défilement, rayon des contrôles). Un composant dont un trait ou une disposition peut disparaître en silence y gagne une entrée dans `checks`. `CAPTURES=<dossier>` garde les captures ; en CI elles sont l'artefact `captures`.
- Un seul thème, « Orbite », tech et d'humeur spatiale : neutres froids bleutés (nuit `#05070d` en sombre, `#f5f7fb` en clair), orange nova `#f2803f` en sombre et `#c2410c` sous un texte blanc en clair, rayon de base 0.375rem, que tous les contrôles prennent tel quel (`rounded-lg`, à toutes les tailles), en sombre un fond de nuit et des cartes en verre (`styles.css`, pour tous) et un ciel de voiles colorés à la demande (`src/sky/hermez-sky.css`, item `hermez-sky`), Space Grotesk pour les titres, site et visuels (Fontsource, `src/fonts.ts` ; Schibsted Grotesk ne sert plus, Bricolage Grotesque est abandonnée, ne pas y revenir), police du système pour le texte. Sombre par défaut, sur tous les sites Hermez qui utilisent Brand Assets (décision du 19/12/2026), sauf opoil.app, en clair par défaut (décision du 23/12/2026) : `dark:` ne dépend que d'une classe `.dark` (jeu de tokens sombres dans `styles.css`), posée sur `<html>` dès le HTML (`index.html`, plus un script inline qui ne l'ôte que si le visiteur a choisi « clair ») ; le bouton clair/sombre de la barre du haut la bascule (`src/lib/theme.tsx`, choix gardé dans le navigateur, sans suivre le réglage du système). Le registry ne peut pas porter ce défaut : du CSS ne pose pas une classe sur `<html>`, c'est donc écrit dans le README, à la charge de chaque site.
- Les titres (`h1`–`h6`) prennent la police et la graisse du thème par des règles hors couche dans `styles.css`, qui priment sur les utilitaires `font-semibold` ou `tracking-tight` posés dans les pages. L'approche serrée ne vaut que pour les `h1`, de moitié pour les `h2`, nulle en dessous.
- `site/src/site.css` porte les retouches propres au site, hors registry : les repères de coupe (`CropMarks` dans `src/lib/doc.tsx`), signature réservée aux planches de la vue d'ensemble. L'apparence du gabarit d'administration de Resource View (`AdminLayout` : entrée active du menu, survol, barre du haut) n'est pas ici mais dans `styles.css`, en règles hors couche accrochées aux repères `data-slot` du paquet : elle part dans le registry (`registry:style`), et React Resource View la reprend par `pnpm run docs:sync-brand`. Changer le menu, c'est le faire dans `styles.css`, jamais dans le paquet ni dans `site.css`. Le fond va en deux niveaux : le dégradé de nuit et le verre des cartes sont dans `styles.css` et partent chez tous les produits ; quatre halos ronds d'une galaxie lointaine (violet en haut à droite, rose en bas à droite, sarcelle en bas à gauche, braise orange au centre ; aucun en haut à gauche), sur deux plans que le défilement déplace en parallaxe (`animation-timeline: scroll()`, sans script, rien ne bouge tout seul ; étoiles, planète, étoiles filantes et quadrillage ont été essayés et écartés) sont dans `src/sky/hermez-sky.css`, publiés par l'item `hermez-sky` que seuls prennent les sites qui le demandent (ce site, la doc et le bac à sable de React Resource View), pas les applications de travail. Le registry indexe ces règles par sélecteur : ne pas écrire deux blocs au même sélecteur ou à la même requête `@media`, le second écraserait le premier.
- Chaque page est une ressource Resource View (`definePage` dans `src/lib/doc.tsx`) ; le menu est dans `src/pages/index.ts`. Une page par famille de tokens (`src/pages/tokens`) et par composant (`src/pages/components/index.tsx`) : ajouter un token ou un composant, c'est ajouter sa page.
- La page « Listes et formulaires » (`src/pages/resource-view.tsx`) montre trois cas d'usage, chacun avec sa carte (`components.row` de `layout.cards`) : les produits de l'agence (lus dans `products.ts`), des tickets et des entreprises fictifs. Les états s'enregistrent en français, libellé et valeur confondus. `src/lib/fr.ts` traduit les libellés de Resource View que le site montre, pas tout le paquet ; les titres « Create — X » que le paquet assemble en anglais se déclarent dans la ressource (`recordViews`).
- La page « Vues de base » (`src/pages/resource-view-views.tsx`) montre une mise en page de Resource View par démonstration (tableau, liste, kanban, maître-détail, calendrier, chronologie, journal, graphique), sur les tickets de la page précédente, aux dates relatives au jour de la visite. Une ressource par mise en page : le choix d'une mise en page vit dans l'URL.
- Routage en mode `query` (`?view=…`) : GitHub Pages n'a pas de serveur pour les chemins profonds. Une adresse que le site n'a pas (ressource ou action inconnue) mène à la page introuvable (`src/lib/route.ts`, `src/pages/not-found.tsx`), hors du menu : sans elle, Resource View lève une erreur et l'écran reste vide.
- Kit de chat IA : `src/ui/chat-*.tsx`, présentationnel, aux types de messages TanStack AI (`chat-types.ts`), sans dépendance au paquet ; page de démo `src/pages/components/chat.tsx` (données fictives, tous les états) ; un item `registry.json` par fichier, plus `chat` qui les regroupe.
- Registry shadcn : `registry.json` déclare les items, `scripts/build-registry.ts` les construit. Les tokens (`registry:theme`) et les règles de base (`registry:style`) sont relus dans `styles.css` et `fonts.ts`, jamais recopiés dans `registry.json`. Un composant ajouté à `src/ui` s'ajoute aussi à `registry.json`.
- `brand-sync` (`scripts/brand-sync.mjs`, item `hermez-sync`) : l'outil par lequel les produits reprennent le registry et vérifient leurs copies ; il remplace leurs scripts `sync-brand-assets.mjs`. Un seul fichier, sans dépendance, car il est recopié tel quel dans chaque produit. Les composants reposent sur Base UI, pas Radix (décision du 24/12/2026).
- Communication abstraite : une agence digitale avec plusieurs produits, sans mettre un nom de personne en avant.

## Illustrations d'articles

Base commune aux blogs Hermez (portfolio, Ponos, React Resource View, Leadz) : SVG 16:9 plats, sans texte ni logo ni personnage. Les palettes (7 rôles, clair et sombre, par marque) sont dans `site/src/illustrations/palettes.ts`, seule source ; l'outil `pnpm illustrations template|check|rasterize` (`site/scripts/illustrations.ts`, sharp) vérifie la grammaire et produit AVIF/WebP 480 et 960 px et le JPEG de partage 1200 × 630 ; les autres dépôts l'appellent en commande depuis un clone de brand-assets (pas de paquet). La skill est `skills/illustrations-article/SKILL.md`, les exemples dans `site/src/illustrations/examples/` (une galerie sur la page « Illustrations d'articles »). Changer une palette ou une règle, c'est le faire ici et mettre à jour la page, l'outil et la skill ensemble.

## Génération des visuels

Les visuels des produits refaits (Ponos, Leadz, react-resource-view, react-data-form, Whisper Desk, Opoil) sont dessinés en HTML et photographiés par Chrome sans tête : `cd site && pnpm visuals:build` (`site/scripts/build-visuals.ts`, mascottes et glyphes dans `site/scripts/visuals/`). Ajouter un produit, c'est ajouter une ligne à `products` (`site/src/identity/products.ts`, seule source, que les pages du site relisent aussi) et son SVG. Ponos fait exception : son logo (`ponos.svg`, copie de `docs/mascot/logo.svg` du dépôt `hermez-agency/ponos`) est déjà une tuile, il sert d'icône sans carré blanc ni bordure (`tile` dans `products.ts`). Les autres projets gardent leurs anciennes images, générées à la main avec `google/gemini-2.5-flash-image` via OpenRouter, en attendant leur ticket.

## Arborescence

```
projects/
  <nom-du-projet>/
    icon.png
    icon.svg
    favicon-32.png / favicon-180.png / favicon-512.png
    banner.png
```

Le dossier `projects/hermez/` a ses visuels LinkedIn : `linkedin-logo.png` (300 × 300), `linkedin-banner.png` (1128 × 191, page entreprise) et `linkedin-profile-banner.png` (1584 × 396, profils personnels), tous par `pnpm visuals:build`.

Chaque projet a son propre dossier sous `projects/`, nommé exactement comme le dépôt GitHub correspondant (ex. `trader-ia`, `react-data-form`). Ce dossier contient `icon.png` et `banner.png` ; les six produits refaits ont aussi `icon.svg` (aussi le favicon SVG) et `favicon-32|180|512.png`, produits par `pnpm visuals:build`.

## Conventions

- **DA** : celle du portfolio Hermez, décrite dans le README (fond clair `#fafaf9`, orange `#e8611a`, Space Grotesk). L'ancien système (slate-900, glyphe Lucide, sky `#38bdf8`) ne reste que sur les projets pas encore refaits
- **Icône** : 1024 × 1024, carré à coins arrondis, bordure orange ; **bannière** : 1536 × 672 ; **card** : `card.png`, 1280 × 600 ; **Open Graph** : `og.png`, 1200 × 630
- **Une mascotte ou un logo validé ne se redessine pas** : on le recopie de son dépôt. Orange pour tous les produits, sauf Opoil (son bleu pétrole) et Hermez, exceptions décrites dans le README, ne pas les dupliquer ici

## Pièges connus

- Les produits sont signés Hermez (« A Hermez product »), jamais du nom de l'éditeur ni de l'ancienne agence : ce nom ne s'affiche que dans les mentions légales. `pnpm brand:check` (dans `site/`, lancé par la CI) bloque son retour ailleurs, et celui des anciens logos (section « Logos obsolètes » du README). Le dépôt est dans l'organisation `hermez-agency` : les URL des bannières et du site pointent vers `hermez-agency/brand-assets` et `hermez.dev/brand-assets/`.

- La page « Logo Hermez » pose chaque exemple sur un fond fixe (`Ground`), clair ou sombre, avec la version du logo qui lui revient : jamais le logotype à l'encre sur `bg-card`, sombre par défaut. Ailleurs, `HermezMark` reçoit `dark` de `useDarkMode`.

- Un projet qui a déjà son propre logo (ex. Opoil) **ne doit pas être remplacé** : on garde son logo maison et sa couleur de marque.

- Le robot à goutte de Ponos (logo « Écran ») est obsolète depuis le 18/12/2026 : `pnpm brand:check` refuse ses anciens fichiers, par empreinte. Un logo remplacé s'ajoute à `legacyVisuals` (`site/scripts/check-legacy-brand.ts`).

- « ticket-runner » est l'ancien nom de Ponos : ne plus l'écrire (le dossier est `projects/ponos`).
