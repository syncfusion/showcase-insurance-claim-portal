import { lazy, Suspense, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LandingPage } from './pages/LandingPage'
import { ClaimDetails } from './pages/ClaimDetails'
import { ContactInformation } from './pages/ContactInformation'
import { AppHeader } from './components/AppHeader'
import { getPublicBasePath } from './basePath'

// The PDF Viewer is a large control (~7.5 MB minified). Loading it only on
// the /sign route keeps the entry chunk and every other page's first paint
// small, per the factory performance baseline.
const DocumentGeneration = lazy(() =>
  import('./pages/DocumentGeneration').then((m) => ({ default: m.DocumentGeneration })),
)

const PageFallback = ({ label }: { label: string }) => (
  <div className="page-fallback" role="status" aria-live="polite">
    <div className="page-fallback__spinner" aria-hidden="true" />
    <div className="page-fallback__text">Loading {label}…</div>
  </div>
)

const withFallback = (label: string, node: ReactNode) => (
  <Suspense fallback={<PageFallback label={label} />}>{node}</Suspense>
)

// <BrowserRouter basename> must not have a trailing slash; getPublicBasePath
// returns one to match the Vite `base` (which requires a trailing slash for
// asset URLs). Strip it before handing the value to React Router.
const ROUTER_BASENAME = getPublicBasePath().replace(/\/$/, '')

function App() {
  return (
    <BrowserRouter basename={ROUTER_BASENAME}>
      <AppHeader />
      <Routes>
        <Route path="/templates" element={<LandingPage />} />
        <Route
          path="/car"
          element={withFallback('claim details', <ClaimDetails />)}
        />
        <Route
          path="/home"
          element={withFallback('claim details', <ClaimDetails />)}
        />
        <Route
          path="/life"
          element={withFallback('claim details', <ClaimDetails />)}
        />
        <Route
          path="/contact"
          element={withFallback('contact information', <ContactInformation />)}
        />
        <Route
          path="/sign"
          element={withFallback('document generation', <DocumentGeneration />)}
        />
        <Route path="*" element={<Navigate to="/templates" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
