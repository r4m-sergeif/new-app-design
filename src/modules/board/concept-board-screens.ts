import type { Component } from 'vue'
import NotInApp from '@/components/proto/NotInApp.vue'
import DarkView from '@/components/proto/DarkView.vue'
import DaylightAssets from '@/components/concepts/daylight/DaylightAssets.vue'
import DaylightFlow from '@/components/concepts/daylight/DaylightFlow.vue'
import Daylight from '@/components/concepts/daylight/Daylight.vue'
import Pulse from '@/components/concepts/pulse/Pulse.vue'
import Wayfinding from '@/components/concepts/wayfinding/Wayfinding.vue'
import { daylightAppGraph } from '@/modules/board-graphs/daylight-app-graph'
import { daylightRouteGraph } from '@/modules/board-graphs/daylight-route-graph'
import { pulseAppGraph } from '@/modules/board-graphs/pulse-app-graph'
import { pulseRouteGraph } from '@/modules/board-graphs/pulse-route-graph'
import { wayfindingAppGraph } from '@/modules/board-graphs/wayfinding-app-graph'
import WfoAssets from '@/components/concepts/wayfinding/WfoAssets.vue'
import WfoDriver from '@/components/concepts/wayfinding/WfoDriver.vue'
import WfoEdit from '@/components/concepts/wayfinding/WfoEdit.vue'
import WfoNav from '@/components/concepts/wayfinding/WfoNav.vue'
import WfoRoute from '@/components/concepts/wayfinding/WfoRoute.vue'
import type { KitDesign } from '@/modules/proto/board-screens'
import type { BoardEdge, BoardGraph, BoardGraphNode, BoardScreen, ScreenView } from '@/types/models'

export const WFO_ROW_ROUTE = 2.3

export const WFO_ROW_ROUTE_ACTIONS = 3.45

export const WFO_ROW_DRIVER = 4.6

export const WFO_ROW_ASSETS = 5.75

export const WFO_ROW_NAV = 6.9

export const WFO_ROW_EDIT_ROUTE = 8.05

export const WFO_ROW_EDIT_DESTINATION = 9.2

/** Returns a node factory for `component` screens with ids `wfo-<prefix>-<screen>`. */
export const createWfoNodeFactory =
  (component: Component, prefix: string) =>
  (screen: string, title: string, column: number, row: number): BoardGraphNode => ({
    id: `wfo-${prefix}-${screen}`,
    title,
    view: {
      component,
      props: {
        screen,
      },
    },
    c: column,
    r: row,
  })

export const wfoRouteNode = createWfoNodeFactory(WfoRoute, `r`)

export const wfoDriverNode = createWfoNodeFactory(WfoDriver, `d`)

export const wfoAssetsNode = createWfoNodeFactory(WfoAssets, `a`)

export const wfoNavNode = createWfoNodeFactory(WfoNav, `n`)

export const wfoEditNode = createWfoNodeFactory(WfoEdit, `e`)

