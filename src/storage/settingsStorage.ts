import { MMKV } from 'nitro-mmkv'

const STORE_ID = 'quick-notes-settings'
const THEME_KEY = 'theme'

const store = new MMKV({ id: STORE_ID })

export type ThemePreference = 'system' | 'light' | 'dark'

export function loadThemePreference(): ThemePreference {
  const raw = store.getString(THEME_KEY)
  if (raw === 'light' || raw === 'dark' || raw === 'system') return raw
  return 'system'
}

export function saveThemePreference(preference: ThemePreference): void {
  store.set(THEME_KEY, preference)
}
