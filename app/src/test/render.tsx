import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { ApiProvider } from '../api/ApiProvider'
import type { PanelApi, Scenario } from '../api/PanelApi'
import { ToastProvider } from '../components/ui/Toast'
import { ThemeProvider } from '../theme/ThemeProvider'

export function Where() {
  return <span data-testid="where">{useLocation().pathname}</span>
}

export function renderApp(ui: ReactElement, { route = '/', scenario = 'aktif', delay = 0, api }: { route?: string; scenario?: Scenario; delay?: number; api?: PanelApi } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ThemeProvider>
        <ApiProvider scenario={scenario} delay={delay} api={api}>
          <ToastProvider>{ui}<Where /></ToastProvider>
        </ApiProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )
}
