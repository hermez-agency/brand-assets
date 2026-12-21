import { BookOpen, Component, Fingerprint, LayoutTemplate, Palette, Server } from "lucide-react"
import type { ScopeMenuEntry } from "react-resource-view"
import { componentResources } from "./components"
import chatResource from "./components/chat"
import bloggingResource from "./guides/blogging"
import illustrationsResource from "./guides/illustrations"
import logoHermez from "./identity/logo-hermez"
import landingResource from "./examples/landing"
import notFoundResource from "./not-found"
import overviewResource from "./overview"
import registryResource from "./registry"
import { adminResource, demoResources, listsResource } from "./resource-view"
import { viewDemoResources, viewsResource } from "./resource-view-views"
import brandColors from "./tokens/brand-colors"
import colors from "./tokens/colors"
import motion from "./tokens/motion"
import radius from "./tokens/radius"
import shadows from "./tokens/shadows"
import spacing from "./tokens/spacing"
import typography from "./tokens/typography"

const tokenResources = [colors, brandColors, typography, spacing, radius, shadows, motion]
const identityResources = [logoHermez]
const guideResources = [bloggingResource, illustrationsResource]
const kitResources = [chatResource]
const implementationResources = [listsResource, viewsResource, adminResource]
const exampleResources = [landingResource]

/** Toutes les pages du site, dans l'ordre du menu. */
export const pages = [
  overviewResource,
  registryResource,
  ...tokenResources,
  ...identityResources,
  ...guideResources,
  ...componentResources,
  ...kitResources,
  ...implementationResources,
  ...exampleResources,
]

/** Les ressources que le site sait afficher : les pages, celles que les démos montrent, la page introuvable. */
export const resources = [...pages, ...demoResources, ...viewDemoResources, notFoundResource]

export const menu: ScopeMenuEntry[] = [
  overviewResource,
  registryResource,
  { name: "Tokens", icon: Palette, items: tokenResources },
  { name: "Identité", icon: Fingerprint, items: identityResources },
  { name: "Guides", icon: BookOpen, items: guideResources },
  { name: "Composants", icon: Component, items: [...componentResources, ...kitResources] },
  { name: "Resource View", icon: Server, items: implementationResources },
  { name: "Exemples", icon: LayoutTemplate, items: exampleResources },
]

export { notFoundResource, overviewResource }
