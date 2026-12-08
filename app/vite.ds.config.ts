import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Build script pembuat preview komponen design system (scripts/ds-previews.tsx) untuk dijalankan di Node.
 *  CSS app ikut dikeluarkan (font ditanam) dan disalin ke design system sebagai jagoan-ui.css. */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    ssr: 'scripts/ds-previews.tsx',
    outDir: 'dist-ds',
    emptyOutDir: true,
    ssrEmitAssets: true,
    cssCodeSplit: false,
    assetsInlineLimit: 100_000_000,
  },
})
