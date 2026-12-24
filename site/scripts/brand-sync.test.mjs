/*
 * `pnpm sync:test` : brand-sync joué contre un registry servi en local, avec la
 * vraie CLI shadcn, sur un produit fabriqué dans un dossier temporaire. Les items
 * d'essai n'ont aucune dépendance npm : rien n'est installé.
 */
import assert from "node:assert/strict"
import { execFile } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import process from "node:process"
import { after, before, beforeEach, test } from "node:test"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const tool = join(here, "brand-sync.mjs")

const registry = { revision: "", items: {} }
let server
let url
let project

/** Publie une révision : un thème, et un bouton dont le texte peut changer. */
function publish(revision, label = "Envoyer") {
  registry.revision = revision
  registry.items = {
    hermez: {
      name: "hermez",
      type: "registry:style",
      cssVars: { light: { primary: "#c2410c", ring: "#ea6a1f" } },
      css: { ".dark": { "--primary": "#f2803f" } },
    },
    button: {
      name: "button",
      type: "registry:ui",
      registryDependencies: [`${url}hermez.json`],
      files: [{ path: "src/ui/button.tsx", type: "registry:ui", content: `export const label = "${label}"\n` }],
    },
  }
}

before(async () => {
  server = createServer((request, response) => {
    const name = request.url.slice(1).replace(/\.json$/, "")
    const body = name === "revision" ? { revision: registry.revision } : registry.items[name]
    response.writeHead(body ? 200 : 404, { "content-type": "application/json" })
    response.end(JSON.stringify(body ?? {}))
  })
  await new Promise((done) => server.listen(0, "127.0.0.1", done))
  url = `http://127.0.0.1:${server.address().port}/`
})

after(() => server.close())

beforeEach(() => {
  if (project) rmSync(project, { recursive: true, force: true })
  project = mkdtempSync(join(tmpdir(), "brand-sync-test-"))
  symlinkSync(join(here, "..", "node_modules"), join(project, "node_modules"))
  write("package.json", JSON.stringify({ name: "produit", private: true }))
  write("tsconfig.json", '{\n  // alias\n  "compilerOptions": { "paths": { "@/*": ["./app/*"] }, },\n}')
  write("app/globals.css", '@import "tailwindcss";\n@import "./hermez.css";\n')
  write(
    "components.json",
    JSON.stringify({
      $schema: "https://ui.shadcn.com/schema.json",
      style: "base-luma",
      rsc: false,
      tsx: true,
      tailwind: { config: "", css: "app/globals.css", baseColor: "neutral", cssVariables: true },
      aliases: { components: "@/ui", ui: "@/ui", utils: "@/ui/cn", hooks: "@/hooks", lib: "@/lib" },
      registries: { "@hermez": `${url}{name}.json` },
    })
  )
  configure()
  publish("1111111aaaa")
})

after(() => rmSync(project, { recursive: true, force: true }))

function write(path, content) {
  mkdirSync(dirname(join(project, path)), { recursive: true })
  writeFileSync(join(project, path), content)
}
function read(path) {
  return readFileSync(join(project, path), "utf8")
}
function edit(path, from, to) {
  assert.ok(read(path).includes(from), `${path} ne contient pas ${from}`)
  write(path, read(path).replace(from, to))
}
function configure(extra = {}) {
  write("brand-assets.json", JSON.stringify({ items: ["button"], ...extra }))
}
/** En processus à part et en asynchrone : le registry est servi par celui-ci. */
function run(...args) {
  const env = { ...process.env }
  delete env.BRAND_ASSETS_REGISTRY
  delete env.GITHUB_ACTIONS
  return new Promise((done) => {
    execFile(process.execPath, [tool, ...args], { cwd: project, env }, (error, stdout, stderr) =>
      done({ code: error?.code ?? 0, out: stdout + stderr })
    )
  })
}
async function sync(...args) {
  const result = await run("sync", ...args)
  assert.equal(result.code, 0, result.out)
  return result
}

