/*
 * Garde-fou contre le retour de l'ancienne identité (voir « Logos obsolètes »
 * dans le README) : le nom de l'éditeur hors des mentions légales, et les
 * anciens visuels (H ailé bleu nuit, visuels signés du nom de l'éditeur).
 *
 *   node scripts/check-legacy-brand.ts
 *
 * Parcourt les fichiers suivis par git (et les nouveaux fichiers non ignorés) :
 * leur chemin, leur contenu (textes, SVG, et les métadonnées des binaires) et
 * leur empreinte SHA-256. Liste tout ce qu'il trouve et sort alors en erreur.
 * La CI le lance à chaque push et chaque pull request
 * (`.github/workflows/brand-guard.yml`) ; en local : `pnpm brand:check`.
 */
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const root = join(import.meta.dirname, "../..")
const self = relative(root, import.meta.filename)

/** Motifs interdits dans les chemins et les contenus, sans tenir compte de la casse. */
const forbiddenNames = [/cardona/i, /salvador/i]

/**
 * Où le nom de l'éditeur reste permis : les mentions légales (obligatoires),
 * les fichiers LICENSE (inchangés sans ticket) et ce script, qui le définit.
 * Les anciens visuels, eux, restent interdits partout.
 */
const legalNotices = [
  /(^|\/)mentions[-_]?l[eé]gales?([./]|$)/i,
  /(^|\/)legal([-_]?notices?)?([./]|$)/i,
  /(^|\/)LICEN[CS]E([-.][^/]*)?$/i,
]
const allowedForNames = (path: string) => path === self || legalNotices.some((r) => r.test(path))

/** SHA-256 des anciens visuels, retrouvés dans l'historique du dépôt. */
const legacyVisuals: Record<string, string> = {
  "29055482bcbed070ea524a54326c73b0d191c144b246f5cfaeecb46daaae3310": "ancien projects/hermez/icon.png (H ailé bleu nuit)",
  "6ff8b4dc268bd63a9812e1dac9faffd5462f7c8b91de1099c7e22045286bc618": "ancien projects/hermez/banner.png (H ailé bleu nuit)",
  "66b63260c98e1360f244e545e3644622e2d0e534f58ab10ac3605d991898e89d": "ancien icon.png signé du nom de l'éditeur",
  "70a172ea7c527e99a5278f43551089b66f6a28db34936eff2c6b5a280c0f8e73": "ancienne bannière signée du nom de l'éditeur",
  "2283b7261f7622f389fd15a876db1b4dbcf150be0e7c090d76714ea8f0fa85f7": "ancienne bannière signée du nom de l'éditeur (sous-titre anglais)",
}

const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: root, encoding: "utf8" })
  .split("\0")
  .filter((path) => path && existsSync(join(root, path)) && statSync(join(root, path)).isFile())

const problems: string[] = []

for (const path of [...new Set(files)]) {
  const buffer = readFileSync(join(root, path))

  const legacy = legacyVisuals[createHash("sha256").update(buffer).digest("hex")]
  if (legacy) problems.push(`${path} : ${legacy}`)

  if (allowedForNames(path)) continue

  for (const pattern of forbiddenNames) {
    if (pattern.test(path)) problems.push(`${path} : « ${pattern.source} » dans le chemin`)
  }

  // latin1 garde un octet par caractère : les noms ASCII se lisent aussi dans
  // les métadonnées d'un PNG.
  const lines = buffer.toString("latin1").split("\n")
  lines.forEach((line, index) => {
    for (const pattern of forbiddenNames) {
      if (pattern.test(line)) problems.push(`${path}:${index + 1} : « ${pattern.source} »`)
    }
  })
}

if (problems.length > 0) {
  console.error(`L'ancienne identité revient dans ${problems.length} endroit(s) :\n`)
  for (const problem of problems) console.error(`  ${problem}`)
  console.error(
    [
      "",
      "Le nom de l'éditeur ne s'écrit que dans les mentions légales, et les anciens logos",
      "(le « C » de l'ancienne agence, le H ailé bleu nuit) ne se reprennent plus.",
      "Voir la section « Logos obsolètes » du README :",
      "https://github.com/hermez-agency/brand-assets#logos-obsolètes",
    ].join("\n"),
  )
  process.exit(1)
}

console.log(`Aucune trace de l'ancienne identité (${files.length} fichiers).`)
