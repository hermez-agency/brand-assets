import { Swords } from "lucide-react"
import { productIcon } from "@/identity/product-icons"
import { legacyColor, legacyProjects, orange, products } from "@/identity/products"
import { definePage, Section } from "@/lib/doc"

/** La couleur commune des produits, celle de leur bordure, de leur glyphe et de leur halo. */
export const productColor = { label: "Orange Hermez", hex: orange }

/** Les produits qui avaient déjà leur marque : ils gardent leur logo et leur couleur. */
export const productExceptions = products
  .filter(({ color }) => color !== orange)
  .map(({ name, color }) => ({ name, label: "Bleu pétrole", hex: color, reason: "Logo maison" }))

export default definePage({
  id: "tokens-brand-colors",
  name: "Couleur produits",
  icon: Swords,
  intro:
    "Tous les produits partagent la même couleur, qui colore leur bordure, leur glyphe et leur halo, sur le même fond. C'est ce qui fait la famille.",
  view: () => (
    <>
      <Section title="La couleur commune">
        <div className="flex items-center gap-4 rounded-lg border border-border bg-card p-4">
          <span className="size-16 shrink-0 rounded-lg" style={{ background: productColor.hex }} />
          <div>
            <p className="font-medium">{productColor.label}</p>
            <p className="font-mono text-sm text-muted-foreground uppercase">{productColor.hex}</p>
          </div>
        </div>
      </Section>

      <Section title="Les produits" intro={`${products.length} produits refaits dans la charte.`}>
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {products.map(({ slug, name, tagline, color }) => (
            <li key={slug} className="flex items-center gap-4 px-4 py-3">
              <img src={productIcon(slug)} alt="" className="size-10 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{name}</p>
                <p className="truncate text-sm text-muted-foreground">{tagline}</p>
              </div>
              <span className="flex shrink-0 items-center gap-2 font-mono text-xs text-muted-foreground uppercase">
                <span className="size-3 rounded-sm" style={{ background: color }} />
                {color}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Exception"
        intro="Un produit qui avait déjà son propre logo le garde, avec sa couleur de marque."
      >
        <ul className="space-y-2">
          {productExceptions.map(({ name, label, hex, reason }) => (
            <li key={name} className="flex items-center gap-3 text-sm">
              <span className="size-3 shrink-0 rounded-sm" style={{ background: hex }} />
              <span className="font-medium">{name}</span>
              <span className="text-muted-foreground">
                {reason} · {label} <span className="font-mono text-xs uppercase">{hex}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="À refaire"
        intro={`${legacyProjects.length} projets gardent l'ancien système, fond slate et glyphe sky, en attendant leur ticket.`}
      >
        <div className="flex items-center gap-3 text-sm">
          <span className="size-3 shrink-0 rounded-sm" style={{ background: legacyColor }} />
          <span className="font-medium">Sky</span>
          <span className="font-mono text-xs text-muted-foreground uppercase">{legacyColor}</span>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-muted-foreground sm:grid-cols-3">
          {legacyProjects.map((name) => (
            <li key={name} className="truncate">
              {name}
            </li>
          ))}
        </ul>
      </Section>
    </>
  ),
})
