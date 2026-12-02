// Shared data shapes for the base UI kit (src/components/ui, src/components/next/*.vue).

/** Avatar shown by AvatarStack. */
export interface AvatarPerson {
  initials: string
  name: string
  color: string
}

/** A label/value cell rendered by KpiStrip and MetricRow. */
export interface MetricItem {
  label: string
  value: string | number
  tone?: string
  unit?: string
}

/** A label/value cell rendered by FieldGrid. */
export interface FieldItem {
  label: string
  value: string | number
  wide?: boolean
  mono?: boolean
}

/** A tab of the Segmented control. */
export interface SegmentOption<T = string> {
  value: T
  label: string
  count?: number
}

/** Neighbouring destination shown by CardPager. */
export interface PagerStop {
  street: string
}

/** A row of ActionSheet (rendered with ActionRow). */
export interface ActionItem {
  label: string
  hint?: string
  icon?: string
  tone?: string
  chevron?: boolean
}

/** A titled group of actions in ActionSheet. */
export interface ActionGroup {
  label?: string
  items: ActionItem[]
}

/** The vehicle marker drawn by MapView / RealMap (`angle` is only used in `nav` mode). */
export interface MapVehicle {
  x: number
  y: number
  angle?: number
}
