/* Les icônes des produits, lues dans `projects/` à la racine du dépôt : le site
   montre les fichiers publiés, il ne les recopie pas. */
const icons = import.meta.glob<string>("../../../projects/*/icon.svg", {
  eager: true,
  query: "?url",
  import: "default",
})

/** L'URL de `projects/<slug>/icon.svg`. */
export function productIcon(slug: string): string {
  return icons[`../../../projects/${slug}/icon.svg`]
}
