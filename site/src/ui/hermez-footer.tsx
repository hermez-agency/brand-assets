import * as React from "react"

import { cn } from "@/ui/cn"

/**
 * Le pied de page des produits Hermez : la signature « A Hermez product »,
 * en anglais, qui renvoie vers hermez.dev, et l'emplacement des mentions
 * légales. Le texte, la typographie et le lien sont fixés ici ; `legal` reçoit
 * le lien des mentions légales du produit (un `<a>` ou le `Link` du routeur),
 * et n'apparaît pas sans lui.
 */
function HermezFooter({
  legal,
  className,
  ...props
}: Omit<React.ComponentProps<"footer">, "children"> & { legal?: React.ReactNode }) {
  return (
    <footer
      data-slot="hermez-footer"
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border px-6 py-4 text-sm text-muted-foreground",
        className
      )}
      {...props}
    >
      <a
        href="https://hermez.dev"
        className="font-heading font-medium text-foreground underline-offset-4 hover:underline"
      >
        A Hermez product
      </a>
      {legal && <span className="[&_a]:underline-offset-4 [&_a:hover]:text-foreground [&_a:hover]:underline">{legal}</span>}
    </footer>
  )
}

export { HermezFooter }
