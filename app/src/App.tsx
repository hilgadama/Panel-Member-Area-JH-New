import { BrowserRouter, HashRouter } from 'react-router-dom'
import { ApiProvider } from './api/ApiProvider'
import { ToastProvider } from './components/ui/Toast'
import { AppRoutes } from './routes'
import { ThemeProvider } from './theme/ThemeProvider'

/** Versi satu file HTML memakai HashRouter agar bisa dibuka langsung dari file tanpa server. */
const Router = import.meta.env.VITE_HASH_ROUTER ? HashRouter : BrowserRouter

export default function App() {
  return (
    <Router>
      <ThemeProvider>
        <ApiProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </ApiProvider>
      </ThemeProvider>
    </Router>
  )
}
