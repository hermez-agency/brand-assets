/*
 * Contrôle du rendu des composants dans Chrome : ouvre les pages de démo du site
 * construit (`dist`, donc après `pnpm build`), en sombre et en clair, à 1280 et
 * à 375 px, et mesure ce qu'un défaut de CSS fait disparaître sans rien casser
 * d'autre : l'épaisseur des séparateurs, la place du contenu des onglets, le
 * trait de la variante « ligne », la barre de défilement, et le rayon commun
 * des contrôles.
 *
 *   pnpm build && pnpm render:check
 *
 * Des mesures plutôt que des images de référence : elles ne dépendent ni des
 * polices ni de la version de Chrome. Un trait doit avoir une taille et se
 * détacher à l'écran de ce qui l'entoure (pixels relus dans une capture).
 * La CI le lance à chaque pull request (`.github/workflows/render-check.yml`).
 *
 * `CHROME` remplace le binaire (Google Chrome installé par défaut) ;
 * `CAPTURES=<dossier>` garde aussi une capture de chaque page.
 */
import { mkdirSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium, type Page } from "playwright-core"
import sharp from "sharp"
import { preview } from "vite"

interface Box {
  x: number
  y: number
  width: number
  height: number
}

const themes = ["dark", "light"] as const
const widths = [1280, 375]
const captures = process.env.CAPTURES

/** Écart minimal, sur 255, entre un trait et ce qui l'entoure. */
const VISIBLE = 6

const problems: string[] = []
let count = 0

/** Une mesure ; `where` dit la page, le thème et la largeur. */
type Expect = (ok: boolean, message: string) => void
const expectAt = (where: string): Expect => (ok, message) => {
  count++
  if (!ok) problems.push(`${where} : ${message}`)
}

async function boxOf(page: Page, selector: string): Promise<Box> {
  const box = await page.locator(`main ${selector}`).first().boundingBox()
  if (!box) throw new Error(`${page.url()} : ${selector} n'est pas affiché`)
  return box
}

/** L'écart de couleur entre le milieu d'un trait et le pixel situé `gap` px avant lui. */
async function contrast(page: Page, line: Box, direction: "horizontal" | "vertical", gap = 3): Promise<number> {
  const horizontal = direction === "horizontal"
  // Le centre, pas le bord : Chrome cale sur un pixel entier un trait à position fractionnaire.
  const x = Math.floor(line.x + line.width / 2) - (horizontal ? 0 : gap)
  const y = Math.floor(line.y + line.height / 2) - (horizontal ? gap : 0)
  const length = gap + 1
  // Une bande d'un pixel, du voisinage jusqu'au trait : son premier et son dernier pixel suffisent.
  const clip = horizontal ? { x, y, width: 1, height: length } : { x, y, width: length, height: 1 }
  const { data, info } = await sharp(await page.screenshot({ clip })).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const pixel = (index: number) => [...data.subarray(index * info.channels, index * info.channels + 3)]
  const beside = pixel(0)
  return Math.max(...pixel(length - 1).map((value, i) => Math.abs(value - beside[i])))
}

async function expectLine(page: Page, expect: Expect, name: string, line: Box, direction: "horizontal" | "vertical", thickness: number, gap?: number) {
  const [thick, long] = direction === "horizontal" ? [line.height, line.width] : [line.width, line.height]
  const sized = Math.abs(thick - thickness) < 0.5 && long >= 10
  expect(sized, `${name} mesure ${line.width} × ${line.height} px, ${thickness} px d'épaisseur attendus`)
  if (!sized) return
  const difference = await contrast(page, line, direction, gap)
  expect(difference >= VISIBLE, `${name} ne se détache pas du fond (écart de ${difference} sur 255)`)
}

/** Tous les contrôles ont le rayon de base, `--radius` : ils ne jurent pas côte à côte. */
async function expectRadius(page: Page, expect: Expect, selector: string, corner: "top-left" | "top-right" = "top-left") {
  const found = await page.locator(`main ${selector}`).evaluateAll((elements, corner) => {
    const base = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--radius")) * 16
    return elements.map((element) => ({ base, radius: parseFloat(getComputedStyle(element).getPropertyValue(`border-${corner}-radius`)) }))
  }, corner)
  expect(found.length > 0, `${selector} n'est pas affiché`)
  for (const { base, radius } of found) expect(Math.abs(radius - base) < 0.1, `${selector} a un rayon de ${radius} px, ${base} px attendus`)
}

/** La page est affichée, polices chargées et fondu d'entrée fini : dix images de suite sans animation. */
async function settled(page: Page) {
  await page.locator("main h1").first().waitFor({ timeout: 10_000 })
  await page.evaluate(async () => {
    await document.fonts.ready
    // Les animations liées au défilement (le ciel) ne finissent jamais : elles ne comptent pas.
    const moving = () => document.getAnimations().some((animation) => animation.playState === "running" && animation.timeline instanceof DocumentTimeline)
    const until = performance.now() + 10_000
    for (let still = 0; still < 10; still = moving() ? 0 : still + 1) {
      if (performance.now() > until) throw new Error("la page n'arrête pas de bouger")
      await new Promise(requestAnimationFrame)
    }
  })
}

