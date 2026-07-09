import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The `base` is set to the repository name so that asset URLs resolve
// correctly when the site is served from GitHub Pages at
// https://<user>.github.io/chai-risk-categorization-tool/
// It falls back to '/' for local dev and other hosts.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE ?? '/chai-risk-categorization-tool/',
})
