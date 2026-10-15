import { Link } from 'react-router-dom'
import { ButtonComponent } from '@syncfusion/ej2-react-buttons'
import { Moon, Snowflake, Sun } from 'lucide-react'
import { useTheme } from './useTheme'
import './AppHeader.css'

export function AppHeader() {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'
  const toggleLabel = isDark ? 'Switch to light theme' : 'Switch to dark theme'
  const ToggleIcon = isDark ? Sun : Moon

  return (
    <header className="app-header" role="banner">
      <Link className="app-header__brand" to="/" aria-label="Cubeflakes home">
        <span className="app-header__brand-icon" aria-hidden="true">
          <Snowflake size={22} strokeWidth={1.8} />
        </span>
        <span className="app-header__brand-text">Cubeflakes</span>
      </Link>
      <span className="app-header__spacer" />
      <div className="app-header__actions">
        <div className="app-header__theme">
          <ButtonComponent
            cssClass="e-flat e-round"
            onClick={toggle}
            aria-label={toggleLabel}
            title={toggleLabel}
            aria-pressed={isDark}
          >
            <span className="e-btn-icon" aria-hidden="true">
              <ToggleIcon size={18} />
            </span>
          </ButtonComponent>
        </div>
      </div>
    </header>
  )
}
