import type { HostingApp, Service } from '../api/types'

/**
 * Satu baris di beranda. Hosting jadi induk: status, jatuh tempo, dan tagihan melekat padanya, sedangkan
 * website (domain utama dan subdomainnya, yang wajib berada di hosting yang sama) tampil di bawahnya.
 * Domain milik hosting itu ikut digabung. Domain tanpa hosting, email, VPS, dan website AI Builder jadi baris sendiri.
 */
export type ServiceGroup = {
  id: string
  head: Service
  /** Domain yang dipakai hosting ini, bila terdaftar di akun. */
  domain: Service | null
  sites: HostingApp[]
  all: Service[]
}

const urgent = (s: Service) => s.status !== 'aktif'

/** Website utama dulu, lalu yang bermasalah, lalu sisanya. */
function orderSites(sites: HostingApp[], main: string): HostingApp[] {
  const rank = (a: HostingApp) => (a.domain === main ? 0 : a.status !== 'aktif' ? 1 : 2)
  return [...sites].sort((a, b) => rank(a) - rank(b))
}

export function groupServices(services: Service[], appsByHosting: Record<string, HostingApp[]>): ServiceGroup[] {
  const hostingDomains = new Set(services.filter((s) => s.hostingId).map((s) => s.name))
  const domainOf = new Map(services.filter((s) => s.kind === 'domain').map((s) => [s.name, s]))
  const out: ServiceGroup[] = []
  for (const s of services) {
    if (s.kind === 'domain' && hostingDomains.has(s.name)) continue
    if (s.hostingId) {
      const domain = domainOf.get(s.name) ?? null
      out.push({ id: s.id, head: s, domain, sites: orderSites(appsByHosting[s.hostingId] ?? [], s.name), all: domain ? [s, domain] : [s] })
    } else out.push({ id: s.id, head: s, domain: null, sites: [], all: [s] })
  }
  const rank = (g: ServiceGroup) => (g.all.some(urgent) ? 0 : 1)
  const soonest = (g: ServiceGroup) => g.all.map((s) => s.until ?? '9999').sort()[0]
  return out.sort((a, b) => rank(a) - rank(b) || soonest(a).localeCompare(soonest(b)))
}

/** Layanan yang tampil di kolom status dan aksi baris induk: yang butuh tindakan dulu. */
export const statusOf = (g: ServiceGroup): Service => g.all.find(urgent) ?? g.head

/** Kelompok untuk tab filter. Hosting masuk "Hosting"; hosting dengan domain di akun juga masuk "Domain". */
export const groupHas = (g: ServiceGroup, kind: Service['kind']) => g.all.some((s) => s.kind === kind)

/** Yang butuh tindakan dulu, lalu jatuh tempo terdekat. */
export const sortByUrgency = (list: Service[]) => [...list].sort((a, b) => (urgent(a) ? 0 : 1) - (urgent(b) ? 0 : 1) || (a.until ?? '9999').localeCompare(b.until ?? '9999'))
