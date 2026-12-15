import { useSyncExternalStore } from "react"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/ui/button"

/*
 * Le thème du site : clair par défaut, sombre sur demande. Le choix est une
 * classe `.dark` sur `<html>`, gardée dans le navigateur d'une page à l'autre ;
 * il ne suit pas le réglage du système.
 */
const KEY = "hermez-theme"
const listeners = new Set<() => void>()

function stored(): boolean {
  try {
    return localStorage.getItem(KEY) === "dark"
  } catch {
    return false
  }
}

const isDark = () => document.documentElement.classList.contains("dark")

export function setDark(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark)
  try {
    localStorage.setItem(KEY, dark ? "dark" : "light")
  } catch {
    // Stockage refusé : le choix ne vaut que pour la page.
  }
  listeners.forEach((listener) => listener())
}

/** À l'ouverture de la page, avant le premier rendu. */
export function applyStoredTheme() {
  document.documentElement.classList.toggle("dark", stored())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useDarkMode() {
  const dark = useSyncExternalStore(subscribe, isDark)
  return [dark, setDark] as const
}

/** Le bouton de la barre du haut. */
export function ThemeToggle() {
  const [dark] = useDarkMode()
  const label = dark ? "Thème clair" : "Thème sombre"

  return (
    <Button variant="ghost" size="icon-sm" aria-label={label} title={label} onClick={() => setDark(!dark)}>
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}
