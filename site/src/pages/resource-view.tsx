import type { ReactNode } from "react"
import { ActionList } from "react-data-form"
import { LayoutDashboard, TableProperties } from "lucide-react"
import { localStorageRepository } from "jsonld-repository"
import { setInStorage } from "ssr-safe-storage"
import {
  createViewResource,
  layout,
  ViewResourceContextProvider,
  type RowComponentPropsInterface,
  type ViewResource,
} from "react-resource-view"
import { productIcon } from "@/identity/product-icons"
import { products } from "@/identity/products"
import { CodeBlock, definePage, Example, Section } from "@/lib/doc"

/*
 * Trois ressources de démonstration, une par cas d'usage courant d'un back-office :
 * un catalogue, un suivi de tickets, une liste de prospects. Les produits sont
 * ceux de l'agence ; les tickets et les entreprises sont fictifs. Tout est lu
 * dans le stockage du navigateur : pas de serveur.
 */

export interface Entry {
  "@id": string
  "@type": string
  id: string
}

export interface Option {
  /** La valeur enregistrée est le libellé lui-même : le tableau et le détail l'affichent tels quels. */
  value: string
  /** La couleur du point d'état : un token du thème. */
  tone: string
}

const option = (options: Option[], value: string) => options.find((item) => item.value === value)

/** Un état : un point de couleur et son libellé, jamais une pilule pleine. */
function Status({ options, value }: { options: Option[]; value: string }) {
  const found = option(options, value)
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
      <span className="size-1.5 rounded-full" style={{ background: `var(--${found?.tone ?? "border"})` }} />
      {value}
    </span>
  )
}

const day = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" })
const date = (iso: string) => day.format(new Date(iso))
const domain = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "")

/** Le pied d'une carte : deux informations secondaires, de part et d'autre. */
function Meta({ children }: { children: ReactNode }) {
  return <p className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground">{children}</p>
}

/* ── Catalogue : les produits de l'agence ─────────────────────────────── */

interface CatalogProduct extends Entry {
  slug: string
  name: string
  tagline: string
  kind: string
  site: string
  status: string
}

const productStatuses: Option[] = [
  { value: "En ligne", tone: "success" },
  { value: "Brouillon", tone: "border" },
]

const catalog: Record<string, { kind: string; site: string }> = {
  ponos: { kind: "Application web", site: "https://the-ponos.app" },
  "leadz-ninja": { kind: "Application web", site: "https://leadz.ninja" },
  "react-resource-view": { kind: "Bibliothèque React", site: "https://hermez.dev/react-resource-view" },
  "react-data-form": { kind: "Bibliothèque React", site: "https://hermez.dev/react-data-form" },
  "whisper-desk": { kind: "Application de bureau", site: "https://hermez.dev/whisper-desk" },
  opoil: { kind: "Application web", site: "https://opoil.app" },
}

const PRODUCTS: CatalogProduct[] = products.map(({ slug, name, tagline }, index) => ({
  "@id": `/api/products/${index + 1}`,
  "@type": "Product",
  id: String(index + 1),
  slug,
  name,
  tagline,
  status: "En ligne",
  ...catalog[slug],
}))

function ProductCard({ row }: RowComponentPropsInterface<CatalogProduct>) {
  if (!row) return null
  const { slug, name, tagline, kind, site, status } = row.data
  const icon = productIcon(slug)

  return (
    <article>
      <div className="flex items-center gap-3">
        {icon ? (
          <img src={icon} alt="" className="size-11 shrink-0" />
        ) : (
          <span className="size-11 shrink-0 rounded-[22.5%] border border-dashed border-border" />
        )}
        <div className="min-w-0">
          <h3 className="truncate text-base">{name}</h3>
          <p className="truncate text-xs text-muted-foreground">{kind}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{tagline}</p>
      <Meta>
        <span className="truncate font-mono">{site ? domain(site) : "—"}</span>
        <Status options={productStatuses} value={status} />
      </Meta>
    </article>
  )
}

/* ── Suivi : des tickets ───────────────────────────────────────────────── */

export interface Ticket extends Entry {
  reference: string
  title: string
  project: string
  status: string
  priority: string
  /** Le début du travail : la chronologie trace la barre de là à `updatedAt`. */
  startedAt: string
  updatedAt: string
}

