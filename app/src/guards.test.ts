import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) return files(p)
    return /\.(tsx?|css)$/.test(n) && !/\.test\./.test(n) && !n.endsWith('theme.css') ? [p] : []
  })
}
const src = files(join(__dirname))
const read = (p: string) => readFileSync(p, 'utf8')

describe('aturan desain', () => {
  it('tidak memakai kata "Anda" di kode sumber', () => {
    const bad = src.filter((p) => /\bAnda\b/.test(read(p)))
    expect(bad).toEqual([])
  })
  it('tidak memakai warna heksa mentah di kelas Tailwind', () => {
    const bad = src.filter((p) => /\[#[0-9a-fA-F]{3,8}\]/.test(read(p)))
    expect(bad).toEqual([])
  })
  it('tidak memakai ukuran teks atau padding piksel mentah di kelas Tailwind', () => {
    const bad = src.filter((p) => /\b(text|p[xytblr]?|m[xytblr]?|gap)-\[\d+(px|rem)\]/.test(read(p)))
    expect(bad).toEqual([])
  })
})
