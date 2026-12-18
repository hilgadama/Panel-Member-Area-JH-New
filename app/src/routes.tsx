import { AiBuilderOrderPage } from './pages/aiBuilderOrder'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { PanelLayout } from './components/layout/PanelLayout'
import { BelumDibuat } from './pages/BelumDibuat'
import { DaftarPage } from './pages/DaftarPage'
import { MasukPage } from './pages/MasukPage'
import { SiteDetailLayout, SiteFiles, SiteInfo, SiteLogs } from './pages/siteDetail'
import { HostingCache, HostingPhp, HostingWebServer } from './pages/hostingServer'
import { SiteCron, SiteSsl, SiteVhost } from './pages/siteTools'
import { BuilderPage } from './pages/builder'
import { HostingMysql, HostingPostgres } from './pages/hostingDatabase'
import { HostingAplikasi, HostingBackup, HostingEmail, HostingFileManager, HostingFtp, HostingKeamanan, HostingPengaturan } from './pages/hosting'
import { HostingRingkasan } from './pages/hostingOverview'
import { HostingInfoPaket, HostingResource } from './pages/hostingDetail'
import { BeliHostingPage, WebsiteJenisPage, WebsitePage } from './pages/websitePages'
import { InvoicePage } from './pages/invoicePages'
import { AiBuilderPage, IntegrasiPage, TagihanPage, TiketPage } from './pages/menu'
import { VpsDetailLayout, VpsFirewall, VpsJaringan, VpsKonsol, VpsPengaturan, VpsRingkasan, VpsSnapshotPage } from './pages/vpsDetail'
import { VpsPage, VpsProdukPage } from './pages/vpsPages'
import { EmailAkun, EmailBeliPage, EmailDetailLayout, EmailDns, EmailListPage, EmailPengaturan } from './pages/emailPages'
import { AddonPage } from './pages/AddonPage'
import { AktivitasPage, DataPenagihanPage, HubungkanAkunPage, MetodePembayaranPage, PengumumanPage, ProfilKontakPage, VerifikasiPage } from './pages/akunPages'
import { BagikanAksesPage } from './pages/bagikanAkses'
import { AfiliasiPage, TautanRujukanPage, NotifikasiPage } from './pages/account'
import { DaftarDomainPage, EarlyRenewalPage, TransferDomainPage } from './pages/domainTools'
import { DomainPage } from './pages/domainList'
import { DomainDetailLayout, DomainDns, DomainForwarding, DomainKontak, DomainNameserver, DomainPerpanjang, DomainIndex, DomainTransfer } from './pages/domainDetail'
import { MigrasiPage, PerpanjangPage } from './pages/hostingTools'
import { SiteDomains, SiteMigrasi, SiteRedirect } from './pages/siteDomain'
import { Beranda } from './pages/kelolaBersama'
import { UndanganPage } from './pages/undangan'
import { PemanduPage } from './pages/PemanduPaket'
import { HostingListPage } from './pages/hostingList'
import { BuatWebsitePage } from './pages/buatWebsite'

