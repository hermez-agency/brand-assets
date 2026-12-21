import { useEffect, useRef, useState, type ReactNode } from "react"
import { createViewResource, type IconType } from "react-resource-view"
import { CopyButton } from "@/ui/chat-markdown"
import { cn } from "@/ui/cn"
import { useDarkMode } from "./theme"

/** Le titre d'une page : un h1 et son chapeau. */
export function PageHeader({ title, intro }: { title: string; intro: ReactNode }) {
  return (
    <header className="mb-10">
      <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{intro}</p>
    </header>
  )
}

/** Un bloc titré, l'unité dont chaque page est faite. */
export function Section({
  title,
  intro,
  children,
}: {
  title: string
  intro?: ReactNode
  children?: ReactNode
}) {
  return (
    <section className="mb-12">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-muted-foreground">{intro}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  )
}

/** Une commande ou un exemple de code. Le bouton « Copier » reste à côté : le code défile sans passer dessous. */
export function CodeBlock({ children, compact = false }: { children: string; compact?: boolean }) {
  return (
    <div className={cn("flex items-start bg-muted/60", compact ? "rounded-md" : "rounded-lg border border-border")}>
      <pre
        tabIndex={0}
        className={cn(
          "min-w-0 flex-1 overflow-x-auto rounded-[inherit] font-mono outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
          compact ? "px-3 py-2 text-xs" : "p-4 text-sm leading-relaxed"
        )}
      >
        <code>{children}</code>
      </pre>
      <div className={cn("shrink-0", compact ? "p-1" : "p-4 pl-2")}>
        <CopyButton text={children} />
      </div>
    </div>
  )
}

/**
 * Les repères de coupe d'une épreuve : la signature du site, réservée aux
 * planches. Le parent doit être en `relative`.
 */
export function CropMarks() {
  return (
    <>
      {(["tl", "tr", "bl", "br"] as const).map((corner) => (
        <span key={corner} aria-hidden className="crop-mark" data-corner={corner} />
      ))}
    </>
  )
}

/** Cadre un exemple vivant, pour qu'il se lise comme quelque chose qui tourne. */
export function Example({
  label,
  children,
  className = "",
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <p className="border-b border-border px-4 py-3 text-sm text-muted-foreground">
        {label}
      </p>
      <div className={`p-6 ${className}`}>{children}</div>
    </div>
  )
}

/**
 * La valeur calculée d'une variable CSS. Les pages de tokens la relisent dans le
 * navigateur plutôt que de la recopier : la feuille de style reste la seule source.
 */
export function useCssVar(name: string): string {
  const [value, setValue] = useState("")
  const [dark] = useDarkMode()

  // Relue à chaque changement de thème : la valeur affichée suit la classe `.dark`.
  useEffect(() => {
    setValue(getComputedStyle(document.documentElement).getPropertyValue(name).trim())
  }, [name, dark])

  return value
}

/** Un élément et, dessous, le rayon que le navigateur lui donne : mesuré, jamais recopié. `target` vise un descendant. */
export function MeasuredRadius({ children, target = ":scope > *" }: { children: ReactNode; target?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [value, setValue] = useState("")

  useEffect(() => {
    const element = ref.current?.querySelector(target)
    if (!element) return
    const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius)
    setValue(`${radius.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} px`)
  }, [target])

  return (
    <div>
      <div ref={ref}>{children}</div>
      <p className="mt-2 font-mono text-xs text-muted-foreground">{value || "…"}</p>
    </div>
  )
}

export interface PageOptions {
  id: string
  name: string
  icon: IconType
  title?: string
  intro: ReactNode
  view: () => ReactNode
}

/**
 * Une page du site : une ressource Resource View dont `components.view` dessine
 * le contenu. Le menu et le routage viennent de la ressource, pas d'un routeur.
 */
export function definePage({ id, name, icon, title, intro, view }: PageOptions) {
  const View = view

  return createViewResource(id, {
    name,
    icon,
    // Une page se lit : rien à créer, la palette de commandes ne le propose pas.
    permissions: { create: false, update: false, delete: false },
    components: {
      view: () => (
        <>
          <PageHeader title={title ?? name} intro={intro} />
          <View />
        </>
      ),
    },
  })
}
