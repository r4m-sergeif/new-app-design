import { reactive, watch } from 'vue'

const STORAGE_NAMESPACE = `route4me-app-flow`
export const storageKey = (name: string) => `${STORAGE_NAMESPACE}:${name}`

/** Turns an untrusted settings object (from storage or another window) into a valid settings object. */
export type SettingsSanitizer<T> = (input: Record<string, unknown>, defaults: T) => T

export interface SyncedSettingsOptions<T> {
  /** Returns a fresh copy of the default settings. */
  defaults: () => T
  sanitize?: SettingsSanitizer<T>
}

export interface SyncedSettings<T> {
  /** Reactive settings, persisted to localStorage and shared with the other tabs. */
  settings: T
}

/** Keeps each default key whose input value has the same type as the default (arrays only replace arrays). */
export function sanitizeAgainstDefaults<T extends object>(input: Record<string, unknown>, defaults: T): T {
  const result = {
    ...defaults,
  }
  for (const key of Object.keys(defaults)) {
    const value = input[key],
      fallback = defaults[key]
    if (Array.isArray(fallback) ? Array.isArray(value) : value !== null && typeof value == typeof fallback)
      (result as Record<string, unknown>)[key] = value
  }
  return result
}

export function createSyncedSettings<T extends object>({
  defaults,
  sanitize = sanitizeAgainstDefaults,
}: SyncedSettingsOptions<T>): SyncedSettings<T> {
  const key = storageKey(`settings`),
    parseSettings = (raw: unknown) =>
      sanitize(raw && typeof raw == `object` ? (raw as Record<string, unknown>) : {}, defaults()),
    settings = reactive(
      (() => {
        try {
          return parseSettings(JSON.parse(localStorage.getItem(key) ?? `null`))
        } catch {
          return defaults()
        }
      })(),
    ) as T
  watch(
    settings,
    () => {
      try {
        localStorage.setItem(key, JSON.stringify(settings))
      } catch {}
    },
    {
      deep: true,
    },
  )
  function applySettings(raw: unknown) {
    const next = parseSettings(raw)
    if (JSON.stringify(next) !== JSON.stringify(settings)) Object.assign(settings, next)
  }
  addEventListener(`storage`, (event) => {
    if (event.key === key)
      try {
        applySettings(JSON.parse(event.newValue ?? `null`))
      } catch {}
  })
  return {
    settings,
  }
}

export const THEME_TOKEN_KEYS: string[] =
  `font.c-bg.c-surface.c-surface-2.c-line.c-text-1.c-text-2.c-text-3.c-brand.c-cta.c-cta-press.c-on-cta.c-pin.c-route.c-route-done.c-success.c-danger.c-warning.c-warning-soft.c-nav-bg.c-map-land.c-map-water.c-map-park.fs-caption.fs-small.fs-body.fs-title.fs-headline.fs-display.fw-regular.fw-medium.fw-bold.h-cta.r-control.r-card.r-chip.shadow-card.shadow-float`.split(
    `.`,
  )

/** A theme of the current (production) app: CSS custom property values keyed by token name. */
export interface ThemeDefinition {
  id: string
  name: string
  order: number
  /** Values keyed by the names in `THEME_TOKEN_KEYS` (without the `--` prefix). */
  tokens: Record<string, string>
}

export const defineTheme = (theme: ThemeDefinition) => theme

export const CURRENT_THEME_FONT_STACKS = {
  'Open Sans': `'Open Sans', -apple-system, system-ui, sans-serif`,
  Roboto: `'Roboto', -apple-system, system-ui, sans-serif`,
  System: `-apple-system, system-ui, sans-serif`,
}

export const currentThemeModule = {
  get default() {
    return currentTheme
  },
}

export const currentTheme = defineTheme({
  id: `current`,
  name: `Current`,
  order: 1,
  tokens: {
    font: CURRENT_THEME_FONT_STACKS[`Open Sans`],
    'c-bg': `#f2f7fd`,
    'c-surface': `#ffffff`,
    'c-surface-2': `#ebf1fa`,
    'c-line': `#e0e0e0`,
    'c-text-1': `rgba(0, 0, 0, 0.87)`,
    'c-text-2': `rgba(0, 0, 0, 0.6)`,
    'c-text-3': `rgba(0, 0, 0, 0.45)`,
    'c-brand': `#2e48b1`,
    'c-cta': `#80bf00`,
    'c-cta-press': `#4c8e00`,
    'c-on-cta': `#ffffff`,
    'c-pin': `#ff6400`,
    'c-route': `#3e83f4`,
    'c-route-done': `#96c6fa`,
    'c-success': `#80bf00`,
    'c-danger': `#d64f4f`,
    'c-warning': `#ff6400`,
    'c-warning-soft': `#fffbda`,
    'c-nav-bg': `#259753`,
    'c-map-land': `#eef1f4`,
    'c-map-water': `#aadaff`,
    'c-map-park': `#c8e6c0`,
    'fs-caption': `12px`,
    'fs-small': `14px`,
    'fs-body': `16px`,
    'fs-title': `18px`,
    'fs-headline': `22px`,
    'fs-display': `26px`,
    'fw-regular': `400`,
    'fw-medium': `600`,
    'fw-bold': `700`,
    'h-cta': `48px`,
    'r-control': `4px`,
    'r-card': `8px`,
    'r-chip': `4px`,
    'shadow-card': `0 1px 3px rgba(0, 0, 0, 0.12)`,
    'shadow-float': `0 2px 6px rgba(0, 0, 0, 0.2)`,
  },
})
