import type { MapPoint } from '@/types/models'

export type { MapPoint }

/** The vehicle marker drawn by MapView in `nav` mode. */
export interface MapVehicle extends MapPoint {
  angle: number
}

/** Per-destination status shown by MapView pins. */
export type StopStatus = 'completed' | 'pending' | 'failed'

/** MapView display mode. */
export type MapMode = 'overview' | 'nav'

/** How a screen frames the map: points to fit, padding and the space kept clear by top/bottom UI. */
export interface MapFraming {
  focus?: MapPoint[]
  pad?: number
  insetTop?: number
  insetBottom?: number
}

/** Map options for DlaShell's `map` prop (forwarded to MapView). */
export interface DlaShellMap extends MapFraming {
  statuses?: StopStatus[]
  current?: number
  started?: boolean
  bare?: boolean
  mode?: MapMode
  vehicle?: MapVehicle
}

/** Strength of the translucent wash drawn over the DlaShell map. */
export type DlaShellWash = 'soft' | 'strong' | 'heavy'

/** Map state of the DloBase background: route started/ended, bare map, or camera (no map). */
export type DloBaseMap = 'started' | 'ended' | 'plan' | 'bare' | 'none'

/** Strength of the wash drawn over the DloBase map. */
export type DloBaseWash = 'soft' | 'strong' | 'none'

/** Scene config used by the Dlo* screens to drive DloBase. */
export interface DloScene extends MapFraming {
  time?: string
  map?: DloBaseMap
  mode?: MapMode
  vehicle?: MapVehicle
  wash?: DloBaseWash
  scrim?: boolean
}

/** Icon + label row used by menus and tile grids. */
export interface IconLabel {
  icon: string
  label: string
}
