import type { Plan } from '../pages/planCards'

/** Paket server game (data contoh). Nanti diambil dari katalog server. */
export const GAME_PLANS: Plan[] = [
  { name: 'Game S', spec: '2 vCPU · 4 GB RAM · sampai 10 pemain', price: 75000 },
  { name: 'Game M', spec: '4 vCPU · 8 GB RAM · sampai 40 pemain', price: 145000 },
  { name: 'Game L', spec: '8 vCPU · 16 GB RAM · sampai 100 pemain', price: 275000 },
]
