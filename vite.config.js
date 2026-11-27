import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { rmSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

// public/peeker.png is a local-only image for the dev server. Vite copies everything in public/
// into the build, so delete it from dist so it can never be deployed.
const keepLocalOnly = () => ({
  name: 'keep-local-only',
  apply: 'build',
  closeBundle() {
    rmSync(fileURLToPath(new URL('./dist/peeker.png', import.meta.url)), { force: true })
  },
})

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), keepLocalOnly()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
})
