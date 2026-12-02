/* State of the design options: which ones are on. Persisted in localStorage and shared with other windows of the
   prototype (the storage event); every option that is on puts `opt-<id>` on <html>, which is what the CSS options key on. */
import { reactive, watch } from 'vue'
import { OPTIONS, type OptionSource } from './registry'

const STORAGE_KEY = 'route4me-app-flow:options'
const defaults = (): Record<string, boolean> => Object.fromEntries(OPTIONS.map((option) => [option.id, option.default]))

function load(): Record<string, boolean> {
  const state = defaults()
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Record<string, unknown>
    for (const id of Object.keys(state)) if (typeof saved[id] === 'boolean') state[id] = saved[id] as boolean
  } catch {
    /* no storage: defaults */
  }
  return state
}

/** id -> on/off for every option in the registry. */
export const optionState = reactive<Record<string, boolean>>(load())

export const isOptionOn = (id: string): boolean => optionState[id] === true

export function setOption(id: string, on: boolean): void {
  if (id in optionState) optionState[id] = on
}

export function setOptionsOf(source: OptionSource, on: boolean): void {
  for (const option of OPTIONS) if (option.source === source) optionState[option.id] = on
}

export function resetOptions(): void {
  Object.assign(optionState, defaults())
}

let installed = false
/** Keeps the `opt-<id>` classes on <html> and the saved copy in step with optionState. Call once at start-up. */
export function installOptions(): void {
  if (installed) return
  installed = true
  const root = document.documentElement
  watch(
    () => ({ ...optionState }),
    (state) => {
      for (const [id, on] of Object.entries(state)) root.classList.toggle(`opt-${id}`, on)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      } catch {
        /* no storage */
      }
    },
    { immediate: true },
  )
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) Object.assign(optionState, load())
  })
}