export const wayfindingCoreFlowGraph: BoardGraph = {
  nodes: [
    wfoRouteNode(`empty`, `My Routes · Nothing Planned`, 0, WFO_ROW_ROUTE),
    wfoRouteNode(`settings`, `Plan · Set Up the Route`, 1, WFO_ROW_ROUTE),
    wfoRouteNode(`address`, `Plan · Add a Destination`, 2, WFO_ROW_ROUTE),
    wfoRouteNode(`dest`, `Plan · Destination Added`, 3, WFO_ROW_ROUTE),
    wfoRouteNode(`review`, `Plan · Review Destinations`, 4, WFO_ROW_ROUTE),
    wfoRouteNode(`planned`, `Route Planned · Ready to Go`, 5, WFO_ROW_ROUTE),
    wfoRouteNode(`day`, `My Routes · Resume`, 6, WFO_ROW_ROUTE),
    wfoRouteNode(`route`, `Route Level · Keep Going`, 7, WFO_ROW_ROUTE),
    wfoRouteNode(`stop`, `Destination Card · Street View`, 8, WFO_ROW_ROUTE),
    wfoRouteNode(`picker`, `Navigate With…`, 9, WFO_ROW_ROUTE),
    wfoRouteNode(`actions`, `Route Level · Actions`, 0, WFO_ROW_ROUTE_ACTIONS),
    wfoRouteNode(`stopactions`, `Destination Level · Actions`, 1, WFO_ROW_ROUTE_ACTIONS),
    wfoRouteNode(`finish`, `Finish the Route?`, 2, WFO_ROW_ROUTE_ACTIONS),
    wfoRouteNode(`ended`, `Route Finished`, 3, WFO_ROW_ROUTE_ACTIONS),
    wfoRouteNode(`late`, `Route Level · Running Late`, 4, WFO_ROW_ROUTE_ACTIONS),
    wfoRouteNode(`endedmore`, `Route Finished · More`, 5, WFO_ROW_ROUTE_ACTIONS),
    wfoDriverNode(`list`, `All Destinations`, 0, WFO_ROW_DRIVER),
    wfoDriverNode(`tasks`, `At the Door · Tasks`, 1, WFO_ROW_DRIVER),
    wfoDriverNode(`sign`, `Get a Signature`, 2, WFO_ROW_DRIVER),
    wfoDriverNode(`code`, `Delivery Code`, 3, WFO_ROW_DRIVER),
    wfoDriverNode(`scan`, `Scan Labels`, 4, WFO_ROW_DRIVER),
    wfoDriverNode(`photo`, `Proof Photo · Looks Good?`, 5, WFO_ROW_DRIVER),
    wfoDriverNode(`fail`, `Can't Deliver`, 6, WFO_ROW_DRIVER),
    wfoDriverNode(`failconfirm`, `Mark Failed?`, 7, WFO_ROW_DRIVER),
    wfoAssetsNode(`list`, `Assets · Depot Yard`, 0, WFO_ROW_ASSETS),
    wfoAssetsNode(`detail`, `Assets · Trailer Card`, 1, WFO_ROW_ASSETS),
    wfoAssetsNode(`scan`, `Assets · Scanner`, 2, WFO_ROW_ASSETS),
    wfoAssetsNode(`code`, `Assets · Enter Label Code`, 3, WFO_ROW_ASSETS),
    wfoAssetsNode(`match`, `Assets · Matched`, 4, WFO_ROW_ASSETS),
    wfoAssetsNode(`wrong`, `Assets · Wrong Asset`, 5, WFO_ROW_ASSETS),
    wfoNavNode(`live`, `Driving · Live Map`, 0, WFO_ROW_NAV),
    wfoNavNode(`mute`, `Driving · Muted`, 1, WFO_ROW_NAV),
    wfoNavNode(`free`, `Driving · Free Pan`, 2, WFO_ROW_NAV),
    wfoNavNode(`overview`, `Driving · Route Overview`, 3, WFO_ROW_NAV),
    wfoNavNode(`exit`, `Stop Navigating?`, 4, WFO_ROW_NAV),
    wfoNavNode(`late`, `Driving · Running Late`, 5, WFO_ROW_NAV),
    wfoEditNode(`edit`, `Edit Route`, 0, WFO_ROW_EDIT_ROUTE),
    wfoEditNode(`menu`, `Edit Route · Actions`, 1, WFO_ROW_EDIT_ROUTE),
    wfoEditNode(`import`, `Import Addresses`, 2, WFO_ROW_EDIT_ROUTE),
    wfoEditNode(`reopt`, `Re-optimize · Planning`, 3, WFO_ROW_EDIT_ROUTE),
    wfoEditNode(`delroute`, `Delete Route?`, 4, WFO_ROW_EDIT_ROUTE),
    wfoEditNode(`date`, `Start Date`, 5, WFO_ROW_EDIT_ROUTE),
    wfoEditNode(`time`, `Start Time`, 6, WFO_ROW_EDIT_ROUTE),
    wfoEditNode(`hint`, `Full Map · Long-press Hint`, 7, WFO_ROW_EDIT_ROUTE),
    wfoEditNode(`voice`, `Say the Address`, 0, WFO_ROW_EDIT_DESTINATION),
    wfoEditNode(`scan`, `Scan an Address`, 1, WFO_ROW_EDIT_DESTINATION),
    wfoEditNode(`mode`, `Scan · Scanning Mode`, 2, WFO_ROW_EDIT_DESTINATION),
    wfoEditNode(`stop`, `Destination Level · Edit Actions`, 3, WFO_ROW_EDIT_DESTINATION),
    wfoEditNode(`seq`, `Move to Another Place`, 4, WFO_ROW_EDIT_DESTINATION),
    wfoEditNode(`deldest`, `Delete Destination?`, 5, WFO_ROW_EDIT_DESTINATION),
    wfoEditNode(`start`, `Start Point`, 6, WFO_ROW_EDIT_DESTINATION),
  ],
  edges: [
    {
      from: `wfo-r-empty`,
      to: `wfo-r-settings`,
      label: `Plan new route`,
    },
    {
      from: `wfo-r-settings`,
      to: `wfo-r-address`,
      label: `Continue`,
    },
    {
      from: `wfo-r-settings`,
      to: `wfo-e-date`,
      label: `Start date`,
    },
    {
      from: `wfo-r-settings`,
      to: `wfo-e-time`,
      label: `Start time`,
    },
    {
      from: `wfo-r-address`,
      to: `wfo-r-dest`,
      label: `Pick address`,
    },
    {
      from: `wfo-r-address`,
      to: `wfo-e-voice`,
      label: `Mic`,
    },
    {
      from: `wfo-r-address`,
      to: `wfo-e-scan`,
      label: `Camera`,
    },
    {
      from: `wfo-r-address`,
      to: `wfo-e-import`,
      label: `Import addresses`,
    },
    {
      from: `wfo-r-dest`,
      to: `wfo-r-address`,
      label: `Next destination`,
    },
    {
      from: `wfo-r-dest`,
      to: `wfo-r-review`,
      label: `Go to route`,
    },
    {
      from: `wfo-r-review`,
      to: `wfo-r-planned`,
      label: `Slide to plan`,
    },
    {
      from: `wfo-r-planned`,
      to: `c-route`,
      label: `Slide to start`,
    },
    {
      from: `c-today`,
      to: `wfo-r-day`,
      label: `Day level`,
    },
    {
      from: `wfo-r-day`,
      to: `wfo-r-route`,
      label: `Slide to resume`,
    },
    {
      from: `wfo-r-route`,
      to: `wfo-r-stop`,
      label: `Now`,
    },
    {
      from: `wfo-r-route`,
      to: `wfo-r-actions`,
      label: `More`,
    },
    {
      from: `wfo-r-route`,
      to: `wfo-d-list`,
      label: `All destinations`,
    },
    {
      from: `c-stop`,
      to: `wfo-r-stop`,
      label: `Street view`,
    },
    {
      from: `wfo-r-stop`,
      to: `wfo-r-picker`,
      label: `Slide to navigate`,
    },
    {
      from: `wfo-r-stop`,
      to: `wfo-r-stopactions`,
      label: `More`,
    },
    {
      from: `wfo-r-picker`,
      to: `wfo-n-live`,
      label: `Route4Me Navigation`,
    },
    {
      from: `wfo-r-actions`,
      to: `wfo-r-finish`,
      label: `Finish route`,
    },
    {
      from: `wfo-r-actions`,
      to: `wfo-e-edit`,
      label: `Edit route`,
    },
    {
      from: `wfo-r-finish`,
      to: `wfo-r-ended`,
      label: `Finish route`,
    },
    {
      from: `wfo-r-route`,
      to: `wfo-r-late`,
      label: `Running late`,
    },
    {
      from: `wfo-r-ended`,
      to: `wfa-ended-stops`,
      label: `All destinations`,
    },
    {
      from: `wfo-r-ended`,
      to: `wfa-report`,
      label: `Route details`,
    },
    {
      from: `wfo-r-ended`,
      to: `wfo-r-endedmore`,
      label: `More`,
    },
    {
      from: `wfo-r-endedmore`,
      to: `wfa-search`,
      label: `Search in route`,
    },
    {
      from: `wfo-r-endedmore`,
      to: `wfa-duplicate`,
      label: `Duplicate route`,
    },
    {
      from: `wfo-r-endedmore`,
      to: `wfa-reopen`,
      label: `Reopen route`,
    },
    {
      from: `wfo-r-empty`,
      to: `wfa-levels`,
      label: `Menu`,
    },
    {
      from: `wfo-r-day`,
      to: `wfa-levels`,
      label: `Menu`,
    },
    {
      from: `c-route`,
      to: `wfa-levels`,
      label: `Menu`,
    },
    {
      from: `wfo-d-list`,
      to: `wfo-d-tasks`,
      label: `Arrived`,
    },
    {
      from: `wfo-d-list`,
      to: `wfo-n-live`,
      label: `Navigate`,
    },
    {
      from: `wfo-d-list`,
      to: `wfa-end`,
      label: `End route`,
    },
    {
      from: `wfo-d-fail`,
      to: `wfo-d-failconfirm`,
      label: `Mark failed`,
    },
    {
      from: `wfo-d-tasks`,
      to: `wfo-d-sign`,
      label: `Signature`,
    },
    {
      from: `wfo-d-tasks`,
      to: `wfo-d-code`,
      label: `Delivery code`,
    },
    {
      from: `wfo-d-tasks`,
      to: `wfo-d-scan`,
      label: `Scan labels`,
    },
    {
      from: `wfo-d-tasks`,
      to: `wfo-d-photo`,
      label: `Proof photo`,
    },
    {
      from: `wfo-d-tasks`,
      to: `wfo-d-fail`,
      label: `Can't complete`,
    },
    {
      from: `c-arrive`,
      to: `wfo-d-photo`,
      label: `Shutter`,
    },
    {
      from: `wfo-a-list`,
      to: `wfo-a-detail`,
      label: `Open asset`,
    },
    {
      from: `wfo-a-list`,
      to: `wfo-a-scan`,
      label: `Scan an asset`,
    },
    {
      from: `wfo-a-detail`,
      to: `wfo-a-scan`,
      label: `Scan to drop off`,
    },
    {
      from: `wfo-a-scan`,
      to: `wfo-a-code`,
      label: `Enter code instead`,
    },
    {
      from: `wfo-a-scan`,
      to: `wfo-a-match`,
      label: `Expected asset`,
    },
    {
      from: `wfo-a-scan`,
      to: `wfo-a-wrong`,
      label: `Unknown asset`,
    },
    {
      from: `wfo-n-live`,
      to: `wfo-n-mute`,
      label: `Sound off`,
    },
    {
      from: `wfo-n-mute`,
      to: `wfo-n-free`,
      label: `Pan map`,
    },
    {
      from: `wfo-n-free`,
      to: `wfo-n-overview`,
      label: `Route overview`,
    },
    {
      from: `wfo-n-live`,
      to: `wfo-n-exit`,
      label: `Close`,
    },
    {
      from: `wfo-n-live`,
      to: `wfo-d-tasks`,
      label: `Arrived`,
    },
    {
      from: `wfo-n-live`,
      to: `wfo-n-late`,
      label: `Traffic delay`,
    },
    {
      from: `wfo-e-edit`,
      to: `wfo-e-menu`,
      label: `More`,
    },
    {
      from: `wfo-e-menu`,
      to: `wfo-e-import`,
      label: `Import addresses`,
    },
    {
      from: `wfo-e-menu`,
      to: `wfo-e-reopt`,
      label: `Re-optimize`,
    },
    {
      from: `wfo-e-menu`,
      to: `wfo-e-delroute`,
      label: `Delete route`,
    },
    {
      from: `wfo-e-menu`,
      to: `wfo-r-settings`,
      label: `Route settings`,
    },
    {
      from: `wfo-e-edit`,
      to: `wfo-e-hint`,
      label: `Full map`,
    },
    {
      from: `wfo-e-edit`,
      to: `wfo-e-voice`,
      label: `Mic`,
    },
    {
      from: `wfo-e-edit`,
      to: `wfo-e-scan`,
      label: `Camera`,
    },
    {
      from: `wfo-e-scan`,
      to: `wfo-e-mode`,
      label: `Mode`,
    },
    {
      from: `wfo-e-edit`,
      to: `wfo-e-stop`,
      label: `Destination more`,
    },
    {
      from: `wfo-e-stop`,
      to: `wfo-e-seq`,
      label: `Move after…`,
    },
    {
      from: `wfo-e-stop`,
      to: `wfo-e-deldest`,
      label: `Delete destination`,
    },
    {
      from: `wfo-e-edit`,
      to: `wfo-e-start`,
      label: `Start more`,
    },
    {
      from: `wfo-e-edit`,
      to: `wfo-e-time`,
      label: `Start time`,
    },
  ],
}

