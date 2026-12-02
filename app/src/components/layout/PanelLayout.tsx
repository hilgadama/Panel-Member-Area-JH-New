import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useApi } from '../../api/ApiProvider'
import { useAsync } from '../../api/useAsync'
import { AppShell } from './AppShell'
import { crumbsFor, hostingIdFrom } from './crumbs'
import { HostingSubNav, HostingTabs } from './HostingNav'

export function PanelLayout() {
  const { pathname } = useLocation()
  const api = useApi()
  const hostingId = hostingIdFrom(pathname)
  const { data: hosting } = useAsync(() => (hostingId ? api.getHosting(hostingId) : Promise.resolve(undefined)), [api, hostingId])
  const crumbs = crumbsFor(pathname, hosting?.domain)
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${crumbs[crumbs.length - 1].label} · Jagoan Panel`
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AppShell crumbs={crumbs} subnav={hostingId ? <HostingSubNav /> : undefined} mobileNav={hostingId ? <HostingTabs /> : undefined}>
      <Outlet />
    </AppShell>
  )
}