test("fichier à jour : sync installe, note la révision, check passe", async () => {
  write("app/ui/button.tsx", "// copie faite à la main\n")
  const first = await sync()
  assert.match(first.out, /remplacés[^\n]*\n {2}- app\/ui\/button\.tsx/)
  assert.match(read("app/ui/button.tsx"), /Envoyer/)
  assert.match(read("app/hermez.css"), /--primary: #c2410c/)
  assert.equal(JSON.parse(read("brand-assets.lock.json")).revision, "1111111aaaa")

  const result = await run("check")
  assert.equal(result.code, 0, result.out)
  assert.match(result.out, /Conforme à Brand Assets 1111111/)
})

test("fichier modifié : check échoue en le nommant, sync ne l'écrase pas sans --force", async () => {
  await sync()
  edit("app/ui/button.tsx", "Envoyer", "Poster")
  edit("app/hermez.css", "#f2803f", "#000000")

  const checked = await run("check")
  assert.equal(checked.code, 1, checked.out)
  assert.match(checked.out, /app\/ui\/button\.tsx/)
  assert.match(checked.out, /app\/hermez\.css : \.dark --primary vaut #000000 au lieu de #f2803f/)

  const synced = await run("sync")
  assert.equal(synced.code, 1, synced.out)
  assert.match(read("app/ui/button.tsx"), /Poster/)

  await sync("--force")
  assert.match(read("app/ui/button.tsx"), /Envoyer/)
  assert.equal((await run("check")).code, 0)
})

test("écart déclaré : check passe et donne la raison, sync garde l'écart", async () => {
  await sync()
  edit("app/ui/button.tsx", "Envoyer", "Poster")
  edit("app/hermez.css", "--primary: #c2410c", "--primary: #38869c")
  const overrides = [
    { file: "app/ui/button.tsx", reason: "libellé du produit" },
    { tokens: ["--primary"], reason: "bleu pétrole" },
  ]
  configure({ overrides })

  const checked = await run("check")
  assert.equal(checked.code, 0, checked.out)
  assert.match(checked.out, /app\/ui\/button\.tsx : libellé du produit/)
  assert.match(checked.out, /--primary : bleu pétrole/)

  publish("2222222bbbb", "Valider")
  await sync()
  assert.match(read("app/ui/button.tsx"), /Poster/)
  assert.match(read("app/hermez.css"), /--primary: #38869c/)
  assert.equal((await run("check")).code, 0)

  // Un autre token modifié reste signalé, et un écart retiré aussi.
  edit("app/hermez.css", "#ea6a1f", "#000000")
  assert.match((await run("check")).out, /--ring vaut #000000/)
  configure({ overrides: [overrides[0]] })
  assert.match((await run("check")).out, /--primary vaut #38869c au lieu de #c2410c/)
})

test("écart sans raison : refusé", async () => {
  configure({ overrides: [{ file: "app/ui/button.tsx" }] })
  const result = await run("sync")
  assert.equal(result.code, 1, result.out)
  assert.match(result.out, /sans raison/)
})

test("nouvelle révision disponible : annoncée sans faire échouer check", async () => {
  await sync()
  publish("2222222bbbb", "Valider")

  const announced = await run("check")
  assert.equal(announced.code, 0, announced.out)
  assert.match(announced.out, /Nouvelle version de Brand Assets \(1111111 → 2222222\) : button\./)

  publish("3333333cccc")
  assert.match((await run("check")).out, /sans toucher à vos items/)

  publish("2222222bbbb", "Valider")
  await sync()
  assert.match(read("app/ui/button.tsx"), /Valider/)
  assert.doesNotMatch((await run("check")).out, /Nouvelle version/)
})

test("registry injoignable : check reste vert", async () => {
  await sync()
  edit("components.json", url, "http://127.0.0.1:9/")
  const result = await run("check")
  assert.equal(result.code, 0, result.out)
  assert.match(result.out, /injoignable/)
})

test("style écrit à plusieurs endroits, chacun vérifié", async () => {
  configure({ style: ["docs/src/hermez.css", "website/src/styles/hermez.css"] })
  await sync()
  assert.equal(read("docs/src/hermez.css"), read("website/src/styles/hermez.css"))

  edit("website/src/styles/hermez.css", "#f2803f", "#000000")
  const result = await run("check")
  assert.equal(result.code, 1, result.out)
  assert.match(result.out, /website\/src\/styles\/hermez\.css : \.dark --primary/)
  assert.doesNotMatch(result.out, /docs\/src\/hermez\.css/)
})

test("tokens d'une feuille du produit, et fichiers recopiés ailleurs", async () => {
  write("lib/styles.css", "@layer base {\n  :root {\n    --primary: black;\n    --own: red;\n  }\n}\n")
  configure({ tokens: ["lib/styles.css"], paths: { "app/ui": ["docs/ui", "site/ui"] } })
  await sync()
  assert.match(read("lib/styles.css"), /--primary: #c2410c;\n {4}--own: red;/)
  assert.match(read("docs/ui/button.tsx"), /Envoyer/)
  assert.match(read("site/ui/button.tsx"), /Envoyer/)

  edit("lib/styles.css", "red", "blue")
  assert.equal((await run("check")).code, 0)
  edit("lib/styles.css", "#c2410c", "black")
  const result = await run("check")
  assert.equal(result.code, 1, result.out)
  assert.match(result.out, /lib\/styles\.css : @layer base > :root --primary vaut black/)
})