export const CONCEPT_BOARD_COLUMN_WIDTH = 520

export const CONCEPT_BOARD_ROW_HEIGHT = 1020

/** A concept board card: id, concept screen name, title, column, row. */
export type ConceptScreenSpec = [id: string, screen: string, title: string, column: number, row: number]

export const conceptBoardScreens: BoardScreen[] = (
  [
    [`c-today`, `today`, `Start of Day`, 0, 0],
    [`c-route`, `route`, `Route in Progress`, 1, 0],
    [`c-stop`, `stop`, `Next Destination`, 2, 0],
    [`c-nav`, `nav`, `Driving`, 3, 0],
    [`c-arrive`, `arrive`, `At the Destination`, 4, 0],
    [`c-menu`, `menu`, `Menu and Account`, 0, 1.15],
  ] satisfies ConceptScreenSpec[]
).map(([id, screen, title, column, row]) => ({
  id,
  title,
  flow: `concept`,
  component: NotInApp,
  props: {
    title,
  },
  alt: {
    daylight: {
      component: Daylight,
      props: {
        screen,
      },
    },
    wayfinding: {
      component: Wayfinding,
      props: {
        screen,
      },
    },
    pulse: {
      component: Pulse,
      props: {
        screen,
      },
    },
  },
  x: column * CONCEPT_BOARD_COLUMN_WIDTH,
  y: row * CONCEPT_BOARD_ROW_HEIGHT,
}))

