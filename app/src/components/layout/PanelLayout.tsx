import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useApi } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { bolehBuka, useMengelola } from '../../lib/akses'
import { akunPlace } from '../../lib/akunMenu'
import { HanyaPemilik, StripKelola } from '../../pages/kelolaBersama'
import { AkunSubNav, AkunTabs } from './AkunNav'
import { AppShell } from './AppShell'
import { crumbsFor, domainIdFrom, siteIdFrom, emailIdFrom, hostingIdFrom, vpsIdFrom } from './crumbs'
import { DomainSubNav, DomainTabs } from './DomainNav'
import { HostingSubNav, HostingTabs } from './HostingNav'

export function PanelLayout() {
  const { pathname } = useLocation()
  const api = useApi()
  const akses = useMengelola()
  const boleh = !akses || bolehBuka(pathname, akses.peran)
  const akun = boleh && !!akunPlace(pathname)
  const hostingId = hostingIdFrom(pathname)
  const { data: hosting } = useAsync(() => (hostingId ? api.getHosting(hostingId) : Promise.resolve(undefined)), [api, hostingId])
  const domainId = domainIdFrom(pathname)
  const { data: domain } = useAsync(() => (domainId ? api.getDomain(domainId) : Promise.resolve(undefined)), [api, domainId])
  const emailId = emailIdFrom(pathname)
  const { data: email } = useAsync(() => (emailId ? api.getEmailService(emailId) : Promise.resolve(undefined)), [api, emailId])
  const vpsId = vpsIdFrom(pathname)
  const { data: vps } = useAsync(() => (vpsId ? api.getVpsServer(vpsId) : Promise.resolve(undefined)), [api, vpsId])
  const siteId = siteIdFrom(pathname)
  const { data: sites } = useAsync(() => (hostingId && siteId ? api.listApps(hostingId) : Promise.resolve(undefined)), [api, hostingId, siteId])
  const siteName = sites?.find((a) => a.id === siteId)?.domain
  const kabarId = pathname.match(/^\/akun\/pengumuman\/([^/]+)/)?.[1]
  const { data: kabar } = useAsync(() => (kabarId ? api.listAnnouncements() : Promise.resolve(undefined)), [api, kabarId])
  const kabarName = kabar?.find((a) => a.id === kabarId)?.title
  const crumbs = crumbsFor(pathname, hosting ? (hosting.serviceName ?? 'Web Hosting') : undefined, domain?.name, email?.domain, vps?.name, siteName, kabarName)
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${crumbs[crumbs.length - 1].label} · Jagoan Panel`
  }, [pathname, kabarName]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AppShell peran={akses?.peran} strip={akses ? <StripKelola /> : undefined} crumbs={crumbs} subnav={hostingId ? <HostingSubNav /> : domainId ? <DomainSubNav /> : akun ? <AkunSubNav /> : undefined} mobileNav={hostingId ? <HostingTabs /> : domainId ? <DomainTabs /> : akun ? <AkunTabs /> : undefined}>
      {boleh ? <Outlet /> : <HanyaPemilik />}
    </AppShell>
  )
}
