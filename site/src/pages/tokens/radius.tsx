import { SquareDashed } from "lucide-react"
import { definePage, Example, MeasuredRadius, Section, useCssVar } from "@/lib/doc"
import { Button } from "@/ui/button"
import { ButtonGroup } from "@/ui/button-group"
import { Input } from "@/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/ui/tabs"

// Les classes, pas `var(--radius-…)` : Tailwind n'écrit la variable d'un thème
// `inline` que si une règle la cite.
const radii: [name: string, className: string, role: string][] = [
  ["radius-sm", "rounded-sm", "Cases à cocher"],
  ["radius-md", "rounded-md", "Badges, onglet dans sa liste"],
  ["radius-lg", "rounded-lg", "Contrôles : boutons, champs, sélecteurs, groupes, onglets"],
  ["radius-xl", "rounded-xl", "Cartes, panneaux"],
]

const themes = { dark: "Sombre", light: "Clair" }

function Base() {
  return <>Tout dérive de --radius ({useCssVar("--radius")}) : changer une valeur change l'ensemble.</>
}

export default definePage({
  id: "tokens-radius",
  name: "Rayons",
  icon: SquareDashed,
  intro:
    "Un rayon de base, les autres en dérivent. Une seule règle pour les contrôles : le rayon de base, à toutes les tailles. Pas de pilule.",
  view: () => (
    <>
      <Section title="Rayons" intro={<Base />}>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {radii.map(([name, className, role]) => (
            <li key={name} className="rounded-xl border border-border bg-card p-4">
              <MeasuredRadius>
                <div className={`size-24 border-2 border-primary bg-primary/10 ${className}`} />
              </MeasuredRadius>
              <p className="mt-1 font-mono text-xs">--{name}</p>
              <p className="text-sm text-muted-foreground">{role}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        title="Contrôles"
        intro="Posés côte à côte, ils ont le même angle. La valeur sous chacun est mesurée sur le composant affiché."
      >
        <Example label="rounded-lg · --radius">
          <div className="flex flex-wrap items-start gap-4">
            {(["xs", "sm", "default", "lg"] as const).map((size) => (
              <MeasuredRadius key={size}>
                <Button size={size}>{size}</Button>
              </MeasuredRadius>
            ))}
            <MeasuredRadius>
              <Input className="w-40" aria-label="Champ" placeholder="Champ" />
            </MeasuredRadius>
            <MeasuredRadius>
              <Select items={themes} defaultValue="dark">
                <SelectTrigger className="w-32" aria-label="Thème">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(themes).map(([value, label]) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </MeasuredRadius>
            <MeasuredRadius target="button">
              <ButtonGroup>
                <Button variant="outline">Jour</Button>
                <Button variant="outline">Semaine</Button>
              </ButtonGroup>
            </MeasuredRadius>
            <Tabs defaultValue="a">
              <MeasuredRadius>
                <TabsList>
                  <TabsTrigger value="a">Un</TabsTrigger>
                  <TabsTrigger value="b">Deux</TabsTrigger>
                </TabsList>
              </MeasuredRadius>
            </Tabs>
          </div>
        </Example>
      </Section>
    </>
  ),
})
