/*
 * Écrit `public/hermez/tokens.json`, les tokens de la charte au format W3C
 * Design Tokens (couleur, police, rayon), pour les apps mobiles, outils et
 * scripts qui ne peuvent pas lire du CSS.
 *
 * Aucune valeur n'est saisie ici : tout est relu dans `src/styles.css`, seule
 * source. Le thème clair (les blocs `:root`) donne `color`, `font` et `radius` ;
 * le thème sombre (le bloc `.dark`) donne `color-dark`, les seules couleurs qu'il
 * remplace.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"

const root = new URL("../", import.meta.url)
const css = readFileSync(new URL("src/styles.css", root), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")

/** Les variables déclarées dans les blocs `:root`, dans l'ordre. */
const vars: Record<string, string> = {}
for (const block of css.matchAll(/(?:^|\n):root\s*\{([^}]*)\}/g)) {
  for (const [, name, value] of block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[name] = value.trim()
}

/** Les couleurs du bloc `.dark`, dans l'ordre. */
const dark: Record<string, string> = {}
for (const block of css.matchAll(/(?:^|\n)\.dark\s*\{([^}]*)\}/g)) {
  for (const [, name, value] of block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) dark[name] = value.trim()
}

/** Les rayons dérivés, relus dans `@theme inline` : `--radius-md: calc(var(--radius) * 0.8)`. */
const derived: Record<string, number> = {}
for (const [, name, factor] of css.matchAll(/--radius-([\w]+)\s*:\s*calc\(var\(--radius\)\s*\*\s*([\d.]+)\)/g)) {
  derived[name] = Number(factor)
}

type Token = { $type: string; $value: unknown }
type Group = { [key: string]: Group | Token }

const tokens: { color: Group; "color-dark": Group; font: Group; radius: Group } = {
  color: {},
  "color-dark": {},
  font: { family: {} },
  radius: {},
}
const isColor = (value: string) => /^#[0-9a-f]{3,8}$/i.test(value)

const rem = (value: string) => {
  const match = value.match(/^([\d.]+)rem$/)
  if (!match) throw new Error(`Rayon illisible : ${value}`)
  return Number(match[1])
}
const round = (n: number) => `${Math.round(n * 10000) / 10000}rem`

/** `'Schibsted Grotesk Variable', ui-sans-serif, …` → liste de familles. */
const families = (value: string) => value.split(",").map((f) => f.trim().replace(/^'(.*)'$/, "$1"))

for (const [name, value] of Object.entries(vars)) {
  const key = name.slice(2)
  if (isColor(value)) {
    tokens.color[key] = { $type: "color", $value: value.toLowerCase() }
  } else if (key.startsWith("typeface-")) {
    ;(tokens.font.family as Group)[key.slice("typeface-".length)] = {
      $type: "fontFamily",
      $value: families(value),
    }
  } else if (key === "heading-weight") {
    tokens.font["heading-weight"] = { $type: "fontWeight", $value: Number(value) }
  } else if (key === "radius") {
    const base = rem(value)
    tokens.radius.base = { $type: "dimension", $value: round(base) }
    for (const [size, factor] of Object.entries(derived)) {
      tokens.radius[size] = { $type: "dimension", $value: round(base * factor) }
    }
  }
}

for (const [name, value] of Object.entries(dark)) {
  if (isColor(value)) tokens["color-dark"][name.slice(2)] = { $type: "color", $value: value.toLowerCase() }
}

if (!Object.keys(tokens.color).length || !Object.keys(tokens["color-dark"]).length || !tokens.radius.base) throw new Error("Aucun token relu dans styles.css")

const out = {
  $description: "Tokens de la charte Hermez, générés depuis site/src/styles.css : thème clair, et thème sombre dans color-dark. Ne pas modifier à la main.",
  ...tokens,
}
mkdirSync(new URL("public/hermez/", root), { recursive: true })
writeFileSync(new URL("public/hermez/tokens.json", root), JSON.stringify(out, null, 2) + "\n")
console.log("public/hermez/tokens.json écrit")
