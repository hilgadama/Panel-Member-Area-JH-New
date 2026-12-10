import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useApi } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { AppShell } from './AppShell'
import { crumbsFor, domainIdFrom, siteIdFrom, emailIdFrom, hostingIdFrom, vpsIdFrom } from './crumbs'
import { DomainSubNav, DomainTabs } from './DomainNav'
import { HostingSubNav, HostingTabs } from './HostingNav'

export function PanelLayout() {
  const { pathname } = useLocation()
  const api = useApi()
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
  const crumbs = crumbsFor(pathname, hosting ? (hosting.serviceName ?? 'Web Hosting') : undefined, domain?.name, email?.domain, vps?.name, siteName)
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${crumbs[crumbs.length - 1].label} · Jagoan Panel`
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AppShell crumbs={crumbs} subnav={hostingId ? <HostingSubNav /> : domainId ? <DomainSubNav /> : undefined} mobileNav={hostingId ? <HostingTabs /> : domainId ? <DomainTabs /> : undefined}>
      <Outlet />
    </AppShell>
  )
}
