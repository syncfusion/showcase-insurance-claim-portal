// Theme store. Mirrors the claimDraft.ts pattern: a module-scoped
// value plus a listener set so any component can read the current
// theme without lifting state into a context. Persists to localStorage
// under the key "cubeflakes.theme".

export type ThemeMode = 'light' | 'dark'

const STORAGE_KEY = 'cubeflakes.theme'

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === 'light' || value === 'dark'

const readInitial = (): ThemeMode => {
  if (typeof window === 'undefined') return 'light'
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (isThemeMode(stored)) return stored
  } catch {
    // localStorage unavailable (e.g. private mode); fall through to system.
  }
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
  return prefersDark ? 'dark' : 'light'
}

let current: ThemeMode = readInitial()
const listeners = new Set<(mode: ThemeMode) => void>()

const emit = () => {
  for (const listener of listeners) listener(current)
}

export const getTheme = (): ThemeMode => current

export const setTheme = (mode: ThemeMode): void => {
  if (current === mode) return
  current = mode
  try {
    window.localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    // ignore; the in-memory value is the source of truth for this session.
  }
  emit()
}

export const toggleTheme = (): void => {
  setTheme(current === 'dark' ? 'light' : 'dark')
}

export const subscribeTheme = (
  listener: (mode: ThemeMode) => void,
): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export { STORAGE_KEY as THEME_STORAGE_KEY }
