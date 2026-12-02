/* Globals the DOM overlay layers publish on window (debug handles, cross-layer APIs, the lazily loaded icon data)
   and the artifact runtime they may find there. */
import type { TypefaceApi } from './typeface/typeface'
import type { MdiIconData } from './typeface/mdi'
import type { PhosphorIconData } from './typeface/phosphor'

/* The parts of the artifact runtime (window.claude) that typeface.ts uses: the shared db capability. */
export interface ClaudeDbDocSnapshot {
  exists: boolean
  data(): { json?: unknown; at?: number } | undefined
}
export interface ClaudeDbDoc {
  get(): Promise<ClaudeDbDocSnapshot>
  set(data: { json: string; at: number }): Promise<unknown>
}
export interface ClaudeDb {
  doc(path: string): ClaudeDbDoc
}
export interface ClaudeRuntime {
  use?(capability: 'db'): Promise<ClaudeDb>
}

declare global {
  interface Window {
    /* {} while booting, the debug API once started */
    __typeface?: Partial<TypefaceApi>
    __tfMdi?: MdiIconData
    __tfPhosphor?: PhosphorIconData
    claude?: ClaudeRuntime
  }
}
