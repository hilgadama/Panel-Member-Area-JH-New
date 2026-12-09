import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

/** Build bundle.js design system Jagoan UI: satu skrip IIFE, React dan ReactDOM dari window (dimuat halaman). */
const shim = fileURLToPath(new URL('./scripts/jsx-shim.ts', import.meta.url))
export default defineConfig({
  resolve: { alias: [{ find: /^react\/jsx-(dev-)?runtime$/, replacement: shim }] },
  esbuild: { jsx: 'automatic' },
  define: { 'process.env.NODE_ENV': '"production"' },
  build: {
    outDir: 'dist-dsbundle',
    emptyOutDir: true,
    minify: true,
    lib: { entry: 'scripts/ds-bundle.tsx', formats: ['iife'], name: 'JagoanUIBundle', fileName: () => 'bundle.js' },
    rollupOptions: {
      external: ['react', 'react-dom'],
      output: { globals: { react: 'React', 'react-dom': 'ReactDOM' } },
    },
  },
})
