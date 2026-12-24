![Hermez](https://raw.githubusercontent.com/hermez-agency/brand-assets/main/projects/hermez/banner.png)

# brand-assets

Identité de Hermez, l'agence digitale qui porte les produits, et icônes et bannières
de ses projets open source.
Un seul système visuel : celui du portfolio Hermez.

## Hermez

- **Nom** : « Hermez » en anglais, « Hermez agency » quand il faut préciser
- **Logo** : un h et son point dans un carré arrondi bordé d'orange (variante 4D « contour »), suivi de « hermez » en Outfit 700. Fichiers SVG (texte vectorisé), PNG, favicon et image de partage dans `site/public/hermez/`, publiés sur <https://hermez.dev/brand-assets/hermez/> (ex. `hermez-logo.svg`, `hermez-symbol.svg`) ; règles d'usage sur la page « Logo Hermez » du site. Couleurs : orange `#e8611a` (`#f2803f` sur fond sombre), encre `#18181b`, fond sombre `#141414`
- **Visuels** : `projects/hermez/icon.png` (1024 × 1024) et `banner.png` (1536 × 672) reprennent le logo du portfolio, orange sur fond clair `#fafaf9`, sous-titre en gris `#57534e`
- **LinkedIn** : `projects/hermez/linkedin-logo.png` (300 × 300, le symbole) et `linkedin-banner.png` (1128 × 191, le logo à droite, hors de la photo de la page) pour la page entreprise, et `linkedin-profile-banner.png` (1584 × 396, même gabarit) pour les profils personnels, générés par `pnpm visuals:build`
- **Illustrations d'articles** : grammaire, palettes par marque, outil de rasterisation et galerie sur la page « Illustrations d'articles » du site ; skill pour Claude dans `skills/illustrations-article/SKILL.md`
- **Fond du logo** : la version claire (`hermez-logo.svg`, `hermez-symbol.svg`) sur fond clair, la version `-dark` sur fond sombre. Un site qui a les deux thèmes change de version avec le thème (`<HermezMark dark />`)
- **Signature** : en pied de page de chaque produit, en texte et en anglais :

  ```
  A Hermez product
  ```

  Le nom de l'éditeur (nom, raison sociale, SIRET) reste dans les mentions légales,
  qui sont obligatoires ; il n'apparaît pas ailleurs dans l'interface.

### Logos obsolètes

Le « C » de l'ancienne agence et le H à trois plumes d'aile sur fond bleu nuit
(ancien `projects/hermez/icon.png`, supprimé) ne sont plus le logo actuel : ne plus les reprendre.
Le robot à goutte de Ponos (logo « Écran », un écran sombre à deux yeux sous une flamme, et sa
mascotte à plat) est remplacé depuis le 18/12/2026 par l'appareil à écran LCD.
Le nom de l'éditeur ne s'écrit que dans les mentions légales.

La CI y veille (`.github/workflows/brand-guard.yml`) : `cd site && pnpm brand:check` échoue
si le nom de l'éditeur apparaît hors des mentions légales (chemin, texte, SVG, métadonnées
d'image) ou si un fichier a l'empreinte d'un ancien visuel. Les motifs, les empreintes et
les chemins permis sont dans `site/scripts/check-legacy-brand.ts`.

## Charte

La DA est celle du portfolio de l'agence (<https://hermez.dev>), reprise de `site/src/styles.css`, seule source des tokens :

- **Logo Hermez** : le h et son point en carré arrondi bordé d'orange (variante 4D « contour »), « hermez » en Outfit 700
- **Thème « Orbite »** : des neutres froids bleutés, sombre par défaut (sauf opoil.app, en clair par défaut depuis le 23/12/2026, voir « Sombre par défaut »). En sombre : fond `#05070d` (nuit) en léger dégradé, cartes `#0b1020` translucides, surfaces en retrait `#141b30`, bordures `#c8d7ff1f` (blanc bleuté à 12 %), contour des champs `#252e4b`. En clair, un second jeu de tokens, que le bouton clair/sombre du site active : fond `#f5f7fb`, cartes `#ffffff`, surfaces en retrait `#eceff6`, bordures `#dde2ee`. Barres de défilement fines, de la couleur des bordures, sur une piste transparente, dans les deux thèmes
- **Orange Hermez** : `#e8611a` (logo et glyphes), `#f2803f` sur fond sombre (logo et actions), `#c2410c` sous un texte blanc en clair, `#ea6a1f` (anneau de focus en clair)
- **Textes** : `#0b1020` et `#4a5370` (secondaire) en clair, `#e8ecf8` et `#8b93b0` en sombre ; encre du logo `#18181b`. Un texte a au moins 4,5 de contraste sur son fond
- **Polices** : Space Grotesk pour les titres (600 sur le site, 700, sa graisse maximale, pour les noms des visuels ; Fontsource), Outfit 700 pour le logotype Hermez seul. Bricolage Grotesque, l'ancienne police des titres, est abandonnée : c'est la police par défaut des sites générés. Le texte courant prend la police du système sur le site ; les visuels, eux, composent le sous-titre en Space Grotesk 500 pour que le rendu ne dépende pas de la machine
- **Arrondis** : base `0.375rem` (6 px), que tous les contrôles prennent tel quel (boutons de toutes tailles, champs, sélecteurs, groupes, onglets) ; carré d'icône à 22,5 % de rayon
- **Fonds des visuels** : plats, `#fafaf9`, encre `#1c1917`, sous-titre `#57534e` — sans halo ni lueur de couleur, ni dégradé franc ni texture
- **Identité produit** : chaque produit garde sa mascotte ou son logo et ne les change pas : l'appareil de Ponos (une coque orange, un écran LCD au visage en pixels, un voyant), le ninja Leadzy, le logo maison d'Opoil. Les autres ont un glyphe en gros trait arrondi, dans l'esprit du symbole Hermez
- **Icône** : 1024 × 1024, carré à coins arrondis, fond blanc, bordure orange de 44 px, mascotte ou glyphe centré. Ponos fait exception : son logo est déjà une tuile orange, il sert d'icône tel quel, et passe de lui-même à son dessin simple à 32 px et moins
- **Bannière** : 1536 × 672 — mascotte à gauche, nom du produit en Space Grotesk 700 (réduit jusqu'à tenir entier dans sa colonne, jamais coupé), sous-titre **en anglais**, signature « A Hermez product »
- **Card** : `card.png`, 1280 × 600 (32:15, le cadre des cards du portfolio), même mise en page avec des marges plus larges pour qu'un recadrage ne morde pas le texte
- **Image Open Graph** : `og.png`, 1200 × 630 (1,91:1, le ratio des aperçus de liens LinkedIn, X et Slack, qui ne la recadrent donc pas), même mise en page ; marges de 110 px, nom réduit jusqu'à tenir entier et signature « A Hermez product » dans la zone sûre centrale
- **Taille minimale du nom** : `pnpm visuals:build` relève la taille finale du nom dans Chrome et échoue, en nommant le produit et le format, si elle passe sous 60 px (bannière), 54 px (card) ou 56 px (Open Graph) — soit environ 9 % de la hauteur du cadre. Les noms actuels restent au-dessus (le plus long, `react-resource-view`, tombe à 86, 70 et 62 px). Les seuils sont dans `minNameSize`, `site/scripts/build-visuals.ts`
- **Génération** : `cd site && pnpm visuals:build` (Chrome sans tête), qui lit `site/scripts/build-visuals.ts`. Le nom est du vrai texte, pas une image générée : plus de nom faux ou tronqué

## Projets

Refaits dans cette DA (aperçu : [`previews/products.png`](previews/products.png)) :

| Dossier | Produit | Site | Mascotte / logo | Couleur |
| --- | --- | --- | --- | --- |
| `ponos` | Ponos — « Write the ticket. It comes back done. » (« Écrivez le ticket, il revient fait. ») | <https://the-ponos.app> | appareil à écran LCD (dépôt `hermez-agency/ponos` : `docs/mascot/logo.svg`) | orange |
| `leadz-ninja` | Leadz | <https://leadz.ninja> | ninja Leadzy | orange |
| `react-resource-view` | react-resource-view | <https://hermez.dev/react-resource-view> | glyphe | orange |
| `react-data-form` | react-data-form | <https://hermez.dev/react-data-form> | glyphe | orange |
| `whisper-desk` | Whisper Desk | <https://hermez.dev/whisper-desk> | glyphe micro | orange |
| `opoil` | Opoil | <https://opoil.app> | logo maison (dépôt privé `hermez-agency/opoil` : `pwa/public/logo/opoil-mark.svg`) | bleu pétrole `#38869c` |

Déjà dans la DA du portfolio, par un autre ticket : `hermez` et `hermez.dev` (logo Hermez, orange sur fond clair).

Le logo de Ponos, la mascotte Leadzy et le logo d'Opoil sont recopiés de leurs dépôts dans `site/scripts/visuals/`, jamais redessinés. `ticket-runner` est le nom d'avant Ponos : le dossier a disparu.

Pas encore repris dans la DA Hermez (ancien système : fond slate-900, glyphe Lucide sky `#38bdf8`), à refaire par un ticket à part :

- `trader-ia`, `gnome-claude-usage`, `adam` (anciennement `mobile-factory`), `des-3d`
- `jsonld-api-client`, `jsonld-repository`, `jsonld-item`, `resource-registry`, `react-jwt-session`, `react-mini-i18n`, `ssr-safe-storage`

## Utilisation

En tête du README d'un projet :

```markdown
![nom-du-projet](https://raw.githubusercontent.com/hermez-agency/brand-assets/main/projects/nom-du-projet/banner.png)
```

L'icône sert de `favicon`, d'icône d'application et d'icône de page Notion. Les produits refaits ont aussi `icon.svg` (favicon SVG) et `favicon-32.png`, `favicon-180.png`, `favicon-512.png` (générés par `pnpm visuals:build`).

## Site du design system

Tokens, composants shadcn et implémentation [Resource View](https://github.com/hermez-agency/react-resource-view), une page chacun, plus une vue d'ensemble : <https://hermez.dev/brand-assets/>.

```bash
cd site && pnpm install && pnpm dev
```

Un lien partagé montre `site/public/og.png` (1200 × 630, dessinée par `pnpm visuals:build`). C'est le même aperçu
pour toutes les pages : elles passent par `?view=`, et GitHub Pages sert à un robot le même HTML quelle que soit
la query string. Un aperçu par page demanderait un fichier HTML par page.

## Registry shadcn

Brand Assets est la source unique du design system de Hermez : les produits
installent tokens, polices, logo et composants depuis ce registry au lieu de les
redéfinir. Il est publié avec le site sur GitHub Pages :
<https://hermez.dev/brand-assets/r/registry.json>. La page
« Registry » du site liste chaque item, sa commande d'installation et les tokens.

### L'ajouter dans un projet

Prérequis : un projet shadcn sur Tailwind CSS v4, avec la base `base` et le preset
`luma` (`npx shadcn@latest init`).

**Les composants reposent sur [Base UI](https://base-ui.com) (`@base-ui/react`), pas
sur Radix** : tous les produits Hermez l'utilisent (décision du 24/12/2026).

1. Installer le style, qui tire le thème, les polices et l'utilitaire `cn` :

   ```bash
   npx shadcn@latest add https://hermez.dev/brand-assets/r/hermez.json
   ```

2. Installer les composants voulus :

   ```bash
   npx shadcn@latest add https://hermez.dev/brand-assets/r/button.json
   ```

Pour installer par nom, déclarer le registry une fois dans `components.json` :

```json
{
  "registries": {
    "@hermez": "https://hermez.dev/brand-assets/r/{name}.json"
  }
}
```

```bash
npx shadcn@latest add @hermez/hermez @hermez/button @hermez/dialog @hermez/hermez-logo
```

### Garder un produit synchronisé

`brand-sync` installe et met à jour les items choisis par un projet, note la révision
de Brand Assets reprise et signale les copies qui ont dérivé. C'est un fichier Node
(20 ou plus) sans dépendance, pour npm comme pour pnpm, distribué par le registry.

#### Installer

1. Récupérer l'outil, à la racine du projet (là où est `components.json`) :

   ```bash
   npx shadcn@latest add https://hermez.dev/brand-assets/r/hermez-sync.json
   # ou : pnpm dlx shadcn@latest add https://hermez.dev/brand-assets/r/hermez-sync.json
   ```

2. Écrire `brand-assets.json` à côté :

   ```json
   { "items": ["hermez", "button", "dialog", "hermez-sync"] }
   ```

   Garder `hermez-sync` dans la liste : l'outil se met à jour avec le reste.

3. Synchroniser, puis versionner `brand-assets.json`, `brand-assets.lock.json` et
   les fichiers écrits :

   ```bash
   node scripts/brand-sync.mjs sync
   ```

4. Importer le style, une fois, après Tailwind dans la feuille de `components.json`
   (`@import "./hermez.css";`), et installer les paquets que `sync` dit manquants.

Les fichiers vont là où `components.json` et les alias de `tsconfig.json` les
placent. Le style (tokens, polices, règles de base) est écrit à part, dans
`hermez.css` à côté de la feuille du projet : ce qui est propre au produit reste
dans sa feuille.

#### Mettre à jour

```bash
node scripts/brand-sync.mjs sync
git diff
```

`sync` s'arrête si un fichier repris a été modifié depuis la dernière fois, et le
nomme : déclarer l'écart, ou relancer avec `--force` pour revenir à Brand Assets. À
la première synchronisation, un fichier qui existe déjà est remplacé, et `sync` le
liste.

#### Vérifier en CI

```bash
node scripts/brand-sync.mjs check
```

`check` compare les fichiers locaux à la révision du verrou et échoue en nommant
ceux qui ont dérivé, ou les items ajoutés à la liste sans être synchronisés. Une
nouvelle version de Brand Assets est **annoncée** (une notice sur GitHub Actions)
mais ne fait pas échouer : un registry injoignable non plus. La commande n'a besoin
ni des dépendances du projet ni d'un jeton :

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: 22
- run: node scripts/brand-sync.mjs check
```

#### Déclarer un écart

Un produit qui s'écarte à dessein le dit dans `brand-assets.json`, avec la raison
(obligatoire). `sync` préserve ces écarts, `check` les rappelle sans échouer. Opoil,
par exemple :

```json
{
  "items": ["hermez", "button", "hermez-sync"],
  "overrides": [
    { "tokens": ["--primary", "--ring"], "reason": "Opoil garde son bleu pétrole" },
    { "file": "src/ui/button.tsx", "reason": "Variante propre au produit" },
    { "reason": "En clair par défaut (décision du 23/12/2026)" }
  ]
}
```

- `tokens` : ces variables gardent la valeur du projet, dans toutes les feuilles
  reprises (ou la seule `file`, si elle est donnée). La changer dans `hermez.css` :
  `sync` la conserve ;
- `file` : le fichier entier est au projet, `sync` ne le remplace plus ;
- `reason` seule : un écart que l'outil ne voit pas, noté pour mémoire.

#### Réglages facultatifs

Pour une bibliothèque ou un site de documentation, qui ne rangent pas tout au même
endroit (React Data Form, React Resource View) :

| Clé | Rôle |
| --- | --- |
| `style` | Où écrire le style, un chemin ou un tableau pour plusieurs sites : `["docs/src/hermez.css", "website/src/styles/hermez.css"]` |
| `paths` | Recopier un fichier ou un dossier ailleurs : `{ "public/hermez": "docs/public/hermez" }`, ou un tableau pour plusieurs destinations. La clé est le chemin où le registry l'aurait mis ; le style se règle par `style` |
| `tokens` | Feuilles du projet dont les variables déjà déclarées dans `:root` et `.dark` prennent les valeurs de Brand Assets, sans en ajouter : `["src/styles.css"]`. Demande l'item `hermez` |
| `visuals` | Favicons et cartes de `projects/` à la même révision : `{ "project": "react-data-form", "files": ["icon.svg", "favicon-32.png"], "to": "docs/public" }` |
| `format` | Commande de formatage lancée sur le code écrit, ex. `"prettier --write"`, avant de prendre les empreintes |

Un formateur lancé sur tout le projet doit donner le même résultat que `format`,
sinon `check` voit une dérive. `BRAND_ASSETS_REGISTRY` remplace l'adresse du
registry, pour essayer une version construite en local.

### Sombre par défaut

Les sites Hermez qui utilisent Brand Assets sont **sombres par défaut**, sans
dépendre de `prefers-color-scheme`. Le registry ne peut pas le porter (du CSS ne
pose pas une classe sur `<html>`) : chaque site pose `.dark` sur `<html>` dès le
premier rendu, dans le HTML (`<html class="dark">`) ou par un script inline dans
`<head>`, pour qu'aucun flash clair ne passe :

```html
<script>
  try {
    if (localStorage.getItem("hermez-theme") !== "light") document.documentElement.classList.add("dark")
  } catch (e) {
    document.documentElement.classList.add("dark")
  }
</script>
```

Les couleurs sont celles du bloc `.dark` du thème `hermez`, à ne pas réinventer.
Un site qui veut rester en clair ne pose simplement pas la classe : rien dans le
registry ne l'en empêche.

Exception : opoil.app est **en clair par défaut** (décision du 23/12/2026), le
sombre y reste un choix du visiteur. Un alignement sur la règle ne doit pas le
remettre en sombre, comme son bleu pétrole ne doit pas devenir orange.

### Items

| Item | Type | Contenu |
| --- | --- | --- |
| `hermez` | `registry:style` | Le thème, Space Grotesk et Outfit (Fontsource), les règles de base (corps, titres, barres de défilement), les variantes `data-horizontal:` et `data-vertical:` des composants, l'apparence du gabarit d'administration et, en sombre, le fond de nuit et le verre des cartes |
| `hermez-sync` | `registry:file` | L'outil `brand-sync` (`scripts/brand-sync.mjs`), voir « Garder un produit synchronisé » |
| `hermez-theme` | `registry:theme` | Les tokens : couleurs, palette de données, couleurs du logo, typographie, rayons, ombres, mouvement |
| `hermez-sky` | `registry:file` | Le ciel « Orbite », à la demande : quatre halos ronds discrets (violet, rose, sarcelle, braise orange) sur le fond de nuit, en sombre, que le défilement déplace en parallaxe sur deux plans, sans script. Une feuille (`src/styles/hermez-sky.css`) à importer après le style ; pour une vitrine ou une doc, pas pour une application de travail |
| `hermez-logo` | `registry:component` | `HermezMark` (le symbole en React) et les SVG du logo dans `public/hermez/` |
| `cn` | `registry:ui` | L'utilitaire de classes des composants |
| `chat`, `chat-message`, `chat-parts`… | `registry:ui` | Le kit de chat IA (messages et parts au format TanStack AI, saisie, sélecteur de modèle, historique, progression), thèmes clair et sombre ; `chat` les installe tous |
| `button`, `card`, `dialog`… | `registry:ui` | Les composants shadcn de [Resource View](https://github.com/hermez-agency/react-resource-view), un item chacun |

### Le maintenir

`site/registry.json` déclare les items ; `pnpm registry:build` (lancé par
`pnpm build`) écrit un fichier par item dans `site/public/r/`. Le script relit les
tokens et les règles de base dans `site/src/styles.css` et les polices dans
`site/src/fonts.ts` : un token se change là, jamais dans le registry. Un nouveau
composant de `site/src/ui` s'ajoute à `registry.json` avec ses dépendances.
`REGISTRY_URL=http://localhost:5199/r/ pnpm registry:build` construit un registry
qui pointe vers un serveur local, pour l'essayer avant de le publier.

La construction écrit aussi `r/revision.json`, le commit publié, que `brand-sync`
note dans les produits. L'outil est `site/scripts/brand-sync.mjs`, testé par
`pnpm sync:test`.
