import type { PanelApi, Scenario } from './PanelApi'
import * as fx from './fixtures'
import type { Invoice, NewTicket, Ticket } from './types'

type Options = { delay?: number }

/** Data contoh di memori. `delay` meniru latensi jaringan supaya skeleton terlihat. */
export function createMockApi(scenario: Scenario, { delay = 650 }: Options = {}): PanelApi {
  const baru = scenario === 'baru'
  let invoices: Invoice[] = baru ? [] : fx.invoices.map((i) => ({ ...i }))
  let tickets: Ticket[] = baru ? [] : fx.tickets.map((t) => ({ ...t }))
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((f) => f())
  const wait = <T,>(v: T): Promise<T> => (delay > 0 ? new Promise((r) => setTimeout(() => r(v), delay)) : Promise.resolve(v))
  const live = <T,>(v: T[]): T[] => (baru ? [] : v)

  return {
    getCustomer: () => wait(fx.customer),
    listServices: () => wait(live(fx.services)),
    listInvoices: () => wait(invoices.map((i) => ({ ...i }))),
    async payInvoices(ids) {
      await wait(null)
      invoices = invoices.map((i) => (ids.includes(i.id) ? { ...i, status: 'lunas' as const } : i))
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
    listHostings: () => wait(live(fx.hostings)),
    getHosting: (id) => wait(fx.hostingDetail(id)),
    listApps: () => wait(live(fx.apps)),
    listDomains: () => wait(live(fx.domains)),
    listMailboxes: () => wait(live(fx.mailboxes)),
    listDatabases: () => wait(fx.databases),
    listFtp: () => wait(fx.ftpAccounts),
    listTokens: () => wait(fx.tokens),
    listActivity: () => wait(fx.activity),
    listSessions: () => wait(fx.sessions),
    listProjects: () => wait([]),
    subscribe(fn) { listeners.add(fn); return () => { listeners.delete(fn) } },
  }
}
