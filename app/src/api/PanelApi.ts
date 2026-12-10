import type {
  ActivityItem, AiSite, Announcement, AttentionItem, Customer, DatabaseItem, DomainItem, FtpAccount, HostingApp, HostingDetail, HostingSummary,
  Invoice, Mailbox, McpToken, NewApp, NewTicket, Service, SessionItem, SiteItem, Ticket, BackupItem, MigrationItem, DnsRecord, NameserverState, TransferItem, EmailService, EmailPlanName, EmailAccount, EmailAlias, EmailDnsRecord, VpsServer, VpsSnapshot, SshKey, FirewallRule, VpsDomain,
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
  listAllApps(): Promise<SiteItem[]>
  createApp(hostingId: string, app: NewApp): Promise<HostingApp>
  updateApp(hostingId: string, app: HostingApp): Promise<void>
  deleteApp(hostingId: string, appId: string): Promise<void>
  listBackups(hostingId: string): Promise<BackupItem[]>
  createBackup(hostingId: string): Promise<BackupItem>
  restoreBackup(hostingId: string, backupId: string): Promise<void>
  listMigrations(): Promise<MigrationItem[]>
  createMigration(url: string): Promise<MigrationItem>
  /** Mengganti nama layanan yang tampil di daftar dan menu hosting. */
  renameHosting(hostingId: string, name: string): Promise<void>
  /** Membuat tagihan upgrade ke paket lain dan mengembalikannya. */
  upgradeHosting(hostingId: string, plan: string): Promise<Invoice>
  /** Membuat tagihan perpanjangan baru dan mengembalikannya. */
  renewHosting(hostingId: string, months: number): Promise<Invoice>
  listVpsServers(): Promise<VpsServer[]>
  getVpsServer(id: string): Promise<VpsServer>
  /** Mengembalikan promise yang selesai saat status akhir tercapai; status antara terlihat lewat getVpsServer. */
  vpsPower(id: string, action: 'start' | 'stop' | 'restart'): Promise<void>
  updateVps(server: VpsServer): Promise<void>
  reinstallVps(id: string, os: string): Promise<void>
  renewVps(id: string, years: number): Promise<Invoice>
  listSnapshots(id: string): Promise<VpsSnapshot[]>
  createSnapshot(id: string): Promise<VpsSnapshot>
  restoreSnapshot(id: string, snapshotId: string): Promise<void>
  deleteSnapshot(id: string, snapshotId: string): Promise<void>
  listSshKeys(id: string): Promise<SshKey[]>
  addSshKey(id: string, input: { name: string; key: string }): Promise<SshKey>
  deleteSshKey(id: string, keyId: string): Promise<void>
  resetRootPassword(id: string): Promise<string>
  listFirewall(id: string): Promise<FirewallRule[]>
  saveFirewall(id: string, rule: FirewallRule): Promise<void>
  deleteFirewall(id: string, ruleId: string): Promise<void>
  listVpsDomains(id: string): Promise<VpsDomain[]>
  /** Menjadikan rekaman A @ domain menunjuk ke IP server. */
  forwardDomain(id: string, domainId: string): Promise<void>
  listDomains(): Promise<DomainItem[]>
  getDomain(id: string): Promise<DomainItem>
  addExternalDomain(name: string): Promise<DomainItem>
  updateDomain(domain: DomainItem): Promise<void>
  renewDomain(id: string, years: number): Promise<Invoice>
  listDns(domainId: string): Promise<DnsRecord[]>
  saveDns(domainId: string, record: DnsRecord): Promise<void>
  deleteDns(domainId: string, recordId: string): Promise<void>
  applyDefaultDns(domainId: string): Promise<void>
  getNameservers(domainId: string): Promise<NameserverState>
  setNameservers(domainId: string, mode: NameserverState['mode'], servers: string[]): Promise<void>
  /** Cek pertama masih 'menunggu', cek kedua 'aktif' (simulasi). */
  checkNameservers(domainId: string): Promise<NameserverState>
  listTransfers(): Promise<TransferItem[]>
  createTransfer(name: string): Promise<TransferItem>
  listMailboxes(): Promise<Mailbox[]>
  listEmailServices(): Promise<EmailService[]>
  getEmailService(id: string): Promise<EmailService>
  listEmailAccounts(serviceId: string): Promise<EmailAccount[]>
  createEmailAccount(serviceId: string, input: { name: string; quotaGb: number }): Promise<EmailAccount>
  deleteEmailAccount(serviceId: string, accountId: string): Promise<void>
  listEmailAliases(serviceId: string): Promise<EmailAlias[]>
  createEmailAlias(serviceId: string, input: { alias: string; target: string }): Promise<EmailAlias>
  deleteEmailAlias(serviceId: string, aliasId: string): Promise<void>
  getEmailDns(serviceId: string): Promise<EmailDnsRecord[]>
  /** Cek pertama: MX dan SPF terpasang; cek kedua: semuanya (simulasi). */
  checkEmailDns(serviceId: string): Promise<EmailDnsRecord[]>
  /** Menambah rekaman email ke DNS domain di Jagoan Hosting dan menandainya terpasang. */
  applyEmailDns(serviceId: string): Promise<void>
  renewEmail(serviceId: string, years: number): Promise<Invoice>
  listDatabases(hostingId: string): Promise<DatabaseItem[]>
  listFtp(hostingId: string): Promise<FtpAccount[]>
  listTokens(): Promise<McpToken[]>
  listActivity(): Promise<ActivityItem[]>
  listSessions(): Promise<SessionItem[]>
  /** Website AI Builder yang sudah dibayar. Kosong berarti belum berlangganan. */
  listAiSites(): Promise<AiSite[]>
  /** Alamat masuk ke builder.jagoanhosting.app yang sudah membawa sesi login (token sekali pakai). */
  builderLoginUrl(siteId?: string): Promise<string>
  /** Dipanggil saat data bersama berubah (mis. tagihan dibayar). Mengembalikan fungsi berhenti. */
  /** Bayar pesanan dari pencari paket: hosting (dan domain, dan website bila dipilih) langsung aktif. */
  /** Pesan layanan baru: membuat tagihan belum dibayar. Layanannya aktif setelah tagihan dibayar. */
  placeOrder(order: Order): Promise<Invoice>
  subscribe(fn: () => void): () => void
}

export type Scenario = 'baru' | 'aktif'
export type HostingOrder = {
  kind: 'hosting'; plan: string; priceMonthly: number; months: number
  domain: string; newDomain: boolean; domainPrice: number
  site?: { name: string; tech: HostingApp['tech']; app?: string; /** Akun admin yang diisi di wizard; kata sandinya tidak disimpan di pesanan. */ admin?: { user: string; email: string } }
  /** Setelah dibayar, pelanggan diarahkan ke wizard Buat Website dengan pilihan ini sudah terisi. */
  wizard?: { jenis: 'cms' | 'source-code'; app?: string; sumber?: 'git' | 'zip' }
}
export type AiOrder = { kind: 'ai'; plan: string; priceMonthly: number; months: number; /** Dari form order; kosong berarti dinamai otomatis. Alamatnya selalu domain sementara, domain sendiri dipasang nanti di AI Builder. */ name?: string }
export type EmailOrder = { kind: 'email'; plan: EmailPlanName; priceMonthly: number; months: number; domain: string; newDomain: boolean; domainPrice: number }
export type ServerOrder = { kind: 'server'; product: VpsServer['product']; plan: string; priceMonthly: number; months: number; os: string; name: string }
export type Order = HostingOrder | AiOrder | EmailOrder | ServerOrder
