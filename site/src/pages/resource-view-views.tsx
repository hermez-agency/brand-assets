import { Rows3 } from "lucide-react"
import { createViewResource, layout, type Layout } from "react-resource-view"
import { CodeBlock, definePage, Section } from "@/lib/doc"
import { Demo, priorities, select, TicketCard, TICKETS, ticketStatuses, type Ticket } from "./resource-view"

/*
 * Les vues de base de Resource View, une par une, sur les mêmes tickets : ce
 * que le thème habille dès qu'un produit de l'agence déclare une ressource.
 * Chaque démonstration est une ressource à part, avec une seule mise en page
 * (le choix d'une mise en page vit dans l'URL, il se partagerait sinon entre
 * les démonstrations) et sa propre copie des tickets dans le navigateur.
 */

const form = {
  inputs: {
    reference: { label: "Référence", required: true },
    title: { label: "Titre", required: true },
    project: { label: "Projet" },
    status: select("État", ticketStatuses),
    priority: select("Priorité", priorities),
    startedAt: { label: "Commencé le", type: "date" },
    updatedAt: { label: "Mis à jour le", type: "date" },
  },
}

/*
 * Les dates suivent le jour de la visite : le calendrier et la chronologie
 * s'ouvrent sur aujourd'hui, les tickets doivent s'y trouver. Le dernier mis à
 * jour l'est aujourd'hui, les autres remontent de deux jours en deux jours.
 */
const iso = (daysAgo: number) => {
  const value = new Date()
  value.setDate(value.getDate() - daysAgo)
  return value.toISOString().slice(0, 10)
}

const recent = (): Ticket[] =>
  TICKETS.map((ticket, index) => ({
    ...ticket,
    startedAt: iso(index * 2 + 2 + (index % 3)),
    updatedAt: iso(index * 2),
  }))

const row = { components: { row: TicketCard } }

const view = (id: string, name: string, shown: Layout<Ticket, never>) =>
  createViewResource<Ticket>(`showcase_view_${id}`, {
    name,
    storage: { type: "local", seed: recent },
    titleField: "title",
    form,
    views: {
      read: { open: "drawer" },
      update: { open: "dialog" },
      list: {
        filters: { inputs: { title: { label: "Chercher un ticket" } } },
        layouts: [shown as never],
        rowActions: ["read", "update", "delete"],
      },
    },
  })

const tableView = view(
  "table",
  "Tableau",
  layout.table<Ticket>({ fields: ["reference", "title", "status", "updatedAt"], stickyActions: false }) as never
)
const itemsView = view("items", "Liste", layout.items(row) as never)
const boardView = view("board", "Kanban", layout.board<Ticket>({ groupBy: "status", titleField: "title", ...row }) as never)
const splitView = view("split", "Maître-détail", layout.split(row) as never)
const calendarView = view(
  "calendar",
  "Calendrier",
  layout.calendar<Ticket>({ dateField: "updatedAt", titleField: "title", mode: "month" }) as never
)
const timelineView = view(
  "timeline",
  "Chronologie",
  layout.timeline<Ticket>({
    startField: "startedAt",
    endField: "updatedAt",
    titleField: "title",
    groupBy: "project",
    groupsLabel: "Projets",
    statusField: "status",
  }) as never
)
const feedView = view(
  "feed",
  "Journal",
  layout.feed<Ticket>({ dateField: "updatedAt", titleField: "title", descriptionField: "project", typeField: "status" }) as never
)
const chartView = view(
  "chart",
  "Graphique",
  layout.chart<Ticket>({ groupBy: "status", title: "Tickets par état", valueLabel: "Tickets" }) as never
)

/** Les ressources des démonstrations, à déclarer dans la portée. */
export const viewDemoResources = [
  tableView,
  itemsView,
  boardView,
  splitView,
  calendarView,
  timelineView,
  feedView,
  chartView,
]

const declaration = `views: {
  list: {
    layouts: [
      layout.table({ fields: ["reference", "title", "status"] }),
      layout.items(),
      layout.board({ groupBy: "status" }),
      layout.split(),
      layout.calendar({ dateField: "updatedAt" }),
      layout.timeline({ startField: "startedAt", endField: "updatedAt", groupBy: "project" }),
      layout.feed({ dateField: "updatedAt" }),
      layout.chart({ groupBy: "status" }),
    ],
  },
  read: { open: "drawer" },
  update: { open: "dialog" },
}`

export const viewsResource = definePage({
  id: "resource-view-views",
  name: "Vues de base",
  icon: Rows3,
  intro:
    "Les mises en page que Resource View sait dessiner d'une même ressource, habillées par ce thème. Les mêmes tickets partout : seule la déclaration change.",
  view: () => (
    <>
      <Section
        title="Tableau"
        intro="La vue par défaut d'un back-office : une ligne par enregistrement, des colonnes triables, les actions au bout de la ligne."
      >
        <Demo label="layout.table()" resource={tableView} />
      </Section>
      <Section title="Liste" intro="La même chose sans colonnes : un enregistrement par ligne, pour les écrans étroits et les listes courtes.">
        <Demo label="layout.items()" resource={itemsView} />
      </Section>
      <Section
        title="Kanban"
        intro="Une colonne par état. Une carte se glisse d'une colonne à l'autre, et s'ouvre dans le panneau de lecture."
      >
        <Demo label="layout.board()" resource={boardView} />
      </Section>
      <Section title="Maître-détail" intro="La liste à gauche, l'enregistrement choisi à droite : on parcourt sans quitter la page.">
        <Demo label="layout.split()" resource={splitView} />
      </Section>
      <Section title="Calendrier" intro="Les tickets posés sur leur date de mise à jour, au mois, à la semaine ou au jour.">
        <Demo label="layout.calendar()" resource={calendarView} />
      </Section>
      <Section title="Chronologie" intro="Une barre par ticket, du début du travail à sa dernière mise à jour, rangée par projet.">
        <Demo label="layout.timeline()" resource={timelineView} />
      </Section>
      <Section title="Journal" intro="Les tickets comme des événements, jour par jour, du plus récent au plus ancien.">
        <Demo label="layout.feed()" resource={feedView} />
      </Section>
      <Section title="Graphique" intro="Les chiffres de la liste : le compte des tickets par état, dans la palette de données du thème.">
        <Demo label="layout.chart()" resource={chartView} />
      </Section>
      <Section
        title="Lecture, création, modification"
        intro="Chaque démonstration ouvre aussi les trois vues d'un enregistrement : la lecture dans un panneau, la modification et la création dans une fenêtre. Le bouton d'une ligne ou « Créer » suffit."
      >
        <CodeBlock>{declaration}</CodeBlock>
      </Section>
      <Section
        title="Ce qui manque ici"
        intro="L'arbre, la carte, la galerie et les panneaux côte à côte demandent d'autres données (un parent, des coordonnées, une image). Ils prennent les mêmes tokens."
      />
    </>
  ),
})
