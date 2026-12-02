/* The typeface presets panel works on the rendered DOM, on top of the Vue app; it starts after the app is mounted. */
import { startTypeface } from './typeface/typeface'

export function startOverlays(): void {
  startTypeface()
}
