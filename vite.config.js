import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the site at theguitarguy.github.io/wedding-site/
  base: '/wedding-site/',
})
