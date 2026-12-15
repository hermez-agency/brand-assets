import type { ReactNode } from "react"
import { ArrowRight, LayoutDashboard } from "lucide-react"
import { ActionList } from "react-data-form"
import { generateLinkByResource, Link, type ViewResource } from "react-resource-view"
import { productIcon } from "@/identity/product-icons"
import { legacyProjects, products } from "@/identity/products"
import { CropMarks, definePage, useCssVar } from "@/lib/doc"
import { Badge } from "@/ui/badge"
import { Button } from "@/ui/button"
import { Checkbox } from "@/ui/checkbox"
import { Input } from "@/ui/input"
import { Label } from "@/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/ui/tabs"
import { componentResources } from "./components"
import brandColors, { productColor, productExceptions } from "./tokens/brand-colors"
import colors from "./tokens/colors"
import radius from "./tokens/radius"
import typography from "./tokens/typography"

const surfaces = ["background", "card", "muted", "accent", "muted-foreground", "foreground"]
const roles = ["primary", "success", "info", "glory", "warning", "destructive"]

const typeScale = [
  { size: "36", weight: "Semibold", className: "font-heading text-4xl font-semibold tracking-tight", sample: "Système visuel" },
  { size: "20", weight: "Regular", className: "text-xl", sample: "Une famille de produits" },
  { size: "14", weight: "Regular", className: "text-sm", sample: "Texte courant, pour tout ce qui se lit." },
  { size: "12", weight: "Regular", className: "text-xs text-muted-foreground", sample: "Légende en gris pierre" },
]

const shapes = [
  { label: "sm", className: "rounded-sm" },
  { label: "md", className: "rounded-md" },
  { label: "lg", className: "rounded-lg" },
  { label: "xl", className: "rounded-xl" },
]

function linkTo(resource: ViewResource) {
  return generateLinkByResource({ resource, resourceAction: ActionList.list })
}

/** Une rangée de la fiche : un titre, un lien, puis le spécimen. */
function Row({
  title,
  caption,
  to,
  children,
}: {
  title: string
  caption: string
  to: ViewResource
  children: ReactNode
}) {
  return (
    <section className="grid gap-6 border-t border-border py-10 lg:grid-cols-[12rem_1fr] lg:gap-10">
      <div>
        <h2 className="text-xl">{title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{caption}</p>
        <Link
          to={linkTo(to)}
          className="mt-3 inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"
        >
          Détails
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** Une bande de nuancier : les couleurs jointes, le nom et la valeur dessous. */
function Fan({ names }: { names: string[] }) {
  return (
    <ul className="grid grid-cols-3 overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-6">
      {names.map((name) => (
        <Chip key={name} name={name} />
      ))}
    </ul>
  )
}

function Chip({ name }: { name: string }) {
  const value = useCssVar(`--${name}`)

  return (
    <li className="min-w-0 border-border not-last:border-r">
      <span className="block h-20" style={{ background: `var(--${name})` }} />
      <div className="border-t border-border px-3 py-2.5">
        <p className="truncate text-xs font-medium">{name}</p>
        <p className="truncate font-mono text-[11px] text-muted-foreground uppercase">{value}</p>
      </div>
    </li>
  )
}

/** La planche de la famille : les icônes publiées des produits, comme sur une épreuve. */
function Family() {
  return (
    <section className="relative mx-4 mb-16 rounded-2xl border border-border bg-card p-6 sm:p-8">
      <CropMarks />
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <h2 className="text-xl">La famille</h2>
        <p className="text-xs text-muted-foreground">{products.length} produits, une charte</p>
      </div>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 xl:grid-cols-6">
        {products.map(({ slug, name, tagline, color }) => (
          <li key={slug} className="min-w-0">
            <img src={productIcon(slug)} alt="" className="aspect-square w-full max-w-36" />
            <h3 className="mt-4 text-base wrap-anywhere">{name}</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tagline}</p>
            <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground uppercase">
              <span className="size-2 rounded-xs" style={{ background: color }} />
              {color}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default definePage({
  id: "overview",
  name: "Vue d'ensemble",
  title: "Design system",
  icon: LayoutDashboard,
  intro:
    "L'ADN visuel d'une agence digitale et de ses produits : des gris pierre, un orange pour la marque, des composants partagés.",
  view: () => (
    <>
      <Family />

      <div className="border-b border-border">
        <Row title="Couleurs" caption="Des surfaces neutres, puis des rôles" to={colors}>
          <div className="space-y-4">
            <Fan names={surfaces} />
            <Fan names={roles} />
          </div>
        </Row>

        <Row title="Produits" caption="Une seule couleur pour tous, sur le même fond" to={brandColors}>
          <div className="flex items-center gap-4">
            <span className="size-12 shrink-0 rounded-lg" style={{ background: productColor.hex }} />
            <div className="text-sm">
              <p className="font-medium">{productColor.label}</p>
              <p className="font-mono text-xs text-muted-foreground uppercase">{productColor.hex}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Sauf {productExceptions.map(({ name }) => name).join(", ")}, qui garde son logo maison et sa couleur.
          </p>
          <p className="mt-6 border-t border-dashed border-border pt-4 text-sm leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">À refaire</span>, encore dans l'ancien système :{" "}
            {legacyProjects.join(", ")}.
          </p>
        </Row>

        <Row title="Typographie" caption="Schibsted Grotesk pour les titres, le système pour le texte" to={typography}>
          <dl className="divide-y divide-border">
            {typeScale.map(({ size, weight, className, sample }) => (
              <div key={size} className="flex items-baseline gap-6 py-3 first:pt-0 last:pb-0">
                <dt className="w-24 shrink-0 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                  {size} · {weight}
                </dt>
                <dd className={`min-w-0 truncate ${className}`}>{sample}</dd>
              </div>
            ))}
          </dl>
        </Row>

        <Row title="Forme" caption="Des angles arrondis, dérivés d'une seule base" to={radius}>
          <ul className="flex flex-wrap gap-6">
            {shapes.map(({ label, className }) => (
              <li key={label} className="text-center">
                <span className={`block size-16 border border-border bg-card ${className}`} />
                <span className="mt-2 block font-mono text-[11px] text-muted-foreground">{label}</span>
              </li>
            ))}
          </ul>
        </Row>

        <Row title="Composants" caption="Les mêmes pièces dans tous les produits" to={componentResources[0]}>
          <div className="relative mx-4 my-4 grid gap-8 rounded-2xl border border-border bg-card p-6 xl:grid-cols-2">
            <CropMarks />
            <div className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="ov-name">Nom du produit</Label>
                <Input id="ov-name" placeholder="whisper-desk" />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="ov-check" defaultChecked />
                <Label htmlFor="ov-check">Publier</Label>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm">Enregistrer</Button>
                <Button size="sm" variant="outline">Annuler</Button>
              </div>
            </div>
            <div className="space-y-4">
              <Tabs defaultValue="a">
                <TabsList>
                  <TabsTrigger value="a">Aperçu</TabsTrigger>
                  <TabsTrigger value="b">Réglages</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="flex flex-wrap gap-2">
                <Badge>Actif</Badge>
                <Badge variant="secondary">Bêta</Badge>
                <Badge variant="outline">Brouillon</Badge>
                <Badge variant="destructive">Erreur</Badge>
              </div>
            </div>
          </div>
        </Row>
      </div>
    </>
  ),
})
