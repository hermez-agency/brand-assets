/*
 * Dessine les visuels des produits dans `../projects/<produit>/` : `icon.png`
 * (1024 × 1024) et son `icon.svg` (aussi le favicon SVG), les favicons
 * `favicon-32.png`, `favicon-180.png` et `favicon-512.png`, `banner.png`
 * (1536 × 672) et `card.png` (1280 × 600, le 32:15 des cards du portfolio),
 * `og.png` (1200 × 630, l'image Open Graph des aperçus de liens),
 * plus la planche `../previews/products.png`. Pour Hermez, les visuels de la
 * page LinkedIn dans `../projects/hermez/` : `linkedin-logo.png` (300 × 300) et
 * `linkedin-banner.png` (1128 × 191), plus `linkedin-profile-banner.png`
 * (1584 × 396) pour les profils personnels, même gabarit agrandi. Pour ce
 * site, son image Open Graph, `public/og.png` (1200 × 630).
 *
 * Chaque visuel est une page HTML (polices Fontsource du site, mascotte ou
 * glyphe de `scripts/visuals/`) que Chrome sans tête photographie : le nom du
 * produit est donc du vrai texte, juste et entier, et la page le réduit
 * jusqu'à ce qu'il tienne dans sa colonne. Les mascottes sont celles des
 * produits, recopiées telles quelles et jamais redessinées :
 * - `ponos.svg` : `docs/mascot/logo.svg` de hermez-agency/ponos, l'appareil à écran LCD ;
 * - `leadzy.svg` : `<Leadzy state="repos">` de leadz-ninja, rendu en SVG ;
 * - `opoil.svg` : `pwa/public/logo/opoil-mark.svg` d'opoil, logo maison.
 * Les trois autres glyphes reprennent le trait du symbole Hermez.
 *
 * Le logo de Ponos est déjà une tuile orange (`tile` dans `products.ts`) : il
 * est son icône à lui seul, sans carré blanc ni bordure. Son SVG porte aussi
 * le dessin simple, affiché à 32 px et moins (`favicon-32.png`).
 *
 * `CHROME` remplace le binaire (`google-chrome` par défaut).
 */
import { execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { products, type Product } from "../src/identity/products.ts"

const root = new URL("../", import.meta.url)
const repo = new URL("../../", import.meta.url)
const path = (url: URL) => fileURLToPath(url)
const chrome = process.env.CHROME ?? "google-chrome"

const font = (file: string) =>
  pathToFileURL(path(new URL(`node_modules/${file}`, root))).href
const heading = font("@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2")
const symbol = pathToFileURL(path(new URL("public/hermez/hermez-symbol.svg", root))).href
const logo = pathToFileURL(path(new URL("public/hermez/hermez-logo.svg", root))).href
const markUrl = (file: string) => pathToFileURL(path(new URL(`scripts/visuals/${file}`, root))).href

const css = `
  @font-face { font-family: "Space Grotesk"; src: url("${heading}"); font-weight: 300 700; }
  * { box-sizing: border-box; margin: 0; }
  html, body { background: transparent; }
  body { font-family: "Space Grotesk", system-ui, sans-serif; color: #1c1917; }
`

/** Taille de la mascotte ou du glyphe dans la tuile 1024 × 1024. */
function iconBox(p: Product): { w: number; h: number } {
  if (p.mark.ratio < 1) return { h: 760, w: 760 * p.mark.ratio }
  const w = p.mark.file === "opoil.svg" ? 560 : 520
  return { w, h: w / p.mark.ratio }
}

/** Côté de la grille du logo de Ponos et marge autour de sa coque : l'icône la cadre au ras, comme les autres tuiles. */
const tileGrid = { size: 120, margin: 4 }

/** Même tuile que `icon.png`, en vectoriel : la mascotte est incrustée telle quelle. */
function iconSvg(p: Product): string {
  const mark = readFileSync(path(new URL(`scripts/visuals/${p.mark.file}`, root)), "utf8").trim()
  if (p.tile) {
    const { size, margin } = tileGrid
    const side = size - 2 * margin
    return `${mark.replace(`viewBox="0 0 ${size} ${size}"`, `viewBox="${margin} ${margin} ${side} ${side}" width="1024" height="1024"`)}\n`
  }
  const { w, h } = iconBox(p)
  const place = `x="${(1024 - w) / 2}" y="${(1024 - h) / 2}" width="${w}" height="${h}"`
  const nested = mark.replace(/^<svg\b[^>]*>/, (root) => `<svg ${place}${root.slice(4).replace(/ (width|height)="[^"]*"/g, "")}`)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><rect x="22" y="22" width="980" height="980" rx="208" fill="#fff" stroke="${p.color}" stroke-width="44"/>${nested}</svg>\n`
}

/** Un favicon : le SVG de l'icône à la taille du PNG. */
function favicon(svgUrl: string, size: number): string {
  return `<style>* { margin: 0 } html, body { background: transparent } img { display: block; width: ${size}px; height: ${size}px }</style><img src="${svgUrl}" alt="">`
}

/** Bannière, card et image Open Graph : même mise en page, trois cadres. */
function banner(p: Product, width: number, height: number, pad: number, markHeight: number): string {
  const markWidth = Math.min(markHeight * p.mark.ratio, markHeight) * (p.glyph ? 0.8 : 1)
  return `<style>${css}
    .frame { width: ${width}px; height: ${height}px; padding: ${pad}px; display: flex; align-items: center; gap: ${Math.round(pad * 0.75)}px; overflow: hidden;
      background: #fafaf9; }
    .mark { flex: none; width: ${markHeight}px; display: grid; place-items: center; }
    .mark img { display: block; width: ${markWidth}px; height: auto; }
    .text { flex: 1; min-width: 0; }
    .name { display: inline-block; white-space: nowrap; font-weight: 700; font-size: ${Math.round(height * 0.2)}px; line-height: 1.05; letter-spacing: -0.02em; }
    .tagline { margin-top: ${Math.round(height * 0.03)}px; font-size: ${Math.round(height * 0.058)}px; font-weight: 500; line-height: 1.25; color: #57534e; }
    .sign { margin-top: ${Math.round(height * 0.07)}px; display: flex; align-items: center; gap: 12px; font-size: ${Math.round(height * 0.04)}px; font-weight: 600; color: #78716c; }
    .sign img { width: ${Math.round(height * 0.06)}px; height: ${Math.round(height * 0.06)}px; }
  </style>
  <div class="frame">
    <div class="mark"><img src="${markUrl(p.mark.file)}" alt=""></div>
    <div class="text">
      <div class="name" id="name">${p.name}</div>
      <p class="tagline">${p.tagline}</p>
      <p class="sign"><img src="${symbol}" alt="">A Hermez product</p>
    </div>
  </div>
  <script>
    document.fonts.ready.then(() => {
      const name = document.getElementById("name"), column = name.parentElement
      let size = parseFloat(getComputedStyle(name).fontSize)
      while (name.getBoundingClientRect().width > column.clientWidth && size > 40) name.style.fontSize = (size -= 2) + "px"
      name.dataset.size = parseFloat(getComputedStyle(name).fontSize)
      document.title = "ready"
    })
  </script>`
}

/** Logo de la page LinkedIn : le symbole Hermez sur le fond clair. */
function linkedinLogo(): string {
  return `<style>${css}
    .frame { width: 300px; height: 300px; display: grid; place-items: center; background: #fafaf9; }
    .frame img { width: 220px; height: 220px; }
  </style><div class="frame"><img src="${symbol}" alt=""></div>`
}

/** Gabarit des bannières LinkedIn : le logo à droite, sur un fond clair plat. */
interface LinkedinFormat { width: number; height: number; pad: number; logo: number; gap: number; tagline: number }

function linkedinTemplate(f: LinkedinFormat): string {
  return `<style>${css}
    .frame { width: ${f.width}px; height: ${f.height}px; padding: 0 ${f.pad}px; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: ${f.gap}px;
      background: #fafaf9; }
    .frame img { display: block; height: ${f.logo}px; }
    .tagline { font-size: ${f.tagline}px; font-weight: 500; color: #57534e; }
  </style><div class="frame"><img src="${logo}" alt=""><p class="tagline">Digital agency</p></div>`
}

/** Bannière de la page LinkedIn (1128 × 191) : la photo de la page recouvre le coin bas gauche. */
const linkedinBannerFormat: LinkedinFormat = { width: 1128, height: 191, pad: 72, logo: 64, gap: 10, tagline: 22 }
const linkedinBanner = () => linkedinTemplate(linkedinBannerFormat)

/** Bannière d'un profil personnel LinkedIn (1584 × 396, 4:1) : même gabarit agrandi, la photo de profil recouvre le coin bas gauche. */
const linkedinProfileBannerFormat: LinkedinFormat = { width: 1584, height: 396, pad: 110, logo: 92, gap: 14, tagline: 31 }
const linkedinProfileBanner = () => linkedinTemplate(linkedinProfileBannerFormat)

/** L'image Open Graph de ce site : le gabarit des produits, avec le symbole Hermez. */
function siteOg(): string {
  return `<style>${css}
    .frame { width: 1200px; height: 630px; padding: 110px; display: flex; align-items: center; gap: 72px; background: #fafaf9; }
    .mark { flex: none; width: 240px; height: 240px; }
    .name { white-space: nowrap; font-weight: 700; font-size: 100px; line-height: 1.05; letter-spacing: -0.02em; }
    .tagline { margin-top: 19px; font-size: 37px; font-weight: 500; line-height: 1.25; color: #57534e; }
    .sign { margin-top: 44px; font-size: 25px; font-weight: 600; color: #78716c; }
  </style>
  <div class="frame">
    <img class="mark" src="${symbol}" alt="">
    <div>
      <div class="name">Brand Assets</div>
      <p class="tagline">The Hermez design system: tokens, components and logos.</p>
      <p class="sign">A Hermez product</p>
    </div>
  </div>`
}

function sheet(): string {
  const cells = products.map((p) => {
    const dir = pathToFileURL(path(new URL(`projects/${p.slug}/`, repo))).href
    return `<figure><img class="b" src="${dir}banner.png"><img class="c" src="${dir}card.png"><img class="i" src="${dir}icon.png"><figcaption>${p.slug}</figcaption></figure>`
  }).join("")
  return `<style>${css}
    body { width: 2400px; padding: 56px; background: #fafaf9; }
    h1 { font-size: 44px; font-weight: 700; margin-bottom: 40px; }
    figure { display: grid; grid-template-columns: 1136px 592px 180px; gap: 32px; align-items: center; margin-bottom: 36px; position: relative; }
    figcaption { position: absolute; top: -26px; left: 0; font-size: 20px; color: #78716c; }
    img.b { width: 1136px; border-radius: 12px; box-shadow: 0 0 0 1px #e7e5e4; }
    img.c { width: 592px; border-radius: 12px; box-shadow: 0 0 0 1px #e7e5e4; }
    img.i { width: 180px; }
  </style><h1>Produits Hermez — bannière, card, icône</h1>${cells}`
}

function shoot(html: string, out: string, width: number, height: number, work: string): void {
  const file = join(work, "page.html")
  writeFileSync(file, `<!doctype html><meta charset="utf-8">${html}`)
  execFileSync(chrome, [
    "--headless", "--disable-gpu", "--hide-scrollbars", "--no-sandbox",
    "--allow-file-access-from-files", "--default-background-color=00000000",
    "--virtual-time-budget=4000", `--window-size=${width},${height}`,
    `--screenshot=${out}`, pathToFileURL(file).href,
  ], { stdio: "ignore" })
}

/** Taille de police minimale du nom (px) par format : en dessous, le nom devient illisible et le build échoue. */
const minNameSize = { banner: 60, card: 54, og: 56 } as const

/** Taille finale du nom après réduction, relevée dans Chrome sans tête (DOM sérialisé). */
function nameSize(html: string, work: string): number {
  const file = join(work, "measure.html")
  writeFileSync(file, `<!doctype html><meta charset="utf-8">${html}`)
  const dom = execFileSync(chrome, [
    "--headless", "--disable-gpu", "--no-sandbox", "--allow-file-access-from-files",
    "--virtual-time-budget=4000", "--window-size=1536,672", "--dump-dom", pathToFileURL(file).href,
  ], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
  const size = Number(/id="name"[^>]*data-size="([\d.]+)"/.exec(dom)?.[1] ?? /data-size="([\d.]+)"[^>]*id="name"/.exec(dom)?.[1])
  if (!Number.isFinite(size)) throw new Error("taille du nom introuvable dans la page")
  return size
}

/** Fait échouer le build si le nom d'un visuel passe sous le seuil de son format. */
function checkName(p: Product, format: keyof typeof minNameSize, html: string, work: string): void {
  const size = nameSize(html, work)
  if (size < minNameSize[format]) {
    throw new Error(`${p.slug} (${format}) : le nom « ${p.name} » descend à ${size} px, sous le seuil de ${minNameSize[format]} px — nom trop long pour ce format`)
  }
}

const work = mkdtempSync(join(tmpdir(), "visuals-"))
try {
  for (const p of products) {
    const dir = path(new URL(`projects/${p.slug}/`, repo))
    mkdirSync(dir, { recursive: true })
    const svg = join(dir, "icon.svg")
    writeFileSync(svg, iconSvg(p))
    shoot(favicon(pathToFileURL(svg).href, 1024), join(dir, "icon.png"), 1024, 1024, work)
    for (const size of [32, 180, 512]) {
      shoot(favicon(pathToFileURL(svg).href, size), join(dir, `favicon-${size}.png`), size, size, work)
    }
    const visuals = [
      { format: "banner", file: "banner.png", w: 1536, h: 672, html: banner(p, 1536, 672, 112, 400) },
      { format: "card", file: "card.png", w: 1280, h: 600, html: banner(p, 1280, 600, 100, 340) },
      { format: "og", file: "og.png", w: 1200, h: 630, html: banner(p, 1200, 630, 110, 300) },
    ] as const
    for (const v of visuals) {
      checkName(p, v.format, v.html, work)
      shoot(v.html, join(dir, v.file), v.w, v.h, work)
    }
    console.log(`${p.slug}: icon, favicons, banner, card, og`)
  }
  const hermez = path(new URL("projects/hermez/", repo))
  shoot(linkedinLogo(), join(hermez, "linkedin-logo.png"), 300, 300, work)
  shoot(linkedinBanner(), join(hermez, "linkedin-banner.png"), linkedinBannerFormat.width, linkedinBannerFormat.height, work)
  shoot(linkedinProfileBanner(), join(hermez, "linkedin-profile-banner.png"), linkedinProfileBannerFormat.width, linkedinProfileBannerFormat.height, work)
  console.log("hermez: linkedin-logo, linkedin-banner, linkedin-profile-banner")
  shoot(siteOg(), path(new URL("public/og.png", root)), 1200, 630, work)
  console.log("site: og")
  mkdirSync(path(new URL("previews/", repo)), { recursive: true })
  shoot(sheet(), path(new URL("previews/products.png", repo)), 2400, 3340, work)
  console.log("previews/products.png")
} finally {
  rmSync(work, { recursive: true, force: true })
}
