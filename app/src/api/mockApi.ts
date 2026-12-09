import type { AiOrder, EmailOrder, HostingOrder, PanelApi, Scenario, ServerOrder } from './PanelApi'
import * as fx from './fixtures'
import { TODAY } from './fixtures'
import { planPrice } from '../lib/vps'
import type { AiSite, BackupItem, HostingSummary, EmailAccount, EmailAlias, EmailDnsRecord, EmailService, DnsRecord, VpsServer, VpsSnapshot, SshKey, FirewallRule, DomainItem, HostingApp, NameserverState, TransferItem, Invoice, MigrationItem, NewTicket, Service, Ticket } from './types'

type Options = { delay?: number }

/** Data contoh di memori. `delay` meniru latensi jaringan supaya skeleton terlihat. */
export function createMockApi(scenario: Scenario, { delay = 650 }: Options = {}): PanelApi {
  const baru = scenario === 'baru'
  let invoices: Invoice[] = baru ? [] : fx.invoices.map((i) => ({ ...i }))
  let tickets: Ticket[] = baru ? [] : fx.tickets.map((t) => ({ ...t }))
  /** Pesanan yang menunggu dibayar: dijalankan saat tagihannya lunas. */
  const pending: Record<string, () => void> = {}
  let aiSites: AiSite[] = baru ? [] : [
    { id: 'ai1', name: 'Laundry Bersih Kilat', domain: 'lbk7x2q.jagoanbuilder.id', status: 'terbit', until: '2027-03-01' },
    { id: 'ai2', name: 'Katering Bu Ratna', domain: 'k4rt9mz.jagoanbuilder.id', status: 'draf', until: '2027-05-14' },
  ]
  const until = (months: number) => new Date(Date.parse(TODAY) + months * 30 * 86_400_000).toISOString().slice(0, 10)
  const fulfillAi = (o: AiOrder) => {
    const n = aiSites.length + 1
    const site: AiSite = { id: `ai-${Date.now()}`, name: o.name || `Website AI ${n}`, domain: `${Math.random().toString(36).slice(2, 9)}.jagoanbuilder.id`, status: 'belum-dibuat', until: until(o.months) }
    aiSites = [site, ...aiSites]
    services = [{ id: `s-${site.id}`, kind: 'web', name: site.domain, meta: `${o.plan} · hosting dan SSL termasuk`, status: 'aktif', statusLabel: 'Aktif', until: site.until, action: 'Kelola', href: '/ai-builder' }, ...services]
  }
  const addDomain = (id: string, name: string, price: number) => {
    domains = [{ id: `d-${id}`, name, type: 'dibeli', status: 'aktif', statusLabel: 'Aktif', expires: until(12), priceYear: price, autoRenew: true, locked: true }, ...domains]
    services = [...services, { id: `s-d-${id}`, kind: 'domain', name, meta: 'Domain · perpanjang otomatis aktif', status: 'aktif', statusLabel: 'Aktif', until: null, action: 'Kelola', href: '/domain' }]
  }
  const fulfillEmail = (id: string, o: EmailOrder) => {
    const due = until(o.months)
    if (o.newDomain) addDomain(id, o.domain, o.domainPrice)
    const limit = { Starter: 5, Bisnis: 25, Pro: 100 }[o.plan]
    svcBase.unshift({ id: `m-${id}`, domain: o.domain, domainId: o.newDomain ? `d-${id}` : null, plan: o.plan, accountLimit: limit, expires: due, priceYear: o.priceMonthly * 12 })
    emailAccounts[`m-${id}`] = []
    // Domain baru dibeli di sini, jadi DNS email langsung diatur otomatis.
    if (o.newDomain) emailDns[`m-${id}`] = { mx: true, spf: true, dkim: true, dmarc: true, checks: 0 }
    services = [{ id: `s-m-${id}`, kind: 'mail', name: o.domain, meta: `Email ${o.plan} · ${limit} akun`, status: 'aktif', statusLabel: 'Aktif', until: due, action: 'Kelola', href: `/email/${`m-${id}`}` }, ...services]
  }
  const fulfillServer = (id: string, o: ServerOrder) => {
    const sid = `v-${id}`
    const ip = `103.28.14.${100 + (servers.length % 150)}`
    services = [{ id: `s-${sid}`, kind: 'vps', name: o.name, meta: `${o.product} ${o.plan} · ${o.os}`, status: 'aktif', statusLabel: 'Aktif', until: until(o.months), action: 'Kelola', href: `/vps/${sid}` }, ...services]
    servers = [{ id: sid, name: o.name, product: o.product, plan: o.plan, os: o.os, hostname: o.name, ip, ptr: '', location: 'Jakarta', status: 'dipasang', uptimeDays: 0, expires: until(o.months), usage: { cpu: 0, ram: 0, disk: 4 }, windows: o.product === 'VPS Windows' }, ...servers]
    setTimeout(() => { servers = servers.map((x) => (x.id === sid ? { ...x, status: 'berjalan' as const, usage: { cpu: 6, ram: 18, disk: 9 } } : x)); notify() }, 4000)
  }
  const fulfillHosting = (id: string, o: HostingOrder) => {
    const due = until(o.months)
    hostings = [{ id, serviceName: `Hosting ${o.domain}`, domain: o.domain, plan: o.plan, priceMonthly: o.priceMonthly, dueDate: due, status: 'aktif', statusLabel: 'Aktif' }, ...hostings]
    services = [{ id: `s-${id}`, kind: 'web', name: o.domain, meta: `Web Hosting ${o.plan}`, status: 'aktif', statusLabel: 'Aktif', until: due, action: 'Kelola', href: `/hosting/${id}/aplikasi`, hostingId: id }, ...services]
    if (o.newDomain) addDomain(id, o.domain, o.domainPrice)
    if (o.site) {
      const appId = `ap-${id}`
      apps[id] = [{ id: appId, name: o.site.name, domain: o.domain, tech: o.site.tech, ...(o.site.app ? { app: o.site.app } : {}), status: 'deploy' }]
      setTimeout(() => { apps[id] = (apps[id] ?? []).map((a) => (a.id === appId ? { ...a, status: 'aktif' } : a)); notify() }, 4000)
    }
  }
  const apps: Record<string, HostingApp[]> = baru ? {} : { h1: fx.apps.map((a) => ({ ...a })), h2: [{ id: 'ap7', name: 'Katalog Kopi', domain: 'katalog.rumahkopisekar.id', tech: 'WordPress', status: 'aktif', screenshot: '/screenshots/katalog-kopi.jpg' }], h3: [{ id: 'ap6', name: 'Blog Tokoku', domain: 'tokoku.net', tech: 'WordPress', status: 'aktif', screenshot: '/screenshots/tokoku-blog.jpg' }] }
  const backups: Record<string, BackupItem[]> = {}
  let migrations: MigrationItem[] = []
  const backupsOf = (id: string) => (backups[id] ??= (['website', 'database', 'email'] as const).flatMap((scope, n) => [0, 1, 2].map((i) => ({ id: `bk-${id}-${scope}-${i}`, createdAt: `2026-12-0${3 - i}T02:10:00`, sizeMb: [842, 120, 310][n] - i * 6, kind: 'otomatis' as const, scope }))))
  let domains: DomainItem[] = baru ? [] : fx.domains.map((d) => ({ ...d, locked: d.type === 'dibeli' }))
  const domainById = (id: string) => domains.find((d) => d.id === id) ?? fx.domains.find((d) => d.id === id)
  const DEFAULT_IP = '103.28.12.45'
  const defaultDns = (name: string): DnsRecord[] => [
    { id: `dns-${name}-1`, type: 'A', name: '@', value: DEFAULT_IP, ttl: 3600 },
    { id: `dns-${name}-2`, type: 'CNAME', name: 'www', value: name, ttl: 3600 },
    { id: `dns-${name}-3`, type: 'MX', name: '@', value: `mail.${name}`, ttl: 3600 },
  ]
  const dns: Record<string, DnsRecord[]> = {}
  const dnsOf = (id: string) => (dns[id] ??= defaultDns(domainById(id)?.name ?? id))
  const ns: Record<string, NameserverState & { checks: number }> = {}
  const nsOf = (id: string) => (ns[id] ??= { mode: 'jagoan', servers: ['ns1.jagoanhosting.id', 'ns2.jagoanhosting.id'], status: domainById(id)?.type === 'luar' ? 'menunggu' : 'aktif', checks: 0 })
  let transfers: TransferItem[] = []
  const svcBase: Omit<EmailService, 'accounts' | 'dnsComplete'>[] = baru ? [] : [
    { id: 's1', domain: 'tokobatiksekar.com', domainId: 'd1', plan: 'Bisnis', accountLimit: 25, expires: '2027-06-20', priceYear: 540000 },
    { id: 's2', domain: 'batiksekar.id', domainId: 'd2', plan: 'Starter', accountLimit: 5, expires: '2027-02-01', priceYear: 180000 },
  ]
  const emailAccounts: Record<string, EmailAccount[]> = {
    s1: fx.mailboxes.map((m) => ({ ...m })),
    s2: ['admin', 'cs', 'info', 'sales', 'finance'].map((n, i) => ({ id: `e2-${i}`, address: `${n}@batiksekar.id`, usedGb: 0.5 + i * 0.3, quotaGb: 5 })),
  }
  const emailAliases: Record<string, EmailAlias[]> = { s1: [{ id: 'al1', alias: 'halo@tokobatiksekar.com', target: 'cs@tokobatiksekar.com' }], s2: [] }
  const emailDns: Record<string, { mx: boolean; spf: boolean; dkim: boolean; dmarc: boolean; checks: number }> = {
    s1: { mx: true, spf: true, dkim: true, dmarc: true, checks: 2 }, s2: { mx: true, spf: false, dkim: false, dmarc: false, checks: 0 },
  }
  const svcOf = (id: string) => svcBase.find((x) => x.id === id)
  const dnsFlags = (id: string) => (emailDns[id] ??= { mx: false, spf: false, dkim: false, dmarc: false, checks: 0 })
  const emailRecords = (id: string): EmailDnsRecord[] => {
    const d = svcOf(id)?.domain ?? ''
    const f = dnsFlags(id)
    return [
      { id: 'mx', label: 'MX', type: 'MX', name: '@', value: 'mx.jagoanhosting.id', ok: f.mx },
      { id: 'spf', label: 'SPF', type: 'TXT', name: '@', value: 'v=spf1 include:spf.jagoanhosting.id ~all', ok: f.spf },
      { id: 'dkim', label: 'DKIM', type: 'TXT', name: 'default._domainkey', value: 'v=DKIM1; k=rsa; p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDexample', ok: f.dkim },
      { id: 'dmarc', label: 'DMARC', type: 'TXT', name: '_dmarc', value: `v=DMARC1; p=none; rua=mailto:dmarc@${d}`, ok: f.dmarc },
    ]
  }
  let servers: VpsServer[] = baru ? [] : [
    { id: 'v1', name: 'web-prod', product: 'Cloud VPS KVM', plan: 'KVM 2', os: 'Ubuntu 24.04', hostname: 'web-prod.tokobatiksekar.com', ip: '103.28.14.21', ptr: 'web-prod.tokobatiksekar.com', location: 'Jakarta', status: 'berjalan', uptimeDays: 42, expires: '2027-05-12', usage: { cpu: 34, ram: 61, disk: 48 }, windows: false },
    { id: 'v2', name: 'kantor-win', product: 'VPS Windows', plan: 'Windows 1', os: 'Windows Server 2022', hostname: 'kantor-win', ip: '103.28.14.37', ptr: '', location: 'Jakarta', status: 'mati', uptimeDays: 0, expires: '2027-01-15', usage: { cpu: 0, ram: 0, disk: 37 }, windows: true },
  ]
  const snapshots: Record<string, VpsSnapshot[]> = { v1: [{ id: 'sn1', name: 'sebelum-update', sizeGb: 18, createdAt: '2026-11-20' }, { id: 'sn2', name: 'rilis-november', sizeGb: 19, createdAt: '2026-11-28' }] }
  const sshKeys: Record<string, SshKey[]> = { v1: [{ id: 'k1', name: 'macbook-kantor', fingerprint: 'SHA256:3f9aKq…c1Z' }] }
  const rules: Record<string, FirewallRule[]> = {
    v1: [{ id: 'f1', protocol: 'TCP', port: '22', source: '0.0.0.0/0', action: 'izinkan' }, { id: 'f2', protocol: 'TCP', port: '80', source: '0.0.0.0/0', action: 'izinkan' }, { id: 'f3', protocol: 'TCP', port: '443', source: '0.0.0.0/0', action: 'izinkan' }],
    v2: [{ id: 'f4', protocol: 'TCP', port: '3389', source: '0.0.0.0/0', action: 'izinkan' }],
  }
  const vpsOf = (id: string) => servers.find((x) => x.id === id)
  const setVps = (id: string, patch: Partial<VpsServer>) => { servers = servers.map((x) => (x.id === id ? { ...x, ...patch } : x)); notify() }
  const later = (fn: () => void) => new Promise<void>((r) => setTimeout(() => { fn(); r() }, delay > 0 ? 1500 : 10))
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((f) => f())
  const wait = <T,>(v: T): Promise<T> => (delay > 0 ? new Promise((r) => setTimeout(() => r(v), delay)) : Promise.resolve(v))
  const live = <T,>(v: T[]): T[] => (baru ? [] : v)
  let hostings: HostingSummary[] = live(fx.hostings)
  let services: Service[] = live(fx.services)
  const hostingOf = (id: string) => hostings.find((h) => h.id === id) ?? fx.hostings.find((h) => h.id === id)
  const names: Record<string, string> = {}
  const named = (h: HostingSummary): HostingSummary => (names[h.id] ? { ...h, serviceName: names[h.id] } : h)

  return {
    getCustomer: () => wait(scenario === 'baru' ? { ...fx.customer, setup: { emailVerified: true, billing: false, twoFactor: false } } : fx.customer),
    listServices: () => wait(services.map((x) => ({ ...x }))),
    listInvoices: () => wait(invoices.map((i) => ({ ...i }))),
    async payInvoices(ids) {
      await wait(null)
      invoices = invoices.map((i) => (ids.includes(i.id) ? { ...i, status: 'lunas' as const } : i))
      for (const id of ids) { pending[id]?.(); delete pending[id] }
      notify()
    },
    listTickets: () => wait(tickets.map((t) => ({ ...t }))),
    async createTicket(t: NewTicket) {
      await wait(null)
      const n = 20482 + tickets.length
      const created: Ticket = { id: `t${Date.now()}`, number: `#TKT-${n}`, subject: t.subject, category: t.category, message: t.message, note: 'Baru dibuat, menunggu CS', awaiting: 'cs' }
      tickets = [created, ...tickets]
      notify()
      return created
    },
    listAnnouncements: () => wait(fx.announcements),
    listAttention: () => wait(live(fx.attention)),
    listHostings: () => wait(hostings.map(named)),
    getHosting: async (id) => { const own = hostings.find((h) => h.id === id); const d = await wait(own && !fx.hostings.some((h) => h.id === id) ? { ...fx.hostingDetail('h3'), ...own } : fx.hostingDetail(id)); return names[id] ? { ...d, serviceName: names[id] } : d },
    listApps: (id) => wait((apps[id] ?? []).map((a) => ({ ...a }))),
    listAllApps: () => wait(Object.entries(apps).flatMap(([hid, list]) => list.map((a) => ({ ...a, hostingId: hid, hostingDomain: hostingOf(hid)?.domain ?? hid, hostingName: names[hid] ?? hostingOf(hid)?.serviceName ?? 'Web Hosting' })))),
    async placeOrder(o) {
      await wait(null)
      const id = `o-${Date.now()}`
      const amount = o.priceMonthly * o.months + ((o.kind === 'hosting' || o.kind === 'email') && o.newDomain ? o.domainPrice : 0)
      const what = o.kind === 'ai' ? { description: `${o.plan} ${o.months} bulan${o.name ? ` · ${o.name}` : ''}`, opens: { to: '/ai-builder', label: o.plan } }
        : o.kind === 'hosting' ? { description: `Hosting ${o.plan} ${o.months} bulan · ${o.domain}${o.site ? ` · ${o.site.app ?? o.site.tech}` : ''}`, opens: o.wizard ? { to: `/buat-website/${o.wizard.jenis}?hosting=${id}${o.wizard.app ? `&app=${encodeURIComponent(o.wizard.app)}` : ''}${o.wizard.sumber ? `&sumber=${o.wizard.sumber}` : ''}`, label: `Hosting ${o.plan}` } : { to: o.site ? `/hosting/${id}/aplikasi` : '/hosting', label: `Hosting ${o.plan}` } }
        : o.kind === 'email' ? { description: `Email ${o.plan} ${o.months} bulan · ${o.domain}${o.newDomain ? ' + domain baru' : ''}`, opens: { to: '/email', label: `Email ${o.plan}` } }
        : { description: `${o.product} ${o.plan} ${o.months} bulan · ${o.name}`, opens: { to: '/vps', label: o.product === 'Server Game' ? `Server game ${o.plan}` : `${o.product} ${o.plan}` } }
      const inv: Invoice = { id: `inv-${id}`, number: `INV-${20260000 + invoices.length + 1}`, amount, dueDate: TODAY, status: 'belum-dibayar', ...what }
      pending[inv.id] = () => (o.kind === 'ai' ? fulfillAi(o) : o.kind === 'hosting' ? fulfillHosting(id, o) : o.kind === 'email' ? fulfillEmail(id, o) : fulfillServer(id, o))
      invoices = [inv, ...invoices]
      notify()
      return inv
    },
    listAiSites: () => wait(aiSites.map((x) => ({ ...x }))),
    async builderLoginUrl(siteId) {
      await wait(null)
      // Di server sungguhan: token sekali pakai berumur pendek, ditukar builder dengan sesi login.
      const token = Math.random().toString(36).slice(2, 14)
      return `https://builder.jagoanhosting.app/sso?token=${token}${siteId ? `&site=${siteId}` : ''}`
    },
    async createApp(hostingId, input) {
      await wait(null)
      const created: HostingApp = { id: `ap-${Date.now()}-${(apps[hostingId] ?? []).length}`, name: input.name, domain: input.domain ?? `${input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.panel-01.xcube.id`, tech: input.tech, ...(input.app ? { app: input.app } : {}), status: 'deploy' }
      apps[hostingId] = [created, ...(apps[hostingId] ?? [])]
      notify()
      return created
    },
    async updateApp(hostingId, app) { await wait(null); apps[hostingId] = (apps[hostingId] ?? []).map((a) => (a.id === app.id ? app : a)); notify() },
    async deleteApp(hostingId, appId) { await wait(null); apps[hostingId] = (apps[hostingId] ?? []).filter((a) => a.id !== appId); notify() },
    listBackups: (id) => wait(backupsOf(id).map((b) => ({ ...b }))),
    async createBackup(id) {
      await wait(null)
      const b: BackupItem = { id: `bk-${Date.now()}`, createdAt: `${TODAY}T${new Date().toTimeString().slice(0, 5)}:00`, sizeMb: 848, kind: 'manual', scope: 'website' }
      backups[id] = [b, ...backupsOf(id)]
      notify()
      return b
    },
    async restoreBackup() { await wait(null) },
    listMigrations: () => wait(migrations.map((m) => ({ ...m }))),
    async createMigration(url) {
      await wait(null)
      const m: MigrationItem = { id: `mg-${Date.now()}`, url, status: 'diterima', createdAt: TODAY }
      migrations = [m, ...migrations]
      notify()
      return m
    },
    async renameHosting(hostingId, name) { await wait(null); names[hostingId] = name.trim(); notify() },
    async upgradeHosting(hostingId, plan) {
      await wait(null)
      const h = hostingOf(hostingId)
      const inv: Invoice = { id: `inv-${Date.now()}`, number: `INV-${20260000 + invoices.length + 1}`, amount: 240000, dueDate: TODAY, status: 'belum-dibayar', description: `Upgrade hosting ${h?.domain ?? ''} ke paket ${plan}` }
      invoices = [inv, ...invoices]
      notify()
      return inv
    },
    async renewHosting(hostingId, months) {
      await wait(null)
      const h = hostingOf(hostingId)
      const inv: Invoice = { id: `inv-${Date.now()}`, number: `INV-${20260000 + invoices.length + 1}`, amount: (h?.priceMonthly ?? 0) * months, dueDate: TODAY, status: 'belum-dibayar', description: `Perpanjangan hosting ${h?.domain ?? ''} ${months / 12} tahun` }
      invoices = [inv, ...invoices]
      notify()
      return inv
    },
    listVpsServers: () => wait(servers.map((x) => ({ ...x }))),
    async getVpsServer(id) { await wait(null); return { ...(vpsOf(id) ?? servers[0]) } },
    vpsPower(id, action) {
      setVps(id, { status: action === 'stop' ? 'mematikan' : 'memulai' })
      return later(() => setVps(id, { status: action === 'stop' ? 'mati' : 'berjalan', uptimeDays: action === 'stop' ? 0 : vpsOf(id)?.uptimeDays ?? 0 }))
    },
    async updateVps(s) { await wait(null); servers = servers.map((x) => (x.id === s.id ? s : x)); notify() },
    reinstallVps(id, os) { setVps(id, { status: 'dipasang', os }); return later(() => setVps(id, { status: 'berjalan', uptimeDays: 0 })) },
    async renewVps(id, years) {
      await wait(null)
      const sv = vpsOf(id)
      const inv: Invoice = { id: `inv-${Date.now()}`, number: `INV-${20260000 + invoices.length + 1}`, amount: sv ? planPrice(sv.product, sv.plan) * 12 * years : 0, dueDate: TODAY, status: 'belum-dibayar', description: `Perpanjangan VPS ${sv?.name ?? ''} ${years} tahun` }
      invoices = [inv, ...invoices]
      notify()
      return inv
    },
    listSnapshots: (id) => wait((snapshots[id] ?? []).map((x) => ({ ...x }))),
    async createSnapshot(id) {
      await wait(null)
      const n = (snapshots[id] ?? []).length + 1
      const sn: VpsSnapshot = { id: `sn-${Date.now()}`, name: `snapshot-${TODAY}-${n}`, sizeGb: 20, createdAt: TODAY }
      snapshots[id] = [...(snapshots[id] ?? []), sn]
      notify()
      return sn
    },
    async restoreSnapshot() { await wait(null) },
    async deleteSnapshot(id, snId) { await wait(null); snapshots[id] = (snapshots[id] ?? []).filter((x) => x.id !== snId); notify() },
    listSshKeys: (id) => wait((sshKeys[id] ?? []).map((x) => ({ ...x }))),
    async addSshKey(id, input) {
      await wait(null)
      const k: SshKey = { id: `k-${Date.now()}`, name: input.name, fingerprint: `SHA256:${input.key.slice(-8)}…` }
      sshKeys[id] = [...(sshKeys[id] ?? []), k]
      notify()
      return k
    },
    async deleteSshKey(id, keyId) { await wait(null); sshKeys[id] = (sshKeys[id] ?? []).filter((x) => x.id !== keyId); notify() },
    async resetRootPassword() { await wait(null); return `Jg-${Math.random().toString(36).slice(2, 8)}${Math.random().toString(36).slice(2, 8).toUpperCase()}!9` },
    listFirewall: (id) => wait((rules[id] ?? []).map((x) => ({ ...x }))),
    async saveFirewall(id, rule) {
      await wait(null)
      const list = rules[id] ?? []
      rules[id] = list.some((x) => x.id === rule.id) ? list.map((x) => (x.id === rule.id ? rule : x)) : [...list, rule]
      notify()
    },
    async deleteFirewall(id, ruleId) { await wait(null); rules[id] = (rules[id] ?? []).filter((x) => x.id !== ruleId); notify() },
    listVpsDomains: () => wait(domains.filter((d) => d.status === 'aktif').map((d) => ({ domainId: d.id, name: d.name }))),
    async forwardDomain(id, domainId) {
      await wait(null)
      const ip = vpsOf(id)?.ip ?? ''
      const cur = dnsOf(domainId)
      const a = cur.find((r) => r.type === 'A' && r.name === '@')
      dns[domainId] = a ? cur.map((r) => (r === a ? { ...r, value: ip } : r)) : [...cur, { id: `dns-vps-${Date.now()}`, type: 'A', name: '@', value: ip, ttl: 3600 }]
      notify()
    },
    listDomains: () => wait(domains.map((d) => ({ ...d }))),
    async getDomain(id) { await wait(null); const d = domains.find((x) => x.id === id) ?? fx.domains.find((x) => x.id === id) ?? fx.domains[0]; return { ...d } },
    async addExternalDomain(name) {
      await wait(null)
      const d: DomainItem = { id: `d-${Date.now()}`, name, type: 'luar', status: 'menunggu-data', statusLabel: 'Menunggu pengecekan DNS', expires: null, priceYear: null, autoRenew: false }
      domains = [d, ...domains]
      notify()
      return d
    },
    async updateDomain(d) { await wait(null); domains = domains.map((x) => (x.id === d.id ? d : x)); notify() },
    async renewDomain(id, years) {
      await wait(null)
      const d = domainById(id)
      const inv: Invoice = { id: `inv-${Date.now()}`, number: `INV-${20260000 + invoices.length + 1}`, amount: (d?.priceYear ?? 0) * years, dueDate: TODAY, status: 'belum-dibayar', description: `Perpanjangan domain ${d?.name ?? ''} ${years} tahun` }
      invoices = [inv, ...invoices]
      notify()
      return inv
    },
    listDns: (id) => wait(dnsOf(id).map((r) => ({ ...r }))),
    async saveDns(id, rec) {
      await wait(null)
      const list = dnsOf(id)
      dns[id] = list.some((r) => r.id === rec.id) ? list.map((r) => (r.id === rec.id ? rec : r)) : [...list, rec]
      notify()
    },
    async deleteDns(id, recId) { await wait(null); dns[id] = dnsOf(id).filter((r) => r.id !== recId); notify() },
    async applyDefaultDns(id) {
      await wait(null)
      const name = domainById(id)?.name ?? id
      dns[id] = defaultDns(name).map((r) => ({ ...r, id: `${r.id}-${Date.now()}` }))
      notify()
    },
    getNameservers: (id) => wait({ mode: nsOf(id).mode, servers: [...nsOf(id).servers], status: nsOf(id).status }),
    async setNameservers(id, mode, servers) { await wait(null); ns[id] = { ...nsOf(id), mode, servers: mode === 'jagoan' ? ['ns1.jagoanhosting.id', 'ns2.jagoanhosting.id'] : servers }; notify() },
    async checkNameservers(id) {
      await wait(null)
      const cur = nsOf(id)
      cur.checks += 1
      if (cur.checks >= 2) cur.status = 'aktif'
      notify()
      return { mode: cur.mode, servers: [...cur.servers], status: cur.status }
    },
    listTransfers: () => wait(transfers.map((t) => ({ ...t }))),
    async createTransfer(name) {
      await wait(null)
      const t: TransferItem = { id: `tr-${Date.now()}`, name, status: 'menunggu', createdAt: TODAY }
      transfers = [t, ...transfers]
      notify()
      return t
    },
    listMailboxes: () => wait(live(fx.mailboxes)),
    listEmailServices: () => wait(svcBase.map((x) => ({ ...x, accounts: (emailAccounts[x.id] ?? []).length, dnsComplete: Object.values(emailRecords(x.id)).every((r) => r.ok) }))),
    async getEmailService(id) {
      await wait(null)
      const x = svcOf(id) ?? svcBase[0] ?? { id, domain: id, domainId: null, plan: 'Starter' as const, accountLimit: 5, expires: TODAY, priceYear: 0 }
      return { ...x, accounts: (emailAccounts[x.id] ?? []).length, dnsComplete: emailRecords(x.id).every((r) => r.ok) }
    },
    listEmailAccounts: (id) => wait((emailAccounts[id] ?? []).map((a) => ({ ...a }))),
    async createEmailAccount(id, input) {
      await wait(null)
      const a: EmailAccount = { id: `ea-${Date.now()}`, address: `${input.name}@${svcOf(id)?.domain ?? ''}`, usedGb: 0, quotaGb: input.quotaGb }
      emailAccounts[id] = [...(emailAccounts[id] ?? []), a]
      notify()
      return a
    },
    async deleteEmailAccount(id, accId) { await wait(null); emailAccounts[id] = (emailAccounts[id] ?? []).filter((a) => a.id !== accId); notify() },
    listEmailAliases: (id) => wait((emailAliases[id] ?? []).map((a) => ({ ...a }))),
    async createEmailAlias(id, input) {
      await wait(null)
      const a: EmailAlias = { id: `al-${Date.now()}`, alias: `${input.alias}@${svcOf(id)?.domain ?? ''}`, target: input.target }
      emailAliases[id] = [...(emailAliases[id] ?? []), a]
      notify()
      return a
    },
    async deleteEmailAlias(id, aliasId) { await wait(null); emailAliases[id] = (emailAliases[id] ?? []).filter((a) => a.id !== aliasId); notify() },
    getEmailDns: (id) => wait(emailRecords(id)),
    async checkEmailDns(id) {
      await wait(null)
      const f = dnsFlags(id)
      f.checks += 1
      if (f.checks === 1) { f.mx = true; f.spf = true } else { f.mx = f.spf = f.dkim = f.dmarc = true }
      notify()
      return emailRecords(id)
    },
    async applyEmailDns(id) {
      await wait(null)
      const sv = svcOf(id)
      if (sv?.domainId) for (const r of emailRecords(id)) { const cur = dnsOf(sv.domainId); dns[sv.domainId] = [...cur, { id: `dns-mail-${r.id}-${Date.now()}`, type: r.type, name: r.name, value: r.value, ttl: 3600 }] }
      const f = dnsFlags(id)
      f.mx = f.spf = f.dkim = f.dmarc = true
      notify()
    },
    async renewEmail(id, years) {
      await wait(null)
      const sv = svcOf(id)
      const inv: Invoice = { id: `inv-${Date.now()}`, number: `INV-${20260000 + invoices.length + 1}`, amount: (sv?.priceYear ?? 0) * years, dueDate: TODAY, status: 'belum-dibayar', description: `Perpanjangan email ${sv?.domain ?? ''} ${years} tahun` }
      invoices = [inv, ...invoices]
      notify()
      return inv
    },
    listDatabases: () => wait(fx.databases),
    listFtp: () => wait(fx.ftpAccounts),
    listTokens: () => wait(fx.tokens),
    listActivity: () => wait(fx.activity),
    listSessions: () => wait(fx.sessions),
    subscribe(fn) { listeners.add(fn); return () => { listeners.delete(fn) } },
  }
}
