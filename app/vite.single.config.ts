import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Build untuk versi satu file HTML (lihat scripts/inline-html.mjs): semua aset digabung ke satu berkas JS dan CSS,
 *  font ditanam sebagai data, dan router memakai alamat # agar bisa dibuka langsung dari file tanpa server. */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  define: { 'import.meta.env.VITE_HASH_ROUTER': JSON.stringify('1') },
  build: {
    outDir: 'dist-html',
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
