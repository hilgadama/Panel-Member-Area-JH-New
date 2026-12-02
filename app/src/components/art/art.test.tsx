import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Illustration } from './Illustration'

describe('Illustration', () => {
  it.each(['hosting', 'domain', 'vps', 'ai', 'kosong'] as const)('merender SVG dekoratif untuk %s', (kind) => {
    const { container } = render(<Illustration kind={kind} />)
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg?.querySelectorAll('rect,path,circle').length).toBeGreaterThan(5)
  })
})
