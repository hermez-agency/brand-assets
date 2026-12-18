import { addTrans } from "react-mini-i18n"

/*
 * Les libellés de Resource View que ce site montre, en français. Le paquet
 * parle anglais et ne livre pas de dictionnaire : seuls les messages visibles
 * dans les démonstrations sont traduits ici, pas les 141 du paquet.
 */
const fr: Record<string, string> = {
  Actions: "Actions",
  Activity: "Activité",
  Apply: "Appliquer",
  "Back to the list": "Retour à la liste",
  Cancel: "Annuler",
  "Clear the filters": "Effacer les filtres",
  "Clear the search": "Effacer la recherche",
  Collapse: "Replier",
  "Collapse all": "Tout replier",
  Continue: "Continuer",
  Create: "Créer",
  Delete: "Supprimer",
  Deleted: "Supprimé",
  Expand: "Déplier",
  "Expand all": "Tout déplier",
  "Group by": "Grouper par",
  Next: "Suivant",
  "Narrow the range": "Resserrer la période",
  "No date": "Sans date",
  None: "Aucun",
  "No data yet": "Pas encore de données",
  "No grouping": "Sans regroupement",
  "No results": "Aucun résultat",
  "No value": "Sans valeur",
  "Nothing matched your search. Try different criteria, or come back later.":
    "Rien ne correspond à cette recherche. Essayez d'autres critères.",
  "Nothing selected": "Rien de sélectionné",
  "Open in full page": "Ouvrir en pleine page",
  "Pick an item from the list to see its details": "Choisissez une ligne pour voir son détail",
  Previous: "Précédent",
  Properties: "Propriétés",
  Records: "Enregistrements",
  "Reset to default": "Rétablir",
  Save: "Enregistrer",
  Saved: "Enregistré",
  "Saving…": "Enregistrement…",
  Search: "Rechercher",
  "Shown fields": "Champs affichés",
  Today: "Aujourd'hui",
  Unassigned: "Non attribué",
  "Widen the range": "Élargir la période",
  Yesterday: "Hier",
  "This cannot be undone.": "Cette action est définitive.",
  Edit: "Modifier",
  "View details": "Voir le détail",
  "Your changes have been saved": "Vos modifications sont enregistrées",
  false: "Non",
  true: "Oui",
  // Le calendrier et la chronologie.
  Day: "Jour",
  Week: "Semaine",
  Month: "Mois",
  Monday: "Lundi",
  Tuesday: "Mardi",
  Wednesday: "Mercredi",
  Thursday: "Jeudi",
  Friday: "Vendredi",
  Saturday: "Samedi",
  Sunday: "Dimanche",
  // Les boutons d'action : le paquet traduit le nom de l'action, en minuscules.
  create: "créer",
  delete: "supprimer",
  read: "voir",
  update: "modifier",
  "{{count}} days": "{{count}} jours",
  "{{count}} entries over the period": "{{count}} tickets sur la période",
  "{{count}} rows": "{{count}} lignes",
  "No entries to show over this period.": "Rien à montrer sur cette période.",
  "{{count}} selected": "{{count}} sélectionnés",
  "{{start}}–{{end}} of {{total}}": "{{start}}–{{end}} sur {{total}}",
}

export function applyFrench() {
  for (const [key, value] of Object.entries(fr)) addTrans(key, value)
}
