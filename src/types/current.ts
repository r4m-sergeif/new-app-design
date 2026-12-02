/** One entry of the bottom-sheet menu (MenuSheet) used by the current-app screens. */
export interface MenuItem {
  icon: string
  label: string
  sub?: string
  active?: boolean
  divider?: boolean
}

/** Lifecycle state of a route as shown on the route overview / My Routes screens. */
export type RouteState = 'planned' | 'started' | 'ended' | 'empty'