export const DAYLIGHT_FLOW_CONCEPT_SPECS: ConceptScreenSpec[] = [
  [`d-stops`, `stops`, `All Destinations`, 1, 1.15],
  [`d-photo`, `photo`, `Delivery Photo`, 4, 1.15],
  [`d-signature`, `signature`, `Signature`, 5, 1.15],
  [`d-scan`, `scan`, `Scan Packages`, 6, 1.15],
  [`d-scan-missing`, `scan-missing`, `Scan · Missing Package`, 7, 2.3],
  [`d-fail`, `fail`, `Can't Complete`, 5, 2.3],
  [`d-next`, `next`, `Delivered · Next Destination`, 4, 2.3],
  [`d-summary`, `summary`, `End of Day`, 6, 2.3],
  [`d-night`, `night`, `Night · Route`, 2, 1.15],
  [`d-night-nav`, `night-nav`, `Night · Driving`, 3, 1.15],
  [`d-plan`, `plan`, `Plan · Add Destinations`, 0, 2.3],
  [`d-plan-list`, `plan-list`, `Plan · Review and Optimize`, 1, 2.3],
  [`d-settings`, `settings`, `Account and Settings`, 0, 3.45],
]

export const DAYLIGHT_ASSETS_CONCEPT_SPECS: ConceptScreenSpec[] = [
  [`d-code`, `code`, `Delivery Code`, 7, 1.15],
  [`d-site`, `site`, `Assets · Yard Map`, 0, 4.6],
  [`d-asset`, `asset`, `Assets · Container Card`, 1, 4.6],
  [`d-ascan`, `scan`, `Assets · Scan Plate`, 2, 4.6],
  [`d-match`, `match`, `Assets · Matched`, 3, 4.6],
  [`d-wrong`, `wrong`, `Assets · Wrong Asset`, 4, 4.6],
]