export const ticketStatuses: Option[] = [
  { value: "À faire", tone: "border" },
  { value: "En cours", tone: "info" },
  { value: "En revue", tone: "warning" },
  { value: "Terminé", tone: "success" },
]

export const priorities: Option[] = [
  { value: "Basse", tone: "border" },
  { value: "Normale", tone: "border" },
  { value: "Haute", tone: "destructive" },
]

/** Une date ISO, quelques jours plus tôt. */
const daysBefore = (iso: string, days: number) => {
  const value = new Date(iso)
  value.setUTCDate(value.getUTCDate() - days)
  return value.toISOString().slice(0, 10)
}

const ticket = (id: number, reference: string, title: string, project: string, status: string, priority: string, updatedAt: string): Ticket => ({
  "@id": `/api/tickets/${id}`,
  "@type": "Ticket",
  id: String(id),
  reference,
  title,
  project,
  status,
  priority,
  startedAt: daysBefore(updatedAt, 2 + (id % 4)),
  updatedAt,
})

export const TICKETS: Ticket[] = [
  ticket(1, "API-212", "Paginer l'export CSV des factures au-delà de 10 000 lignes", "leadz-api", "En cours", "Haute", "2026-12-14"),
  ticket(2, "WEB-87", "Garder le filtre de la liste après un retour arrière", "portail-client", "En revue", "Normale", "2026-12-12"),
  ticket(3, "API-209", "Renvoyer une 422 lisible quand le SIRET est invalide", "leadz-api", "À faire", "Normale", "2026-12-11"),
  ticket(4, "APP-41", "Raccourci clavier pour démarrer la dictée", "whisper-desk", "À faire", "Basse", "2026-12-09"),
  ticket(5, "WEB-83", "Image Open Graph manquante sur les pages d'article", "portail-client", "Terminé", "Normale", "2026-12-05"),
  ticket(6, "API-198", "Limiter les relances à une par jour et par contact", "leadz-api", "Terminé", "Haute", "2026-12-02"),
]

export function TicketCard({ row }: RowComponentPropsInterface<Ticket>) {
  if (!row) return null
  const { reference, title, project, status, priority, updatedAt } = row.data

  return (
    <article>
      <p className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-muted-foreground">{reference}</span>
        <Status options={ticketStatuses} value={status} />
      </p>
      <h3 className="mt-2 text-sm leading-snug font-medium">{title}</h3>
      <Meta>
        <span className="truncate">
          {project}
          {priority === "Haute" && <span className="text-destructive"> · Priorité haute</span>}
        </span>
        <span className="shrink-0 tabular-nums">{updatedAt ? date(updatedAt) : ""}</span>
      </Meta>
    </article>
  )
}

/* ── Prospection : des entreprises ─────────────────────────────────────── */

interface Company extends Entry {
  name: string
  trade: string
  city: string
  site: string
  status: string
  foundAt: string
}

const companyStatuses: Option[] = [
  { value: "Nouvelle", tone: "border" },
  { value: "Contactée", tone: "info" },
  { value: "A répondu", tone: "success" },
  { value: "Sans suite", tone: "destructive" },
]

const company = (id: number, name: string, trade: string, city: string, site: string, status: string, foundAt: string): Company => ({
  "@id": `/api/companies/${id}`,
  "@type": "Company",
  id: String(id),
  name,
  trade,
  city,
  site,
  status,
  foundAt,
})

const COMPANIES: Company[] = [
  company(1, "Menuiserie des Trois Vallées", "Menuisier", "Annecy", "https://menuiserie-trois-vallees.example", "A répondu", "2026-12-10"),
  company(2, "Cabinet Vétérinaire du Parc", "Vétérinaire", "Lyon", "https://veterinaire-du-parc.example", "Contactée", "2026-12-09"),
  company(3, "Atelier Couleur Paysage", "Paysagiste", "Nantes", "https://couleur-paysage.example", "Nouvelle", "2026-12-09"),
  company(4, "Plomberie Service Ouest", "Plombier", "Rennes", "", "Nouvelle", "2026-12-08"),
  company(5, "Toilettage Les Pattes Propres", "Toiletteur", "Bordeaux", "https://pattes-propres.example", "Contactée", "2026-12-04"),
  company(6, "Électricité Générale du Midi", "Électricien", "Toulouse", "https://egm-toulouse.example", "Sans suite", "2026-11-28"),
]