/** Alamat lama Detail Hosting kini halaman detail yang dibuka dari Dashboard hosting. */
function DetailKe({ to }: { to: 'paket' | 'resource' }) {
  return <Navigate to={`/hosting/${useParams().id}/${to}`} replace />
}
function TagihanRedirect() {
  return <Navigate to={`/akun/tagihan${useLocation().search}`} replace />
}
function ProfilRedirect() {
  const tab = new URLSearchParams(useLocation().search).get('tab')
  return <Navigate to={tab === 'keamanan' || tab === 'aktivitas' ? `/akun/${tab}` : '/akun'} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="masuk" element={<MasukPage />} />
      <Route path="daftar" element={<DaftarPage />} />
      <Route path="undangan/:id" element={<UndanganPage />} />
      <Route path="buat-website/:jenis" element={<BuatWebsitePage />} />
      <Route path="pilih-paket/:kebutuhan" element={<PemanduPage />} />
      <Route element={<PanelLayout />}>
        <Route index element={<Beranda />} />
        <Route path="hosting" element={<WebsitePage />} />
        <Route path="website/wordpress" element={<Navigate to="/website/cms" replace />} />
        <Route path="website/php" element={<Navigate to="/website/source-code" replace />} />
        <Route path="website/web-apps" element={<Navigate to="/website/aplikasi" replace />} />
        <Route path="website/builder" element={<BuilderPage />} />
        <Route path="website/:jenis" element={<WebsiteJenisPage />} />
        <Route path="hosting/daftar" element={<HostingListPage />} />
        <Route path="hosting/beli" element={<BeliHostingPage />} />
        <Route path="hosting/migrasi" element={<MigrasiPage />} />
        <Route path="hosting/perpanjang" element={<PerpanjangPage />} />
        <Route path="hosting/:id" element={<HostingRingkasan />} />
        <Route path="hosting/:id/paket" element={<HostingInfoPaket />} />
        <Route path="hosting/:id/resource" element={<HostingResource />} />
        <Route path="hosting/:id/detail" element={<DetailKe to="paket" />} />
        <Route path="hosting/:id/detail/resource" element={<DetailKe to="resource" />} />
        <Route path="hosting/:id/aplikasi" element={<HostingAplikasi />} />
        <Route path="hosting/:id/website/:appId" element={<SiteDetailLayout />}>
          <Route index element={<SiteInfo />} />
          <Route path="logs" element={<SiteLogs />} />
          <Route path="ssl" element={<SiteSsl />} />
          <Route path="cron" element={<SiteCron />} />
          <Route path="webserver" element={<Navigate to="vhost" replace />} />
          <Route path="webserver/vhost" element={<SiteVhost />} />
          <Route path="file-manager" element={<SiteFiles />} />
          <Route path="domain" element={<SiteDomains />} />
          <Route path="domain/redirect" element={<SiteRedirect />} />
          <Route path="migrasi" element={<SiteMigrasi />} />
        </Route>
        <Route path="hosting/:id/webserver" element={<HostingWebServer />} />
        <Route path="hosting/:id/webserver/php" element={<HostingPhp />} />
        <Route path="hosting/:id/cache" element={<HostingCache />} />
        <Route path="hosting/:id/database" element={<HostingMysql />} />
        <Route path="hosting/:id/database/postgresql" element={<HostingPostgres />} />
        <Route path="hosting/:id/ftp" element={<HostingFtp />} />
        <Route path="hosting/:id/email" element={<HostingEmail />} />
        <Route path="hosting/:id/file-manager" element={<HostingFileManager />} />
        <Route path="hosting/:id/backup" element={<HostingBackup />} />
        <Route path="hosting/:id/keamanan" element={<HostingKeamanan />} />
        <Route path="hosting/:id/pengaturan" element={<HostingPengaturan />} />
        <Route path="domain" element={<DomainPage />} />
        <Route path="domain/daftar" element={<DaftarDomainPage />} />
        <Route path="domain/transfer" element={<TransferDomainPage />} />
        <Route path="domain/dns" element={<Navigate to="/domain" replace />} />
        <Route path="domain/eksternal" element={<Navigate to="/domain" replace />} />
        <Route path="domain/:id" element={<DomainDetailLayout />}>
          <Route index element={<DomainIndex />} />
          <Route path="dns" element={<DomainDns />} />
          <Route path="nameserver" element={<DomainNameserver />} />
          <Route path="kontak" element={<DomainKontak />} />
          <Route path="forwarding" element={<DomainForwarding />} />
          <Route path="transfer" element={<DomainTransfer />} />
          <Route path="perpanjang" element={<DomainPerpanjang />} />
        </Route>
        <Route path="domain/early-renewal" element={<EarlyRenewalPage product="domain" />} />
        <Route path="email/early-renewal" element={<EarlyRenewalPage product="email" />} />
        <Route path="vps" element={<VpsPage />} />
        <Route path="vps/produk" element={<VpsProdukPage />} />
        <Route path="vps/:id" element={<VpsDetailLayout />}>
          <Route index element={<VpsRingkasan />} />
          <Route path="konsol" element={<VpsKonsol />} />
          <Route path="snapshot" element={<VpsSnapshotPage />} />
          <Route path="firewall" element={<VpsFirewall />} />
          <Route path="jaringan" element={<VpsJaringan />} />
          <Route path="pengaturan" element={<VpsPengaturan />} />
        </Route>
        <Route path="email/beli" element={<EmailBeliPage />} />
        <Route path="addon" element={<AddonPage />} />
        <Route path="email" element={<EmailListPage />} />
        <Route path="email/:id" element={<EmailDetailLayout />}>
          <Route index element={<EmailAkun />} />
          <Route path="dns" element={<EmailDns />} />
          <Route path="pengaturan" element={<EmailPengaturan />} />
        </Route>
        <Route path="ai-builder" element={<AiBuilderPage />} />
        <Route path="ai-builder/beli" element={<AiBuilderOrderPage />} />
        <Route path="akun" element={<ProfilKontakPage />} />
        <Route path="akun/kontak" element={<Navigate to="/akun" replace />} />
        <Route path="akun/bagikan" element={<BagikanAksesPage />} />
        <Route path="akun/hubungkan" element={<HubungkanAkunPage />} />
        <Route path="akun/keamanan" element={<VerifikasiPage />} />
        <Route path="akun/keamanan/sesi" element={<Navigate to="/akun/aktivitas/masuk" replace />} />
        <Route path="akun/password" element={<VerifikasiPage />} />
        <Route path="akun/aktivitas" element={<AktivitasPage />} />
        <Route path="akun/aktivitas/masuk" element={<AktivitasPage hanyaMasuk />} />
        <Route path="akun/tagihan" element={<TagihanPage />} />
        <Route path="akun/tagihan/metode" element={<MetodePembayaranPage />} />
        <Route path="akun/tagihan/penagihan" element={<DataPenagihanPage />} />
        <Route path="akun/tagihan/:id" element={<InvoicePage />} />
        <Route path="akun/notifikasi" element={<Navigate to="/akun/pengaturan-notifikasi" replace />} />
        <Route path="akun/pengaturan-notifikasi" element={<NotifikasiPage />} />
        <Route path="akun/pengumuman" element={<PengumumanPage />} />
        <Route path="akun/pengumuman/:id" element={<PengumumanPage />} />
        <Route path="akun/afiliasi" element={<AfiliasiPage />} />
        <Route path="akun/afiliasi/tautan" element={<TautanRujukanPage />} />
        <Route path="tagihan" element={<TagihanRedirect />} />
        <Route path="tiket" element={<TiketPage />} />
        <Route path="integrasi" element={<IntegrasiPage />} />
        <Route path="profil" element={<ProfilRedirect />} />
        <Route path="pesan" element={<BelumDibuat />} />
        <Route path="pesan/*" element={<BelumDibuat />} />
        <Route path="*" element={<BelumDibuat notFound />} />
      </Route>
    </Routes>
  )
}
