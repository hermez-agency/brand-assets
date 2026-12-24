/*
 * Les tableaux du rendu Markdown du kit de chat (`src/ui/chat-markdown.tsx`),
 * rendu en HTML par Vite et React, sans navigateur.
 *
 *   pnpm chat:test
 */
import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { fileURLToPath } from "node:url"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { createServer } from "vite"

let server
let ChatMarkdown

before(async () => {
  server = await createServer({
    root: fileURLToPath(new URL("../", import.meta.url)),
    server: { middlewareMode: true, ws: false, watch: null },
    appType: "custom",
    logLevel: "error",
  })
  ;({ ChatMarkdown } = await server.ssrLoadModule("/src/ui/chat-markdown.tsx"))
})

after(() => server.close())

const render = (markdown) => renderToStaticMarkup(createElement(ChatMarkdown, null, markdown))

/** Le texte et l'alignement de chaque cellule, ligne par ligne. */
const cells = (html) =>
  [...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/g)].map(([, row]) =>
    [...row.matchAll(/<t[hd]\b[^>]*>(.*?)<\/t[hd]>/g)].map(([, cell]) => cell.replace(/<[^>]+>/g, ""))
  )

test("un tableau complet : en-tête, lignes, alignements et mise en forme des cellules", () => {
  const html = render(
    [
      "Voici le tableau :",
      "| Pays | Capitale | Code | Lien |",
      "|:---|:---:|---:|---|",
      "| Italie | **Rome** | `a\\|b` | [site](https://example.com) |",
      "| Japon | Tokyo \\| 東京 | <b>x</b> | [piège](javascript:alert(1)) |",
      "",
      "Fin.",
    ].join("\n")
  )

  assert.deepEqual(cells(html).slice(0, 2), [
    ["Pays", "Capitale", "Code", "Lien"],
    ["Italie", "Rome", "a|b", "site"],
  ])
  assert.equal(cells(html)[2][1], "Tokyo | 東京")
  assert.match(html, /<thead[^>]*>.*<th scope="col" style="text-align:left"/)
  assert.match(html, /<td style="text-align:center"[^>]*><strong>Rome<\/strong>/)
  assert.match(html, /<td style="text-align:right"[^>]*><code[^>]*>a\|b<\/code>/)
  assert.match(html, /<a href="https:\/\/example\.com"/)
  assert.doesNotMatch(html, /<b>|javascript:/)
  assert.match(html, /<p[^>]*>Voici le tableau :<\/p>/)
  assert.match(html, /<p[^>]*>Fin\.<\/p>/)
})

test("un tableau sans barres aux bords, aux lignes trop courtes ou trop longues", () => {
  const html = render("a | b\n--- | ---\n1 |\n1 | 2 | 3")

  assert.deepEqual(cells(html), [
    ["a", "b"],
    ["1", ""],
    ["1", "2"],
  ])
})

test("un tableau incomplet ne casse pas l'affichage, à chaque étape de l'écriture", () => {
  const table = "| Pays | Capitale |\n|---|:-:|\n| **Italie** | [Rome](https://example.com) |"
  for (let length = 0; length <= table.length; length++) {
    assert.doesNotThrow(() => render(table.slice(0, length)), `à ${length} caractères`)
  }

  // Sans la ligne de tirets complète, c'est encore du texte.
  assert.doesNotMatch(render("| Pays | Capitale |\n|---"), /<table/)
  assert.match(render("| Pays | Capitale |\n|---"), /\| Pays \| Capitale \|/)
  // Dès qu'elle est là, l'en-tête s'affiche, puis la ligne en cours.
  assert.deepEqual(cells(render("| Pays | Capitale |\n|---|---|")), [["Pays", "Capitale"]])
  assert.deepEqual(cells(render("| Pays | Capitale |\n|---|---|\n| Ita")), [
    ["Pays", "Capitale"],
    ["Ita", ""],
  ])
})

test("un texte contenant | qui n'est pas un tableau reste du texte", () => {
  for (const text of ["La commande `ls | wc -l` compte les fichiers.", "Vrai si a || b.\nSinon | rien.", "Choix : oui | non\n---"]) {
    assert.doesNotMatch(render(text), /<table/, text)
  }
  assert.match(render("Vrai si a || b."), /<p[^>]*>Vrai si a \|\| b\.<\/p>/)
})
