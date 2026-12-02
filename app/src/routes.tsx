import { Route, Routes } from 'react-router-dom'
import { PanelLayout } from './components/layout/PanelLayout'
import { BelumDibuat } from './pages/BelumDibuat'
import { HostingAplikasi, HostingDatabase, HostingEmail, HostingFileManager, HostingFtp, HostingKeamanan, HostingList, HostingPengaturan, HostingRingkasan } from './pages/hosting'
import { AiBuilderPage, DomainPage, IntegrasiPage, MailboxesPage, ProfilPage, TagihanPage, TiketPage, VpsPage } from './pages/menu'
import { Ringkasan } from './pages/Ringkasan'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PanelLayout />}>
        <Route index element={<Ringkasan />} />
        <Route path="hosting" element={<HostingList />} />
        <Route path="hosting/:id" element={<HostingRingkasan />} />
        <Route path="hosting/:id/aplikasi" element={<HostingAplikasi />} />
        <Route path="hosting/:id/database" element={<HostingDatabase />} />
        <Route path="hosting/:id/ftp" element={<HostingFtp />} />
        <Route path="hosting/:id/email" element={<HostingEmail />} />
        <Route path="hosting/:id/file-manager" element={<HostingFileManager />} />
        <Route path="hosting/:id/keamanan" element={<HostingKeamanan />} />
        <Route path="hosting/:id/pengaturan" element={<HostingPengaturan />} />
        <Route path="domain" element={<DomainPage />} />
        <Route path="vps" element={<VpsPage />} />
        <Route path="email" element={<MailboxesPage />} />
        <Route path="ai-builder" element={<AiBuilderPage />} />
        <Route path="tagihan" element={<TagihanPage />} />
        <Route path="tiket" element={<TiketPage />} />
        <Route path="integrasi" element={<IntegrasiPage />} />
        <Route path="profil" element={<ProfilPage />} />
        <Route path="pesan" element={<BelumDibuat />} />
        <Route path="pesan/*" element={<BelumDibuat />} />
        <Route path="masuk" element={<BelumDibuat />} />
        <Route path="daftar" element={<BelumDibuat />} />
        <Route path="*" element={<BelumDibuat notFound />} />
      </Route>
    </Routes>
  )
}
