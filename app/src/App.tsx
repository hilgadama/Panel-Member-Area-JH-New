import { BrowserRouter } from 'react-router-dom'
import { ApiProvider } from './api/ApiProvider'
import { ToastProvider } from './components/ui/Toast'
import { AppRoutes } from './routes'
import { ThemeProvider } from './theme/ThemeProvider'

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ApiProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </ApiProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
