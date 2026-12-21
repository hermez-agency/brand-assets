import { ActionList } from "react-data-form"
import { parseLink, type ViewResource, type ViewResourceContextParams } from "react-resource-view"

/** Une vue que le site sait dessiner : une ressource déclarée, et une action qu'elle a et qu'elle permet. */
function exists({ resourceId, resourceAction = ActionList.list }: ViewResourceContextParams, resources: ViewResource[]) {
  const resource = resources.find((item) => item["@id"] === resourceId)
  if (!resource) return false
  const permissions = resource.permissions as Record<string, unknown> | undefined
  return resourceAction in resource.views && permissions?.[resourceAction] !== false
}

/**
 * La vue que l'adresse demande : l'accueil quand elle n'en nomme aucune, la page
 * introuvable quand elle en nomme une que le site n'a pas. Resource View lève une
 * erreur sur une ressource ou une action inconnue, et l'écran resterait vide.
 */
export function readRoute(
  search: string,
  resources: ViewResource[],
  { home, notFound }: { home: ViewResource; notFound: ViewResource }
): ViewResourceContextParams {
  const show = (resource: ViewResource) => ({
    resourceId: resource["@id"] as string,
    resourceAction: ActionList.list,
  })

  const params = parseLink(search)
  if (!params.resourceId) return show(home)
  const views = params.childViewResource ? [params, params.childViewResource] : [params]
  return views.every((view) => exists(view, resources)) ? params : show(notFound)
}
