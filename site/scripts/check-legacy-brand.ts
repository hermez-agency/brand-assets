/*
 * Garde-fou contre le retour de l'ancienne identité (voir « Logos obsolètes »
 * dans le README) : le nom de l'éditeur hors des mentions légales, et les
 * anciens visuels (H ailé bleu nuit, visuels signés du nom de l'éditeur, robot
 * à goutte de Ponos).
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
  "4463ad5c978e2d066d8ed451b444ad68662184517a1af6a990a723c7ae0816fa": "ancien icon.png de Ponos (robot à goutte)",
  "306fd588b08b77ef057922b566d23bac46f0710ddc54328e09e48906d24ad8ad": "ancien icon.png de Ponos (robot à goutte)",
  "771aae1c450b3a7c2346f0acd702064004040b0b1439ae7e1a6fdcf664f4b0a6": "ancien icon.svg de Ponos (robot à goutte)",
  "00774201f4f5d68e00bc63017189e2665d7de87357b1ead233f8f154e6484282": "ancien icon.svg de Ponos (robot à goutte)",
  "c7df21474d6bd1ac73f10f323caecc2b030f73667fd2bf11a2d1ff276b4f96c2": "ancien favicon-32.png de Ponos (robot à goutte)",
  "389fa90cce7dbf0f2667f2fd766ce354cb130ed34862462914af6fe9a0ca3906": "ancien favicon-32.png de Ponos (robot à goutte)",
  "ca4a460dd8ca05a2341107bc13d9c68a9cdaff2e93f55abc5eebaf7e95fe31cd": "ancien favicon-180.png de Ponos (robot à goutte)",
  "6e3dd2b35210d25780d40dfc1c70e4b2bc949392b6fdf61e5bb22d4c8c1df38a": "ancien favicon-180.png de Ponos (robot à goutte)",
  "9c815bfb927c30a6c0d81f9c948317aec1a8d4c29b0717b4854b81ebde19e01c": "ancien favicon-512.png de Ponos (robot à goutte)",
  "dbb552fb3e59867f3bfee13100fdfb18f6cd1bbe8b572c0d56e27acd636411e3": "ancien favicon-512.png de Ponos (robot à goutte)",
  "1468b8aa3e2fd1d34dac9bb8b949a6b3332ce2c043cf2af35c71984aa2443edc": "ancienne bannière de Ponos (robot à goutte)",
  "c39343b4a654476550ded7aef615d8af4d92359163e06ea80abbee3e9c0e691c": "ancienne bannière de Ponos (robot à goutte)",
  "71b34bfb5d24c49cda9cbecce96540be828b144fe447485278ab828a7b4c072e": "ancienne bannière de Ponos (robot à goutte)",
  "6a595e2343ed5761e8d1a4ce7bc61f920ca7f7aee652b79ed0877a47aebda264": "ancienne bannière de Ponos (robot à goutte)",
  "c97bd55d9f7576cadfd572e5745148fe18ad06ac778a76a74bea3e5d104a6c33": "ancienne bannière de Ponos (robot à goutte)",
  "39162818f61b7631f8d155c125794060ef928a873c8240ef913138a7487b0bc0": "ancienne card de Ponos (robot à goutte)",
  "e35ce9a90af9072357a42fdbca1acd62cf14c226812a919021af3942d65bbb01": "ancienne card de Ponos (robot à goutte)",
  "a56a64aabe3d8706449c2ee64c720e7f24a324a30d66ea7432f41464ec98dcc0": "ancienne card de Ponos (robot à goutte)",
  "3e79109e4f105b875fac31527a81fcea24e35f1fe0af050d99396f8e266b6b58": "ancienne card de Ponos (robot à goutte)",
  "240f11bc63220a82610a30248e185d90683a73293ada40fa2a0a28c64c94963d": "ancienne card de Ponos (robot à goutte)",
  "f288cd1ff4ec51cc9310f9fcbcb693e182ac21f74481efaf235c5359b782df6c": "ancienne image Open Graph de Ponos (robot à goutte)",
  "be4c1924b2fb228d09c28d82fa190a3929d5b032d77ab62746793853f0566c48": "ancienne image Open Graph de Ponos (robot à goutte)",
  "e36f5b1dd4e314042fe0538830b6b88b2bd6f5cb60330251097e81419e32dcfd": "ancienne image Open Graph de Ponos (robot à goutte)",
  "d26e780b3cfe6f9b38b41ab54eadb3c7cc609a7a098bd002e63cf99335e47da6": "ancienne image Open Graph de Ponos (robot à goutte)",
  "c0cc542438601dad8214927230e225f3807de1948701a050a20d578b0cc943fe": "ancienne mascotte de Ponos (robot à goutte)",
  "81c702f57cea3d1f1702269ab702741fd2e9013df59e0d9050e2949cb86c66b4": "ancienne mascotte de Ponos (robot à goutte)",
  "dfb2d08058c97bc807a861534fa674cea4a6f37b5ba14f6686c6cf01d5d25a06": "ancienne planche previews/products.png (robot à goutte)",
  "afe4234168531d03b7a8bf655a6cb5ac7cb24c8e41cd22deeef93a235f7aee21": "ancienne planche previews/products.png (robot à goutte)",
  "1ce222bd217d5139fdaff5a3430567922c942cfcb328216568e4d0b9b19b7c47": "ancienne planche previews/products.png (robot à goutte)",
  "e0184236c915e8964ecb12ffeda3f8542af1051fc041b539652896f8c479a603": "ancienne planche previews/products.png (robot à goutte)",
  "8a3bc35ec461ee43240fa4c0b452deb1f5b749ab4df51dc8a2aae109ba8b1ab2": "ancienne planche previews/products.png (robot à goutte)",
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
      "(le « C » de l'ancienne agence, le H ailé bleu nuit, le robot à goutte de Ponos)",
      "ne se reprennent plus.",
      "Voir la section « Logos obsolètes » du README :",
      "https://github.com/hermez-agency/brand-assets#logos-obsolètes",
    ].join("\n"),
  )
  process.exit(1)
}

console.log(`Aucune trace de l'ancienne identité (${files.length} fichiers).`)
