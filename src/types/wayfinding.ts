/** Progress strip shown under the WfaFrame header: `n` cells, the first `done` filled, cell `now` highlighted. */
export interface WfaCells {
  n: number
  done: number
  now?: number
}

/** One cell of the WfoShell progress strip: 0 = pending, 1 = done, 2 = current. */
export type WfoCellState = 0 | 1 | 2

/** WfoShell `cells` prop: a preset name or an explicit list of cell states. */
export type WfoShellCells = 'none' | 'route' | WfoCellState[]

/** A point in MapView's viewport coordinates. */
export interface MapPoint {
  x: number
  y: number
}

/** Vehicle marker position and heading (degrees) on MapView. */
export interface VehiclePose extends MapPoint {
  angle: number
}