function CompanyCard({ row }: RowComponentPropsInterface<Company>) {
  if (!row) return null
  const { name, trade, city, site, status, foundAt } = row.data

  return (
    <article>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base">{name}</h3>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {trade} · {city}
          </p>
        </div>
        <Status options={companyStatuses} value={status} />
      </div>
      <Meta>
        <span className="truncate font-mono">{site ? domain(site) : "Pas de site"}</span>
        <span className="shrink-0 tabular-nums">{foundAt ? `Trouvée le ${date(foundAt)}` : ""}</span>
      </Meta>
    </article>
  )
}

/* ── Déclarations ──────────────────────────────────────────────────────── */

/** Un champ à choix : `options` nomme les groupes des listes, `valueOptions` remplit le menu du formulaire. */
export const select = (label: string, options: Option[]) => {
  const choices = options.map(({ value }) => ({ value, label: value }))
  return { label, type: "select", options: choices, valueOptions: choices }
}

const collections: [string, Entry[]][] = [
  ["showcase_products", PRODUCTS],
  ["showcase_tickets", TICKETS],
  ["showcase_companies", COMPANIES],
]

/** Les données de démonstration, écrites dans le stockage du navigateur. */
export function seedDemoData(): void {
  for (const [path, member] of collections) {
    setInStorage(path, { "@id": path, "@type": "Collection", member, totalItems: member.length })
  }
}

const local = (path: string) => {
  const storage = localStorageRepository({ path })
  return {
    createItem: storage.createItem as never,
    updateItem: storage.updateItem as never,
    removeItem: storage.removeItem as never,
  }
}

/**
 * Les vues d'un enregistrement. Leurs titres sont déclarés : ceux que Resource
 * View déduit du nom (« Create — Tickets ») sont en anglais.
 */
export const recordViews = (record: string, where = "") =>
  ({
    read: { open: "drawer" },
    create: { title: `Créer ${record}${where}` },
    update: { open: "dialog", title: `Modifier ${record}${where}` },
    delete: { title: `Supprimer ${record}${where}` },
  }) as const
const table = layout.table({ label: "Tableau" })

export const productsResource = createViewResource<CatalogProduct>("showcase_products", {
  name: "Produits",
  storage: "local",
  repository: local("showcase_products"),
  form: {
    inputs: {
      name: { label: "Nom", required: true },
      tagline: { label: "Accroche" },
      kind: { label: "Type" },
      site: { label: "Site" },
      status: select("État", productStatuses),
    },
  },
  views: {
    ...recordViews("un produit"),
    list: {
      filters: { inputs: { name: { label: "Chercher un produit" } } },
      layouts: [layout.cards({ label: "Cartes", columns: 3, components: { row: ProductCard } }), table],
      rowActions: ["read", "update", "delete"],
    },
  },
})

export const ticketsResource = createViewResource<Ticket>("showcase_tickets", {
  name: "Tickets",
  storage: "local",
  repository: local("showcase_tickets"),
  form: {
    inputs: {
      reference: { label: "Référence", required: true },
      title: { label: "Titre", required: true },
      project: { label: "Projet" },
      status: select("État", ticketStatuses),
      priority: select("Priorité", priorities),
      updatedAt: { label: "Mis à jour le", type: "date" },
    },
  },
  views: {
    ...recordViews("un ticket"),
    list: {
      filters: { inputs: { title: { label: "Chercher un ticket" } } },
      layouts: [
        layout.cards({ label: "Cartes", columns: 3, groupBy: "status", components: { row: TicketCard } }),
        table,
      ],
      rowActions: ["read", "update", "delete"],
    },
  },
})

export const companiesResource = createViewResource<Company>("showcase_companies", {
  name: "Entreprises",
  storage: "local",
  repository: local("showcase_companies"),
  form: {
    inputs: {
      name: { label: "Raison sociale", required: true },
      trade: { label: "Métier" },
      city: { label: "Ville" },
      site: { label: "Site" },
      status: select("État", companyStatuses),
      foundAt: { label: "Trouvée le", type: "date" },
    },
  },
  views: {
    ...recordViews("une entreprise"),
    list: {
      filters: { inputs: { name: { label: "Chercher une entreprise" } } },
      layouts: [layout.cards({ label: "Cartes", columns: 2, components: { row: CompanyCard } }), table],
      rowActions: ["read", "update", "delete"],
    },
  },
})

