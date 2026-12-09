// Membuat kartu preview komponen Jagoan UI (design-system/project/components/<Nama>/preview.html)
// langsung dari komponen React yang dipakai app, supaya tampilan di design system selalu sama dengan produk.
// Jalankan: npm run ds:previews
import '../src/styles/index.css'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { previews, type Preview } from './ds-examples'

const html = (p: Preview, markup: string) => `<!-- @dsCard group="${p.group}" height=${p.height} -->
<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.name} · Jagoan UI</title>
<link rel="stylesheet" href="../bundle.css">
</head>
<body class="bg-canvas p-6 text-ink">
<div id="root">${markup}</div>
<script>
  // Di halaman design system bundle.js (window.JagoanUI) sudah dimuat: ganti HTML statis dengan komponen hidup.
  var ui = window.JagoanUI
  if (ui && ui.Examples && window.ReactDOM) ReactDOM.createRoot(document.getElementById('root')).render(ui.Examples.render(${JSON.stringify(p.name)}))
</script>
</body>
</html>
`

const [outDir] = process.argv.slice(2)
if (!outDir) throw new Error('Pakai: node dist-ds/ds-previews.js <folder components>')
const here = dirname(fileURLToPath(import.meta.url))
const css = readdirSync(join(here, 'assets')).find((f) => f.endsWith('.css'))
if (!css) throw new Error('CSS hasil build tidak ditemukan')
mkdirSync(outDir, { recursive: true })
// bundle.css: nama yang otomatis dimuat halaman Jagoan UI di claude.ai sebelum tiap preview.
copyFileSync(join(here, 'assets', css), join(outDir, 'bundle.css'))
rmSync(join(outDir, 'jagoan-ui.css'), { force: true })

// bundle.js (dari vite.dsbundle.config.ts) diberi header yang dibaca halaman design system, plus index.d.ts untuk props.
const bundle = readFileSync(join(here, '..', 'dist-dsbundle', 'bundle.js'), 'utf8')
if (/<\/script|<!--/i.test(bundle)) throw new Error('bundle.js berisi </script atau <!--')
const header = { format: 4, namespace: 'JagoanUI', components: previews.map((p) => ({ name: p.name })) }
writeFileSync(join(outDir, 'bundle.js'), `/* @ds-bundle: ${JSON.stringify(header)} */\n${bundle}`)
copyFileSync(join(here, '..', 'scripts', 'ds-index.d.ts'), join(outDir, 'index.d.ts'))

// Panduan per komponen (components/<Nama>/README.md) diambil dari bagian "## Komponen" di README utama,
// satu sub-bagian "### <Nama> …" per komponen, supaya keduanya tidak pernah berbeda.
const readmePath = join(outDir, '..', 'README.md')
const guides = new Map<string, string>()
if (existsSync(readmePath)) {
  const section = readFileSync(readmePath, 'utf8').split(/^## Komponen\s*$/m)[1]?.split(/^## /m)[0] ?? ''
  for (const part of section.split(/^### /m).slice(1)) {
    const [heading, ...rest] = part.split('\n')
    guides.set(heading.trim().split(/\s+/)[0], `# ${heading.trim()}\n\n${rest.join('\n').trim()}\n`)
  }
}
for (const p of previews) {
  const markup = renderToStaticMarkup(<MemoryRouter>{p.body}</MemoryRouter>)
  mkdirSync(join(outDir, p.name), { recursive: true })
  writeFileSync(join(outDir, p.name, 'preview.html'), html(p, markup))
  const guide = guides.get(p.name)
  if (guide) writeFileSync(join(outDir, p.name, 'README.md'), guide)
  else console.warn(`Tidak ada panduan "### ${p.name}" di README.md`)
}
console.log(`${previews.length} preview komponen ditulis ke ${outDir}`)