/** Daylight rendering of a concept screen; `night` / `night-nav` are dark-theme Daylight screens. */
export const daylightFlowConceptView = (screen: string): ScreenView =>
  screen === `night`
    ? {
        component: DarkView,
        props: {
          screen: Daylight,
          view: {
            screen: `route`,
          },
        },
      }
    : screen === `night-nav`
      ? {
          component: DarkView,
          props: {
            screen: Daylight,
            view: {
              screen: `nav`,
            },
          },
        }
      : {
          component: DaylightFlow,
          props: {
            screen,
          },
        }

conceptBoardScreens.push(
  ...DAYLIGHT_FLOW_CONCEPT_SPECS.map(([id, screen, title, column, row]) => ({
    id,
    title,
    flow: `concept`,
    component: NotInApp,
    props: {
      title,
    },
    alt: {
      daylight: daylightFlowConceptView(screen),
    },
    x: column * CONCEPT_BOARD_COLUMN_WIDTH,
    y: row * CONCEPT_BOARD_ROW_HEIGHT,
  })),
)

conceptBoardScreens.push(
  ...DAYLIGHT_ASSETS_CONCEPT_SPECS.map(([id, screen, title, column, row]) => ({
    id,
    title,
    flow: `concept`,
    component: NotInApp,
    props: {
      title,
    },
    alt: {
      daylight: {
        component: DaylightAssets,
        props: {
          screen,
        },
      },
    },
    x: column * CONCEPT_BOARD_COLUMN_WIDTH,
    y: row * CONCEPT_BOARD_ROW_HEIGHT,
  })),
)

