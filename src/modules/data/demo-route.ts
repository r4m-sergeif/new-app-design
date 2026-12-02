import type { MapPoint } from '@/types/models'

/** Header information of the demo route. */
export interface DemoRoute {
  name: string
  short: string
  start: string
  duration: string
  distance: string
  date: string
}

/** The start / end point of the demo route. */
export interface Depot extends MapPoint {
  street: string
  city: string
}

export interface Driver {
  initials: string
  name: string
  color: string
}

/** A delivery destination of the demo route (`x`/`y` are demo map coordinates). */
export interface Destination extends MapPoint {
  /** 1-based sequence number. */
  id: number
  street: string
  city: string
  customer: string
  orderId: string
  receipt: string
  /** Delivery time window, e.g. `9:00–10:00 AM`. */
  window: string
  /** Planned arrival, e.g. `9:12 AM`. */
  eta: string
  pieces: number
  note: string | undefined
  /** Street name shown in navigation, e.g. `E 34th St`. */
  street2: string
}

/** Compact source row of a destination: street, city, customer, window, pieces, eta, street2, x, y, note. */
type DestinationRow = [
  street: string,
  city: string,
  customer: string,
  window: string,
  pieces: number,
  eta: string,
  street2: string,
  x: number,
  y: number,
  note?: string,
]

export type DeliveryTaskKind = 'photo' | 'scan' | 'signature' | 'note' | 'code'

/** A proof-of-delivery task the driver completes at the door. */
export interface DeliveryTask {
  id: string
  kind: DeliveryTaskKind
  label: string
  required: boolean
}

export interface DeliveryCodeOption {
  code: string
  label: string
  hint: string
}

export const demoRoute: DemoRoute = {
  name: `New York Last Mile Route 0001`,
  short: `Route 0001`,
  start: `9:00 AM`,
  duration: `3h 40m`,
  distance: `17 mi`,
  date: `Thursday, November 12`,
}

export const demoDepot: Depot = {
  x: 150,
  y: 560,
  street: `20 W 34th St`,
  city: `New York, NY 10001`,
}

export const demoDrivers: Driver[] = [
  {
    initials: `JH`,
    name: `Joe Hart`,
    color: `var(--c-route)`,
  },
  {
    initials: `MR`,
    name: `Maria Ruiz`,
    color: `#b85a1f`,
  },
  {
    initials: `DK`,
    name: `Dan Kim`,
    color: `#24795a`,
  },
  {
    initials: `AL`,
    name: `Alina Lee`,
    color: `#7e44b8`,
  },
]

export const currentDriver = demoDrivers[0]

