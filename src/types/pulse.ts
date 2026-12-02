/** A time window expressed in minutes since midnight. */
export interface MinuteWindow {
  start: number
  end: number
}

/** Hour tick on a Pulse timeline strip. */
export interface PulseStripTick {
  /** Minutes since midnight. */
  m: number
  label: string
}

/** A destination placed on a Pulse timeline strip. */
export interface PulseStripStop {
  /** Index in the destination list. */
  i: number
  /** Arrival estimate in minutes since midnight. */
  eta: number
  /** Delivery window in minutes since midnight. */
  w: MinuteWindow
  lane: number
  done: boolean
  now: boolean
  pick?: boolean
  focus: boolean
  late?: boolean
}

/** Entry in a Pulse event feed / log. */
export interface PulseFeedEvent {
  t: string
  icon: string
  title: string
  sub: string
  tone?: string
}
