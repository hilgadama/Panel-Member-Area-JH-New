export type Strength = 'lemah' | 'sedang' | 'kuat'
export function passwordStrength(v: string): Strength {
  if (v.length < 10) return 'lemah'
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(v)).length
  return v.length >= 12 && kinds >= 3 ? 'kuat' : 'sedang'
}
