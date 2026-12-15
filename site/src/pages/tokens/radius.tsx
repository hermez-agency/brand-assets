import { SquareDashed } from "lucide-react"
import { definePage, Section, useCssVar } from "@/lib/doc"

const radii: [string, string][] = [
  ["radius-sm", "Cases à cocher, pastilles"],
  ["radius-md", "Champs, éléments de liste"],
  ["radius-lg", "Cartes, panneaux"],
  ["radius-xl", "Fenêtres, grands conteneurs"],
]

function Radius({ name, role }: { name: string; role: string }) {
  const base = useCssVar("--radius")

  return (
    <li className="rounded-xl border border-border bg-card p-4">
      <div
        className="size-24 border-2 border-primary bg-primary/10"
        style={{ borderRadius: `var(--${name})` }}
      />
      <p className="mt-3 font-mono text-xs">--{name}</p>
      <p className="text-sm text-muted-foreground">{role}</p>
      {name === "radius-lg" && base && (
        <p className="text-xs text-muted-foreground">= --radius, soit {base}</p>
      )}
    </li>
  )
}

export default definePage({
  id: "tokens-radius",
  name: "Rayons",
  icon: SquareDashed,
  intro:
    "Un rayon de base, quatre dérivés. Les boutons prennent un rayon par taille, les badges celui des petites surfaces : pas de pilule.",
  view: () => (
    <>
      <Section title="Rayons" intro="Tout dérive de --radius : changer une valeur change l'ensemble.">
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {radii.map(([name, role]) => (
            <Radius key={name} name={name} role={role} />
          ))}
        </ul>
      </Section>

      <Section title="Boutons" intro="Un rayon par taille, dérivé de --radius : 6 px pour xs et sm, 8 px pour default et lg.">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
          <span className="h-6 w-16 rounded-[calc(var(--radius)*0.5)] bg-secondary" />
          <span className="h-8 w-20 rounded-[calc(var(--radius)*0.5)] bg-secondary" />
          <span className="h-9 w-24 rounded-[calc(var(--radius)*0.667)] bg-primary" />
          <span className="h-10 w-28 rounded-[calc(var(--radius)*0.667)] bg-primary" />
          <span className="font-mono text-xs text-muted-foreground">calc(var(--radius) * 0.5 | 0.667)</span>
        </div>
      </Section>
    </>
  ),
})
