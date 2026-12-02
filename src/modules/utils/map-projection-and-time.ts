import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import type { MapPoint } from '@/types/models'

export const MAP_VIEWPORT_SIZE = {
  w: 368,
  h: 822,
}

export interface MapProjectionOptions {
  /** Padding around the fitted points, in px (default 28). */
  pad?: number
  /** Space covered by UI at the top of the map, in px. */
  insetTop?: number
  /** Space covered by UI at the bottom of the map, in px. */
  insetBottom?: number
  /** Points to fit into the viewport (default: depot and all destinations). */
  focus?: MapPoint[]
}

/** Maps demo map coordinates to viewport pixels. */
export type MapProjection = (point: MapPoint) => MapPoint

export function createMapProjection(options: MapProjectionOptions = {}): MapProjection {
  const { w: width, h: height } = MAP_VIEWPORT_SIZE,
    pad = options.pad ?? 28,
    insetTop = options.insetTop ?? 0,
    insetBottom = options.insetBottom ?? 0,
    points = options.focus?.length ? options.focus : [demoDepot, ...demoDestinations],
    xs = points.map((point) => point.x),
    ys = points.map((point) => point.y),
    bounds = {
      x0: Math.min(...xs),
      x1: Math.max(...xs),
      y0: Math.min(...ys),
      y1: Math.max(...ys),
    },
    availableHeight = Math.max(80, height - insetTop - insetBottom - pad * 2),
    availableWidth = Math.max(80, width - pad * 2),
    scale = Math.min(
      availableWidth / (bounds.x1 - bounds.x0 || 1),
      availableHeight / (bounds.y1 - bounds.y0 || 1),
    ),
    centerX = (bounds.x0 + bounds.x1) / 2,
    centerY = (bounds.y0 + bounds.y1) / 2,
    viewportCenterY = insetTop + (height - insetTop - insetBottom) / 2
  return (point) => ({
    x: width / 2 + (point.x - centerX) * scale,
    y: viewportCenterY + (point.y - centerY) * scale,
  })
}

/** Parses `9:30 AM` / `14:05` into minutes since midnight (0 when it does not match). */
export const parseClockToMinutes = (clock: string): number => {
  const match = clock.match(/(\d+):(\d+)\s*(AM|PM)?/i)
  if (!match) return 0
  let hours = Number(match[1]) % 12
  if ((match[3] || ``).toUpperCase() === `PM`) hours += 12
  return hours * 60 + +match[2]
}

/** A time window in minutes since midnight. */
export interface TimeWindow {
  start: number
  end: number
}

/** Parses a window like `9:00–10:00 AM`; the AM/PM of the end applies to the start too. */
export const parseTimeWindow = (windowText: string): TimeWindow => {
  const [startText, endText] = windowText.split(`–`),
    endSuffix = (endText.match(/AM|PM/i) || [`AM`])[0],
    end = parseClockToMinutes(endText)
  let start = parseClockToMinutes(`${startText} ${endSuffix}`)
  if (start > end) start -= 720
  return {
    start,
    end,
  }
}

export interface ClockParts {
  text: string
  suffix: 'AM' | 'PM'
}

export const formatMinutesAsClock = (minutes: number): ClockParts => {
  const hours = Math.floor(minutes / 60),
    restMinutes = minutes % 60
  return {
    text: `${((hours + 11) % 12) + 1}${restMinutes ? `:${String(restMinutes).padStart(2, `0`)}` : ``}`,
    suffix: hours >= 12 ? `PM` : `AM`,
  }
}

export const formatTimeWindow = (windowText: string): string => {
  const { start, end } = parseTimeWindow(windowText),
    startClock = formatMinutesAsClock(start),
    endClock = formatMinutesAsClock(end)
  return startClock.suffix === endClock.suffix
    ? `${startClock.text}–${endClock.text} ${endClock.suffix}`
    : `${startClock.text} ${startClock.suffix}–${endClock.text} ${endClock.suffix}`
}

export interface ArrivalWindowStatus {
  text: string
  tone: 'info' | 'danger'
}

/** Compares an arrival time with a delivery window; `null` when the arrival is on time. */
export const arrivalWindowStatus = (arrival: string, windowText: string): ArrivalWindowStatus | null => {
  const arrivalMinutes = parseClockToMinutes(arrival),
    { start, end } = parseTimeWindow(windowText)
  return arrivalMinutes < start - 4
    ? {
        text: `Early ${start - arrivalMinutes} min`,
        tone: `info`,
      }
    : arrivalMinutes > end
      ? {
          text: `Late ${arrivalMinutes - end} min`,
          tone: `danger`,
        }
      : null
}
