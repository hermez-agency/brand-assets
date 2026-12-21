import { FileQuestion } from "lucide-react"
import { ActionList } from "react-data-form"
import { generateLinkByResource, Link } from "react-resource-view"
import { definePage } from "@/lib/doc"
import { buttonVariants } from "@/ui/button"
import overviewResource from "./overview"

/** Ce que montre une adresse inconnue (`src/lib/route.ts`). Hors du menu : on y arrive, on n'y va pas. */
export default definePage({
  id: "page-introuvable",
  name: "Page introuvable",
  icon: FileQuestion,
  title: "Cette page n'existe pas",
  intro: "L'adresse ne correspond à aucune page du site : elle a pu changer de nom, ou contenir une faute de frappe.",
  view: () => (
    <Link
      to={generateLinkByResource({ resource: overviewResource, resourceAction: ActionList.list })}
      className={buttonVariants()}
    >
      Retour à la vue d'ensemble
    </Link>
  ),
})
