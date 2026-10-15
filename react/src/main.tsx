import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { registerLicense } from '@syncfusion/ej2-base'
import { ThemeProvider } from './components/ThemeProvider'
const licenseKey = import.meta.env.VITE_SYNCFUSION_LICENSE_KEY
if (licenseKey) registerLicense(licenseKey)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
)