/** Concept flow graphs and the kit design whose board they belong to. */
export const CONCEPT_DESIGN_FLOW_GRAPHS: [design: KitDesign, graph: BoardGraph][] = [
  [`wayfinding`, wayfindingCoreFlowGraph],
  [`wayfinding`, wayfindingAppGraph],
  [`pulse`, pulseRouteGraph],
  [`pulse`, pulseAppGraph],
  [`daylight`, daylightRouteGraph],
  [`daylight`, daylightAppGraph],
]

for (const [design, graph] of CONCEPT_DESIGN_FLOW_GRAPHS)
  conceptBoardScreens.push(
    ...graph.nodes.map((node) => ({
      id: node.id,
      title: node.title,
      flow: `concept`,
      component: NotInApp,
      props: {
        title: node.title,
      },
      alt: {
        [design]: node.view,
      },
      x: node.c * CONCEPT_BOARD_COLUMN_WIDTH,
      y: node.r * CONCEPT_BOARD_ROW_HEIGHT,
    })),
  )

export const conceptBoardEdges: BoardEdge[] = [
  ...CONCEPT_DESIGN_FLOW_GRAPHS.flatMap(([, graph]) => graph.edges),
  {
    from: `c-today`,
    to: `c-route`,
    label: `Start route`,
  },
  {
    from: `c-route`,
    to: `c-stop`,
    label: `Next destination`,
  },
  {
    from: `c-stop`,
    to: `c-nav`,
    label: `Navigate`,
  },
  {
    from: `c-nav`,
    to: `c-arrive`,
    label: `Arrived`,
  },
  {
    from: `c-arrive`,
    to: `c-route`,
    label: `Complete`,
  },
  {
    from: `c-today`,
    to: `c-menu`,
    label: `Account pill`,
  },
  {
    from: `c-route`,
    to: `c-menu`,
    label: `Account pill`,
  },
  {
    from: `c-route`,
    to: `d-stops`,
    label: `All destinations`,
  },
  {
    from: `c-route`,
    to: `d-night`,
    label: `After sunset`,
  },
  {
    from: `d-night`,
    to: `d-night-nav`,
    label: `Navigate`,
  },
  {
    from: `c-arrive`,
    to: `d-photo`,
    label: `Photo`,
  },
  {
    from: `c-arrive`,
    to: `d-signature`,
    label: `Signature`,
  },
  {
    from: `c-arrive`,
    to: `d-scan`,
    label: `Scan`,
  },
  {
    from: `d-scan`,
    to: `d-scan-missing`,
    label: `Finish Scan · 2 of 3`,
  },
  {
    from: `c-arrive`,
    to: `d-next`,
    label: `Complete`,
  },
  {
    from: `c-arrive`,
    to: `d-fail`,
    label: `Can't complete`,
  },
  {
    from: `d-next`,
    to: `d-summary`,
    label: `Last destination done`,
  },
  {
    from: `c-menu`,
    to: `d-plan`,
    label: `New route`,
  },
  {
    from: `d-plan`,
    to: `d-plan-list`,
    label: `Review`,
  },
  {
    from: `d-plan-list`,
    to: `c-today`,
    label: `Plan Route`,
  },
  {
    from: `c-menu`,
    to: `d-settings`,
    label: `Settings`,
  },
  {
    from: `c-arrive`,
    to: `d-code`,
    label: `Delivery code`,
  },
  {
    from: `d-site`,
    to: `d-asset`,
    label: `Tap asset`,
  },
  {
    from: `d-asset`,
    to: `d-ascan`,
    label: `Scan`,
  },
  {
    from: `d-ascan`,
    to: `d-match`,
    label: `Expected asset`,
  },
  {
    from: `d-ascan`,
    to: `d-wrong`,
    label: `Unknown asset`,
  },
  {
    from: `c-route`,
    to: `d-site`,
    label: `Yard destination`,
  },
]
