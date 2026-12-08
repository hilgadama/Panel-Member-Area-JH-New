import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

type Tok = { name: string; value: string | { light: string; dark: string } }
const tokens: Tok[] = JSON.parse(readFileSync(join(__dirname, '../../../design-system/project/tokens.json'), 'utf8')).color.tokens

type RGBA = [number, number, number, number]
const parse = (hex: string): RGBA => {
  const h = hex.replace('#', '')
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16)
  return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1]
}
function color(name: string, theme: 'light' | 'dark'): RGBA {
  const t = tokens.find((x) => x.name === name)
  if (!t) throw new Error(`token ${name} belum ada`)
  return parse(typeof t.value === 'string' ? t.value : t.value[theme])
}
/** Memadukan warna beralfa di atas latar buram. */
const over = (fg: RGBA, bg: RGBA): RGBA => [0, 1, 2].map((i) => Math.round(fg[3] * fg[i] + (1 - fg[3]) * bg[i])).concat(1) as RGBA
const lum = ([r, g, b]: RGBA) => {
  const f = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}
const ratio = (a: RGBA, b: RGBA) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }

describe.each(['light', 'dark'] as const)('kontras sidebar (%s)', (theme) => {
  const side = color('sidebar', theme)
  const states = { biasa: side, hover: over(color('sidebar-hover', theme), side), aktif: over(color('sidebar-active', theme), side), 'anak aktif': over(color('sidebar-child', theme), side) }
  it.each(Object.entries(states))('teks sidebar-ink terbaca di keadaan %s (>= 4.5)', (_n, bg) => {
    expect(ratio(color('sidebar-ink', theme), bg)).toBeGreaterThanOrEqual(4.5)
  })
  it('sidebar-muted terbaca di sidebar (>= 4.5)', () => {
    expect(ratio(color('sidebar-muted', theme), side)).toBeGreaterThanOrEqual(4.5)
  })
  it('rail lebih gelap daripada menu kedua', () => {
    expect(lum(side)).toBeLessThan(lum(color('sidebar-sub', theme)))
  })
  it('kartu gelap: teks terbaca (>= 7)', () => {
    expect(ratio(color('on-card-dark', theme), color('card-dark', theme))).toBeGreaterThanOrEqual(7)
  })
  it.each(['peach', 'cream', 'mint', 'sky'])('ink terbaca di tint-%s (>= 4.5)', (t) => {
    expect(ratio(color('ink', theme), color(`tint-${t}`, theme))).toBeGreaterThanOrEqual(4.5)
  })
})