const DESTINATION_ROWS: DestinationRow[] = [
  [`222 E 34th St`, `New York, NY 10016`, `Alex Moreno`, `9:00–10:00 AM`, 2, `9:12 AM`, `E 34th St`, 200, 525],
  [
    `405 Lexington Ave`,
    `New York, NY 10174`,
    `Chrysler Center Mailroom`,
    `9:00–11:00 AM`,
    4,
    `9:26 AM`,
    `Lexington Ave`,
    245,
    500,
    `Use the loading dock on E 43rd St`,
  ],
  [`150 E 52nd St`, `New York, NY 10022`, `Nina Patel`, `9:30–10:30 AM`, 1, `9:41 AM`, `E 52nd St`, 262, 455],
  [
    `200 E 61st St`,
    `New York, NY 10065`,
    `Sam Okafor`,
    `10:00–11:00 AM`,
    3,
    `9:55 AM`,
    `E 61st St`,
    278,
    410,
    `Leave with the doorman if no answer`,
  ],
  [`1275 1st Ave`, `New York, NY 10065`, `Lena Brooks`, `10:00–12:00 PM`, 2, `10:08 AM`, `1st Ave`, 300, 360],
  [`1430 2nd Ave`, `New York, NY 10021`, `Upper East Pharmacy`, `10:00–11:00 AM`, 6, `10:21 AM`, `2nd Ave`, 318, 300],
  [`301 E 79th St`, `New York, NY 10075`, `Chris Novak`, `10:30–11:30 AM`, 1, `10:34 AM`, `E 79th St`, 335, 240],
  [`1700 York Ave`, `New York, NY 10128`, `Aya Tanaka`, `10:30–12:30 PM`, 2, `10:48 AM`, `York Ave`, 352, 180],
  [
    `55 E 96th St`,
    `New York, NY 10128`,
    `Carnegie Hill Dental`,
    `11:00–12:00 PM`,
    3,
    `11:02 AM`,
    `E 96th St`,
    345,
    120,
  ],
  [`20 W 95th St`, `New York, NY 10025`, `Marco Silva`, `11:00–1:00 PM`, 1, `11:17 AM`, `W 95th St`, 290, 105],
  [
    `250 W 85th St`,
    `New York, NY 10024`,
    `Hannah Weiss`,
    `11:30–12:30 PM`,
    2,
    `11:31 AM`,
    `W 85th St`,
    262,
    165,
    `Ring apartment 4B`,
  ],
  [`101 W 72nd St`, `New York, NY 10023`, `Ollie Grant`, `11:30–1:30 PM`, 1, `11:45 AM`, `W 72nd St`, 240, 230],
  [`1865 Broadway`, `New York, NY 10023`, `Lincoln Square Books`, `12:00–2:00 PM`, 5, `12:00 PM`, `Broadway`, 215, 300],
  [`350 W 57th St`, `New York, NY 10019`, `Priya Shah`, `12:00–1:00 PM`, 2, `12:14 PM`, `W 57th St`, 190, 370],
  [`500 8th Ave`, `New York, NY 10018`, `Garment District Studio`, `12:30–2:30 PM`, 3, `12:29 PM`, `8th Ave`, 160, 440],
]

export const demoDestinations: Destination[] = DESTINATION_ROWS.map(
  ([street, city, customer, timeWindow, pieces, eta, street2, x, y, note], index) => ({
    id: index + 1,
    street,
    city,
    customer,
    orderId: `9263${(8100 + index * 37).toString(16).toUpperCase()}`,
    receipt: `9263${(35522 + index * 53).toString(16).toUpperCase()}`,
    window: timeWindow,
    eta,
    pieces,
    note,
    street2,
    x,
    y,
  }),
)

export const DELIVERY_TASKS: DeliveryTask[] = [
  {
    id: `photo`,
    kind: `photo`,
    label: `Delivery Photo`,
    required: true,
  },
  {
    id: `scan`,
    kind: `scan`,
    label: `Scan Package Label`,
    required: true,
  },
  {
    id: `signature`,
    kind: `signature`,
    label: `Customer Signature`,
    required: true,
  },
  {
    id: `note`,
    kind: `note`,
    label: `Driver Note`,
    required: true,
  },
  {
    id: `code`,
    kind: `code`,
    label: `Delivery Code`,
    required: false,
  },
]

export const DELIVERY_CODE_OPTIONS: DeliveryCodeOption[] = [
  {
    code: `FDR`,
    label: `Front Door`,
    hint: `Left at the front door`,
  },
  {
    code: `BDR`,
    label: `Back Door`,
    hint: `Left at the back door`,
  },
  {
    code: `SDR`,
    label: `Side Door`,
    hint: `Left at the side door`,
  },
  {
    code: `LBX`,
    label: `Lockbox`,
    hint: `Placed in the lockbox`,
  },
  {
    code: `EAR`,
    label: `8:30 Release`,
    hint: `Early release at 8:30 AM`,
  },
  {
    code: `OTH`,
    label: `Other`,
    hint: `Describe it in a driver note`,
  },
]

export const FAILURE_REASONS = [`Recipient Not Home`, `Refused`, `No Access`, `Wrong Address`, `Damaged`, `Other`]

export const HANDOFF_OPTIONS = [`Handed to Recipient`, `Left at Front Desk`, `Left with Neighbor`, `Left at Door`]
