import type { Component } from 'vue'

/** Props bag passed to a dynamically rendered component (`<component :is v-bind>`). */
export type ViewProps = Record<string, unknown>

/** A component together with the props it is rendered with on the board or in the phone frame. */
export interface ScreenView {
  component: Component
  props?: ViewProps
}

/** A transition arrow between two board screens. */
export interface BoardEdge {
  from: string
  to: string
  label: string
}

/** A screen of a concept design flow graph, placed on the board grid by column (`c`) and row (`r`). */
export interface BoardGraphNode {
  id: string
  title: string
  view: ScreenView
  c: number
  r: number
}

/** The screens and transitions of one concept design flow. */
export interface BoardGraph {
  nodes: BoardGraphNode[]
  edges: BoardEdge[]
}

/** A screen card placed on the flow board, positioned in board pixels. */
export interface BoardScreen {
  id: string
  title: string
  /** Flow tab the screen belongs to (`route`, `driver`, `assets`, a screenshot flow id or `concept`). */
  flow: string
  /** The "current app" rendering of the screen. */
  component: Component
  props?: ViewProps
  /** The redesigned ("next") rendering of the screen. */
  next?: ScreenView
  /** Renderings of the screen in the concept kit designs, keyed by kit design id. */
  alt?: Partial<Record<string, ScreenView>>
  x: number
  y: number
}

/** A point in demo map coordinates. */
export interface MapPoint {
  x: number
  y: number
}

/** A flow tab of the board (filters which screens are shown). */
export interface BoardFlowTab {
  id: string
  name: string
}

/** An option row of a picker sheet. */
export interface PickerOption {
  label: string
  hint?: string
  /** Preview tile style (map type pickers). */
  art?: string
}
