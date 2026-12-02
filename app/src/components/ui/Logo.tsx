import { useTheme } from '../../theme/ThemeProvider'
import light from '../../assets/jagoan-hosting-logo.webp'
import dark from '../../assets/jagoan-hosting-logo-dark-bg.webp'
import mark from '../../assets/jagoan-hosting-mark.webp'

export function Logo({ variant = 'light', className = 'h-7 w-auto' }: { variant?: 'light' | 'dark' | 'mark'; className?: string }) {
  const src = variant === 'mark' ? mark : variant === 'dark' ? dark : light
  return <img src={src} alt="Jagoan Hosting" className={className} />
}

/** Logo yang berganti sendiri mengikuti tema efektif (terang/gelap). */
export function ThemedLogo({ className = 'h-7 w-auto' }: { className?: string }) {
  const { effective } = useTheme()
  return <Logo variant={effective === 'dark' ? 'dark' : 'light'} className={className} />
}