/** Les ressources que les démonstrations montrent, à déclarer dans la portée. */
export const demoResources = [productsResource, ticketsResource, companiesResource]

const declaration = `function TicketCard({ row }: RowComponentPropsInterface<Ticket>) {
  const { reference, title, project, status, updatedAt } = row.data
  return (
    <article>
      <p className="flex justify-between">
        <span className="font-mono text-xs">{reference}</span>
        <Status options={ticketStatuses} value={status} />
      </p>
      <h3 className="mt-2 text-sm font-medium">{title}</h3>
      …
    </article>
  )
}

createViewResource<Ticket>("showcase_tickets", {
  name: "Tickets",
  storage: "local",
  form: {
    inputs: {
      reference: { label: "Référence", required: true },
      title: { label: "Titre", required: true },
      status: { label: "État", type: "select", options: ticketStatuses },
    },
  },
  views: {
    list: {
      layouts: [
        layout.cards({ columns: 3, groupBy: "status", components: { row: TicketCard } }),
        layout.table(),
      ],
      rowActions: ["read", "update", "delete"],
    },
    read: { open: "drawer" },
    update: { open: "dialog" },
  },
})`

export function Demo({ label, resource }: { label: string; resource: ViewResource }) {
  return (
    <Example label={label}>
      <ViewResourceContextProvider resource={resource} resourceAction={ActionList.list} scope="design-system" />
    </Example>
  )
}

const scopeCode = `const scope: ScopeInterface = {
  name: "design-system",
  decoratorComponent: createAdminLayout({ logo, logoCollapsed, footerMenu }),
  resources: [...pages],
  menu: [overviewResource, { name: "Tokens", items: tokenPages }, …],
}`

export const listsResource = definePage({
  id: "resource-view-lists",
  name: "Listes et formulaires",
  icon: TableProperties,
  intro:
    "L'implémentation de référence : une ressource déclarée, et Resource View dessine la liste, le détail, les formulaires et la confirmation de suppression, avec les composants de ce système.",
  view: () => (
    <>
      <Section
        title="Un catalogue"
        intro="Les produits de l'agence : une icône, un type, une accroche, l'adresse du site. Ouvrez une carte, modifiez-la, passez au tableau."
      >
        <Demo label="Produits" resource={productsResource} />
      </Section>
      <Section
        title="Un suivi"
        intro="Des tickets regroupés par état : la référence et le titre d'abord, le projet et la date ensuite. Une priorité haute se signale, les autres se taisent."
      >
        <Demo label="Tickets" resource={ticketsResource} />
      </Section>
      <Section
        title="Une prospection"
        intro="Des entreprises trouvées sur le web : le métier et la ville sous le nom, l'état de la prise de contact en regard."
      >
        <Demo label="Entreprises" resource={companiesResource} />
      </Section>
      <Section
        title="Ce qui est déclaré"
        intro="La carte est un composant de la ressource ; le cadre, la sélection et les actions restent ceux de Resource View. Rien ne quitte votre navigateur."
      >
        <CodeBlock>{declaration}</CodeBlock>
      </Section>
    </>
  ),
})

export const adminResource = definePage({
  id: "resource-view-admin",
  name: "Gabarit d'administration",
  icon: LayoutDashboard,
  intro:
    "Ce site est construit sur le gabarit d'administration de Resource View : barre latérale repliable, barre du haut, fil d'Ariane, et barre de navigation en bas sur mobile.",
  view: () => (
    <>
      <Section
        title="Rien d'écrit à la main"
        intro="Chaque page est une ressource ; le menu est celui de la portée."
      >
        <p className="max-w-2xl text-sm text-muted-foreground">
          La barre latérale que vous utilisez est <code className="font-mono">AdminLayout</code>,
          nourrie par le menu ci-dessous. Les produits de l'agence peuvent reprendre le même
          gabarit : ils héritent ainsi des tokens, des composants et de la navigation.
        </p>
        <CodeBlock>{scopeCode}</CodeBlock>
      </Section>
    </>
  ),
})
