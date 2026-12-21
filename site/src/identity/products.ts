/*
 * Les produits refaits dans la DA Hermez. Seule source : les visuels
 * (`scripts/build-visuals.ts`) et les pages du site la relisent. Ajouter un
 * produit, c'est ajouter une ligne ici et son SVG dans `scripts/visuals/`.
 */

export interface Product {
  /** Nom du dossier : celui du dépôt GitHub. */
  slug: string
  name: string
  /** Sous-titre en anglais. */
  tagline: string
  /** Fichier de `scripts/visuals/` et ses proportions (largeur / hauteur). */
  mark: { file: string; ratio: number }
  /** Glyphe en trait du symbole Hermez, plus petit qu'une mascotte à l'œil. */
  glyph?: true
  /** Le logo est déjà une tuile : il sert d'icône tel quel, sans carré blanc ni bordure. */
  tile?: true
  /** Orange Hermez, sauf un logo maison qui garde sa couleur de marque. */
  color: string
}

export const orange = "#e8611a"

export const products: Product[] = [
  { slug: "ponos", name: "Ponos", tagline: "Write the ticket. It comes back done.", mark: { file: "ponos.svg", ratio: 1 }, tile: true, color: orange },
  { slug: "leadz-ninja", name: "Leadz", tagline: "Find the leads the others don't see.", mark: { file: "leadzy.svg", ratio: 240 / 270 }, color: orange },
  { slug: "react-resource-view", name: "react-resource-view", tagline: "The back office of your REST API, generated from a declaration", mark: { file: "react-resource-view.svg", ratio: 1 }, glyph: true, color: orange },
  { slug: "react-data-form", name: "react-data-form", tagline: "Data-driven React forms", mark: { file: "react-data-form.svg", ratio: 1 }, glyph: true, color: orange },
  { slug: "whisper-desk", name: "Whisper Desk", tagline: "Offline voice dictation for Linux, WSL and macOS", mark: { file: "whisper-desk.svg", ratio: 1 }, glyph: true, color: orange },
  { slug: "opoil", name: "Opoil", tagline: "Find and book animal care professionals", mark: { file: "opoil.svg", ratio: 341.7 / 328.6 }, color: "#38869c" },
]

/** Les projets pas encore refaits : ancien système, fond slate-900 et glyphe sky. */
export const legacyColor = "#38bdf8"

export const legacyProjects = [
  "trader-ia",
  "gnome-claude-usage",
  "adam",
  "des-3d",
  "jsonld-api-client",
  "jsonld-repository",
  "jsonld-item",
  "resource-registry",
  "react-jwt-session",
  "react-mini-i18n",
  "ssr-safe-storage",
]
