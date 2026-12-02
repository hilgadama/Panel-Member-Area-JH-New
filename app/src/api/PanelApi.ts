import type {
  ActivityItem, AiProject, Announcement, AttentionItem, Customer, DatabaseItem, DomainItem, FtpAccount, HostingApp, HostingDetail, HostingSummary,
  Invoice, Mailbox, McpToken, NewTicket, Service, SessionItem, Ticket,
} from './types'

/** Satu-satunya pintu data panel. Ganti `createMockApi` dengan implementasi yang memanggil API asli. */
export interface PanelApi {
  getCustomer(): Promise<Customer>
  listServices(): Promise<Service[]>
  listInvoices(): Promise<Invoice[]>
  payInvoices(ids: string[]): Promise<void>
  listTickets(): Promise<Ticket[]>
  createTicket(t: NewTicket): Promise<Ticket>
  listAnnouncements(): Promise<Announcement[]>
  listAttention(): Promise<AttentionItem[]>
  listHostings(): Promise<HostingSummary[]>
  getHosting(id: string): Promise<HostingDetail>
  listApps(hostingId: string): Promise<HostingApp[]>
  listDomains(): Promise<DomainItem[]>
  listMailboxes(): Promise<Mailbox[]>
  listDatabases(hostingId: string): Promise<DatabaseItem[]>
  listFtp(hostingId: string): Promise<FtpAccount[]>
  listTokens(): Promise<McpToken[]>
  listActivity(): Promise<ActivityItem[]>
  listSessions(): Promise<SessionItem[]>
  listProjects(): Promise<AiProject[]>
  /** Dipanggil saat data bersama berubah (mis. tagihan dibayar). Mengembalikan fungsi berhenti. */
  subscribe(fn: () => void): () => void
}

export type Scenario = 'baru' | 'aktif'
