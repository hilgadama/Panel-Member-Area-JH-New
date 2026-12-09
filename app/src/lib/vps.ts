import type { Plan } from '../pages/planCards'
import { GAME_PLANS } from './game'

export type VpsProductName = 'Cloud VPS KVM' | 'VPS Managed' | 'VPS Windows'
export const VPS_PRODUCTS: { id: string; name: VpsProductName; text: string; plans: Plan[] }[] = [
  { id: 'kvm', name: 'Cloud VPS KVM', text: 'Akses root penuh, kamu atur sendiri server-nya.', plans: [
    { name: 'KVM 1', spec: '1 vCPU · 2 GB RAM · 40 GB NVMe', price: 85000 }, { name: 'KVM 2', spec: '2 vCPU · 4 GB RAM · 80 GB NVMe', price: 165000 }, { name: 'KVM 4', spec: '4 vCPU · 8 GB RAM · 160 GB NVMe', price: 325000 } ] },
  { id: 'managed', name: 'VPS Managed', text: 'Server dikelola tim kami: update, keamanan, dan pemantauan.', plans: [
    { name: 'Managed S', spec: '2 vCPU · 4 GB RAM · 80 GB NVMe', price: 295000 }, { name: 'Managed M', spec: '4 vCPU · 8 GB RAM · 160 GB NVMe', price: 495000 }, { name: 'Managed L', spec: '8 vCPU · 16 GB RAM · 320 GB NVMe', price: 895000 } ] },
  { id: 'windows', name: 'VPS Windows', text: 'Windows Server siap pakai lewat Remote Desktop.', plans: [
    { name: 'Windows 1', spec: '2 vCPU · 4 GB RAM · 80 GB NVMe', price: 225000 }, { name: 'Windows 2', spec: '4 vCPU · 8 GB RAM · 160 GB NVMe', price: 395000 }, { name: 'Windows 4', spec: '8 vCPU · 16 GB RAM · 320 GB NVMe', price: 745000 } ] },
]
/** Server game tampil di menu VPS, jadi katalognya ikut dicari di sini. */
export const plansOf = (product: VpsProductName | 'Server Game'): Plan[] => (product === 'Server Game' ? GAME_PLANS : VPS_PRODUCTS.find((p) => p.name === product)?.plans ?? [])
export const planPrice = (product: VpsProductName | 'Server Game', plan: string) => plansOf(product).find((x) => x.name === plan)?.price ?? 0
export const OS_TEMPLATES: Record<'linux' | 'windows', string[]> = {
  linux: ['Ubuntu 24.04', 'Debian 12', 'AlmaLinux 9'], windows: ['Windows Server 2022', 'Windows Server 2019'],
}
export const SNAPSHOT_LIMIT = 3
const IPV4_CIDR = /^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)(\/([0-9]|[12]\d|3[0-2]))?$/
export function validateRule(protocol: string, port: string, source: string): { port?: string; source?: string } {
  const e: { port?: string; source?: string } = {}
  if (protocol !== 'ICMP') {
    const n = Number(port)
    if (!/^\d+$/.test(port.trim()) || n < 1 || n > 65535) e.port = 'Port harus angka 1 sampai 65535.'
  }
  if (!IPV4_CIDR.test(source.trim())) e.source = 'Isi sumber berupa IP atau CIDR, contoh 203.0.113.0/24.'
  return e
}
