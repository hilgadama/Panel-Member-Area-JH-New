// Menggabungkan hasil `vite build --config vite.single.config.ts` menjadi satu file HTML
// yang bisa dibuka langsung di browser (klik dua kali), tanpa server dan tanpa koneksi ke folder lain.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = 'dist-html'
let html = readFileSync(join(dir, 'index.html'), 'utf8')

html = html.replace(/<link rel="icon" type="([^"]+)" href="\.\/([^"]+)"\s*\/?>/g, (_, type, file) => `<link rel="icon" type="${type}" href="data:${type};base64,${readFileSync(join(dir, file)).toString('base64')}" />`)
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, file) => `<style>${readFileSync(join(dir, file), 'utf8')}</style>`)
html = html.replace(/<script type="module" crossorigin src="\.\/([^"]+)"><\/script>/g, (_, file) => {
  const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', gif: 'image/gif' }
  const js = readFileSync(join(dir, file), 'utf8')
    // Gambar yang juga dipakai index.html (mis. logo) dikeluarkan Vite sebagai file terpisah; tanam sebagai data.
    .replace(/new URL\(`([^`]+\.(webp|png|jpe?g|svg|gif))`,\s*import\.meta\.url\)\.href/g, (_, name, ext) => JSON.stringify(`data:${MIME[ext]};base64,${readFileSync(join(dir, 'assets', name)).toString('base64')}`))
    .replace(/<\/script/gi, '<\\/script')
  return `<script type="module">${js}</script>`
})

if (/(src|href)="\.\/assets\//.test(html)) throw new Error('Masih ada aset yang belum tertanam di HTML')
const out = join(dir, 'Panel-Jagoan-Hosting.html')
writeFileSync(out, html)
console.log(`Selesai: ${out} (${(html.length / 1024 / 1024).toFixed(2)} MB)`)
