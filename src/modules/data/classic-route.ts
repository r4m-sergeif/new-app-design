import type { MapPoint } from '@/types/models'

/** Summary of the route shown by the current ("classic") app screens. */
export interface ClassicRouteSummary {
  name: string
  start: string
  finishing: string
  late: string
  duration: string
  distance: string
  count: number
}

/** A stop of the classic route; `x`/`y` are demo map coordinates, `lat`/`lng` the real location. */
export interface ClassicRouteStop extends MapPoint {
  seq: number
  name: string
  city: string
  type: string
  eta: string
  late?: string
  service: string
  status: string
  isDepot?: boolean
  lat: number
  lng: number
}

export const classicRouteSummary: ClassicRouteSummary = {
  name: `New Route`,
  start: `Today, 6:13 PM`,
  finishing: `6:40 PM`,
  late: `+0h 12m`,
  duration: `0h 15m`,
  distance: `1.8 mi`,
  count: 2,
}

export const classicRouteStops: ClassicRouteStop[] = [
  {
    seq: 0,
    name: `Empire State Building`,
    city: `350 5th Ave, New York, NY 10118, USA`,
    type: ``,
    eta: `6:13 PM`,
    service: `0h 05m`,
    status: `pending`,
    isDepot: true,
    x: 150,
    y: 470,
    lat: 40.74844,
    lng: -73.98565,
  },
  {
    seq: 1,
    name: `Destination 1`,
    city: `200 Park Ave, New York, NY 10166, USA`,
    type: `DELIVERY`,
    eta: `6:27 PM`,
    late: `+0h 12m`,
    service: `0h 05m`,
    status: `pending`,
    x: 262,
    y: 300,
    lat: 40.7527,
    lng: -73.97716,
  },
  {
    seq: 2,
    name: `Destination 2`,
    city: `20 W 34th St, New York, NY 10118, USA`,
    type: `DELIVERY`,
    eta: `6:35 PM`,
    service: `0h 05m`,
    status: `pending`,
    x: 200,
    y: 420,
    lat: 40.7489,
    lng: -73.98505,
  },
]
