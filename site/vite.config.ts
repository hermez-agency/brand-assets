import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"

// GitHub Pages sert le site sous /<dépôt>/ ; le workflow fixe SITE_BASE.
export default defineConfig({
  base: process.env.SITE_BASE ?? "/",
  plugins: [react(), tailwindcss()],
  // Les pages montrent les icônes de `../projects`, hors de la racine du site.
  server: { fs: { allow: [".."] } },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    dedupe: ["react", "react-dom"],
  },
})