/** Ouvre une page, et la recharge une fois, en le disant, si elle ne s'affiche pas. */
async function open(page: Page, url: string) {
  await page.goto(url)
  try {
    await settled(page)
  } catch (error) {
    console.warn(`${url} rechargée : ${(error as Error).message.split("\n")[0]}`)
    await page.reload()
    await settled(page)
  }
}

const separator = (orientation: string, slot = "separator") => `[data-slot="${slot}"][data-orientation="${orientation}"]`

/** Les pages contrôlées, par identifiant de composant (`src/pages/components/index.tsx`). */
const checks: Record<string, (page: Page, expect: Expect) => Promise<void>> = {
  async chat(page, expect) {
    // Le tableau large défile dans son cadre, sans élargir la page.
    const { scrolls, inside } = await page.locator('main [data-slot="chat-table"]').first().evaluate((frame) => {
      const box = frame.getBoundingClientRect()
      return {
        scrolls: frame.scrollWidth > frame.clientWidth,
        inside: box.right <= document.documentElement.clientWidth && document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      }
    })
    expect(inside, "le tableau du chat élargit la page")
    if (page.viewportSize()!.width < 500) expect(scrolls, "le tableau large du chat ne défile pas dans son cadre")
  },

  async button(page, expect) {
    await expectRadius(page, expect, '[data-slot="button"]')
  },

  async input(page, expect) {
    await expectRadius(page, expect, '[data-slot="input"]')
  },

  async select(page, expect) {
    await expectRadius(page, expect, '[data-slot="select-trigger"]')
  },

  async separator(page, expect) {
    await expectLine(page, expect, "le séparateur horizontal", await boxOf(page, separator("horizontal")), "horizontal", 1)
    await expectLine(page, expect, "le séparateur vertical", await boxOf(page, separator("vertical")), "vertical", 1)
  },

  async tabs(page, expect) {
    const list = await boxOf(page, '[data-slot="tabs-list"][data-variant="default"]')
    await expectRadius(page, expect, '[data-slot="tabs-list"][data-variant="default"]')
    const content = await boxOf(page, '[data-slot="tabs-content"]')
    expect(content.y >= list.y + list.height, "le contenu des onglets n'est pas sous leur liste")

    // Le trait est un `::after` : sa boîte se déduit de celle de l'onglet actif.
    const underline = await page
      .locator('main [data-slot="tabs-list"][data-variant="line"] [data-slot="tabs-trigger"][data-active]')
      .evaluate((tab) => {
        const box = tab.getBoundingClientRect()
        const style = getComputedStyle(tab, "::after")
        const [left, top, width, height] = [style.left, style.top, style.width, style.height].map((value) => parseFloat(value) || 0)
        return { x: box.x + tab.clientLeft + left, y: box.y + tab.clientTop + top, width, height }
      })
    await expectLine(page, expect, "le trait de l'onglet actif (variante « ligne »)", underline, "horizontal", 2)
  },

  async "button-group"(page, expect) {
    const line = await boxOf(page, separator("vertical", "button-group-separator"))
    await expectRadius(page, expect, '[data-slot="button-group"] > :first-child')
    await expectRadius(page, expect, '[data-slot="button-group"] > :last-child', "top-right")
    // À 4 px : juste à côté, le bouton voisin a sa propre bordure.
    await expectLine(page, expect, "le séparateur du groupe de boutons", line, "vertical", 1, 4)
  },

  async item(page, expect) {
    await expectLine(page, expect, "le séparateur de liste", await boxOf(page, separator("horizontal", "item-separator")), "horizontal", 1)
  },

  async "scroll-area"(page, expect) {
    const area = await boxOf(page, '[data-slot="scroll-area"]')
    const bar = await boxOf(page, '[data-slot="scroll-area-scrollbar"]')
    expect(Math.abs(bar.width - 10) < 0.5 && bar.height >= area.height - 4, `la barre de défilement mesure ${bar.width} × ${bar.height} px, 10 px sur toute la hauteur attendus`)
  },
}

const server = await preview({ root: fileURLToPath(new URL("../", import.meta.url)), preview: { port: 0, host: "127.0.0.1" }, logLevel: "error" })
const { port } = server.httpServer.address() as { port: number }
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" })
if (captures) mkdirSync(captures, { recursive: true })

async function checkTheme(theme: (typeof themes)[number]) {
  for (const width of widths) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" })
    // Le choix gardé par le bouton clair/sombre (`src/lib/theme.tsx`).
    await context.addInitScript((value) => localStorage.setItem("hermez-theme", value), theme)
    const page = await context.newPage()

    for (const [id, check] of Object.entries(checks)) {
      await open(page, `http://127.0.0.1:${port}${server.config.base}?view=design-system/component-${id}/list`)
      if (captures) await page.screenshot({ path: join(captures, `${id}-${theme}-${width}.png`) })
      await check(page, expectAt(`${id}, ${theme === "dark" ? "sombre" : "clair"}, ${width} px`))
    }

    await context.close()
  }
}

try {
  // Les deux thèmes de front, dans le même Chrome.
  await Promise.all(themes.map(checkTheme))
} finally {
  await browser.close()
  await server.close()
}

if (problems.length > 0) {
  console.error(`Rendu des composants : ${problems.length} défaut(s) sur ${count} mesures\n`)
  for (const problem of problems) console.error(`  ${problem}`)
  process.exit(1)
}
console.log(`Rendu des composants : ${count} mesures justes`)
