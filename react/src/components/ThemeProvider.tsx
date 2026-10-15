import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  getTheme,
  subscribeTheme,
  toggleTheme,
  setTheme as setThemeStore,
  type ThemeMode,
} from '../state/theme'
import { ThemeContext, type ThemeContextValue } from './useTheme'

const applyThemeToDocument = (mode: ThemeMode) => {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.theme = mode
  // Syncfusion Tailwind 3 dark mode is driven by the .e-dark-mode class.
  // Toggling the class re-skins every Syncfusion control on the page in
  // place, with no bundle swap.
  if (mode === 'dark') {
    root.classList.add('e-dark-mode')
  } else {
    root.classList.remove('e-dark-mode')
  }
}

interface ThemeProviderProps {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeMode>(() => getTheme())

  // Apply on mount before paint of the first child effect.
  useEffect(() => {
    applyThemeToDocument(theme)
    return subscribeTheme((mode) => {
      setThemeState(mode)
    })
    // theme is read on mount; the subscriber handles subsequent changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    applyThemeToDocument(theme)
  }, [theme])

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      toggle: () => toggleTheme(),
      setTheme: (mode) => setThemeStore(mode),
    }),
    [theme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
