import NotInApp from '@/components/proto/NotInApp.vue'
import AddAddress from '@/components/next/plan/AddAddress.vue'
import NewRouteSettings from '@/components/next/plan/NewRouteSettings.vue'
import PlanDestinationsList from '@/components/next/plan/PlanDestinationsList.vue'
import DriverApp from '@/components/next/DriverApp.vue'
import Moment from '@/components/next/Moment.vue'
import DriverDestinations from '@/components/next/route/DriverDestinations.vue'
import DestinationScreen from '@/components/next/stop/DestinationScreen.vue'
import DestinationActions from '@/components/next/stop/DestinationActions.vue'
import EndRoute from '@/components/next/route/EndRoute.vue'
import {
  SCREENSHOT_FLOWS,
  isKitDesign,
  screenshotBoardEdges,
  screenshotBoardNodes,
} from '@/modules/proto/board-screens'
import AddressInput from '@/components/current/AddressInput.vue'
import DestinationCard from '@/components/current/DestinationCard.vue'
import DestinationDetail from '@/components/current/DestinationDetail.vue'
import DestinationMenu from '@/components/current/DestinationMenu.vue'
import DestinationsList from '@/components/current/DestinationsList.vue'
import RouteOverview from '@/components/current/RouteOverview.vue'
import EndRouteDialog from '@/components/current/EndRouteDialog.vue'
import MyRoutes from '@/components/current/MyRoutes.vue'
import Navigation from '@/components/current/Navigation.vue'
import NavPicker from '@/components/current/NavPicker.vue'
import CurrentNewRouteSettings from '@/components/current/CurrentNewRouteSettings.vue'
import RouteActionMenu from '@/components/current/RouteActionMenu.vue'
import CurrentDeliveryCode from '@/components/current/CurrentDeliveryCode.vue'
import CurrentDriverDestinations from '@/components/current/CurrentDriverDestinations.vue'
import PodTasks from '@/components/current/PodTasks.vue'
import ScanLabel from '@/components/current/ScanLabel.vue'
import SignatureName from '@/components/current/SignatureName.vue'
import { conceptBoardEdges, conceptBoardScreens } from '@/modules/board/concept-board-screens'
import NewDestinationDetail from '@/components/next/plan/NewDestinationDetail.vue'
import MyRoutesEmpty from '@/components/next/route/MyRoutesEmpty.vue'
import NavAppSheet from '@/components/next/navigate/NavAppSheet.vue'
import RouteActions from '@/components/next/route/RouteActions.vue'
import type { BoardEdge, BoardFlowTab, BoardScreen, MapPoint, ScreenView, ViewProps } from '@/types/models'

export const FLOW_BOARD_FLOW_TABS: BoardFlowTab[] = [
  {
    id: `route`,
    name: `Plan & Drive`,
  },
  {
    id: `driver`,
    name: `Proof of Delivery`,
  },
  {
    id: `assets`,
    name: `Assets`,
  },
  ...SCREENSHOT_FLOWS,
]

export const FLOW_BOARD_COLUMN_WIDTH = 520

export const FLOW_BOARD_ROW_HEIGHT = 1020

export const FLOW_BOARD_DRIVER_Y_OFFSET = 3.6 * FLOW_BOARD_ROW_HEIGHT

/** Board position of a route flow card at grid `column` / `row`. */
export const routeFlowBoardPosition = (column: number, row: number): MapPoint => ({
  x: column * FLOW_BOARD_COLUMN_WIDTH,
  y: row * FLOW_BOARD_ROW_HEIGHT,
})

export const driverFlowBoardPosition = (column: number, row: number): MapPoint => ({
  x: column * FLOW_BOARD_COLUMN_WIDTH,
  y: FLOW_BOARD_DRIVER_Y_OFFSET + row * FLOW_BOARD_ROW_HEIGHT,
})

export const FLOW_BOARD_ASSETS_Y_OFFSET = 6120

export const assetsFlowBoardPosition = (column: number, row: number): MapPoint => ({
  x: column * FLOW_BOARD_COLUMN_WIDTH,
  y: FLOW_BOARD_ASSETS_Y_OFFSET + row * FLOW_BOARD_ROW_HEIGHT,
})

/** The redesigned driver app, opened at the state described by `view` (jump target, sheet, task…). */
export const driverAppNextView = (view: ViewProps): ScreenView => ({
  component: DriverApp,
  props: view,
})

export const notInAppPlaceholderView = (title: string) => ({
  component: NotInApp,
  props: {
    title,
  },
})

/** Replacements for the default "next" views of some screenshot cards, by card id. */
export const LEGACY_SCREEN_NEXT_VIEW_OVERRIDES: Record<string, ScreenView> = {
  't-more-ended': {
    component: RouteActions,
    props: {
      state: `ended`,
    },
  },
  't-reopen': driverAppNextView({
    jump: `summary-early`,
    sheet: `reopen`,
  }),
  't-resumed': driverAppNextView({
    jump: `summary-early`,
    reopened: true,
  }),
  't-sheet': driverAppNextView({
    jump: `next`,
    sheet: `list`,
  }),
  'v-classic': {
    component: DriverDestinations,
    props: {
      classic: true,
    },
  },
  'v-classic-menu': {
    component: DestinationActions,
    props: {
      classic: true,
    },
  },
  'v-classic-end': {
    component: DriverDestinations,
    props: {
      classic: true,
      ending: true,
    },
  },
  'v-classic-ended': driverAppNextView({
    jump: `summary-early`,
  }),
  'n-mute': {
    component: Moment,
    props: {
      screen: DriverApp,
      view: {
        jump: `navigate`,
        muted: true,
      },
    },
  },
  'n-free': {
    component: Moment,
    props: {
      screen: DriverApp,
      view: {
        jump: `navigate`,
        muted: true,
      },
      pill: `Re-center`,
      pillIcon: `navigate`,
    },
  },
}

export const applyLegacyNextViewOverrides = (screens: BoardScreen[]) =>
  screens.map((screen) =>
    LEGACY_SCREEN_NEXT_VIEW_OVERRIDES[screen.id]
      ? {
          ...screen,
          next: LEGACY_SCREEN_NEXT_VIEW_OVERRIDES[screen.id],
        }
      : screen,
  )

/** Every screen card of the flow board (hand-placed flows, screenshot cards and concept screens). */
export const flowBoardScreens: BoardScreen[] = [
  {
    id: `my-routes-empty`,
    title: `My Routes — Empty`,
    flow: `route`,
    component: MyRoutes,
    props: {
      state: `empty`,
    },
    next: {
      component: MyRoutesEmpty,
    },
    ...routeFlowBoardPosition(0, 0),
  },
  {
    id: `new-route-settings`,
    title: `New Route Settings`,
    flow: `route`,
    component: CurrentNewRouteSettings,
    next: {
      component: NewRouteSettings,
    },
    ...routeFlowBoardPosition(1, 0),
  },
  {
    id: `address-input`,
    title: `Add Address`,
    flow: `route`,
    component: AddressInput,
    next: {
      component: AddAddress,
    },
    ...routeFlowBoardPosition(2, 0),
  },
  {
    id: `destination-detail`,
    title: `Destination Detail`,
    flow: `route`,
    component: DestinationDetail,
    next: {
      component: NewDestinationDetail,
    },
    ...routeFlowBoardPosition(3, 0),
  },
  {
    id: `destinations-list`,
    title: `Destinations List`,
    flow: `route`,
    component: DestinationsList,
    next: {
      component: PlanDestinationsList,
    },
    ...routeFlowBoardPosition(4, 0),
  },
  {
    id: `route-overview-planned`,
    title: `Route Overview — Planned`,
    flow: `route`,
    component: RouteOverview,
    props: {
      state: `planned`,
    },
    next: driverAppNextView({
      jump: `overview`,
    }),
    ...routeFlowBoardPosition(5, 0),
  },
  {
    id: `my-routes`,
    title: `My Routes — Started`,
    flow: `route`,
    component: MyRoutes,
    props: {
      state: `started`,
    },
    next: driverAppNextView({
      jump: `today`,
      state: `started`,
    }),
    ...routeFlowBoardPosition(0, 1),
  },
  {
    id: `route-overview`,
    title: `Route Overview — Started`,
    flow: `route`,
    component: RouteOverview,
    props: {
      state: `started`,
    },
    next: driverAppNextView({
      jump: `next`,
    }),
    ...routeFlowBoardPosition(1, 1),
  },
  {
    id: `route-overview-late`,
    title: `Route Overview — Running Late`,
    flow: `route`,
    component: RouteOverview,
    props: {
      state: `started`,
    },
    next: driverAppNextView({
      jump: `next`,
      late: true,
    }),
    ...routeFlowBoardPosition(5, 1),
  },
  {
    id: `destination-card`,
    title: `Destination Card`,
    flow: `route`,
    component: DestinationCard,
    next: {
      component: DestinationScreen,
    },
    ...routeFlowBoardPosition(2, 1),
  },
  {
    id: `nav-picker`,
    title: `Navigation App Picker`,
    flow: `route`,
    component: NavPicker,
    next: {
      component: NavAppSheet,
    },
    ...routeFlowBoardPosition(3, 1),
  },
  {
    id: `navigation`,
    title: `Navigation`,
    flow: `route`,
    component: Navigation,
    next: driverAppNextView({
      jump: `navigate`,
    }),
    ...routeFlowBoardPosition(4, 1),
  },
  {
    id: `route-action-menu`,
    title: `Route Actions`,
    flow: `route`,
    component: RouteActionMenu,
    next: {
      component: RouteActions,
    },
    ...routeFlowBoardPosition(1, 2),
  },
  {
    id: `destination-menu`,
    title: `Destination Actions`,
    flow: `route`,
    component: DestinationMenu,
    next: {
      component: DestinationActions,
    },
    ...routeFlowBoardPosition(2, 2),
  },
  {
    id: `end-route`,
    title: `End Route`,
    flow: `route`,
    component: EndRouteDialog,
    next: {
      component: EndRoute,
    },
    ...routeFlowBoardPosition(3, 2),
  },
  {
    id: `route-ended`,
    title: `Route Ended`,
    flow: `route`,
    component: RouteOverview,
    props: {
      state: `ended`,
    },
    next: driverAppNextView({
      jump: `summary-early`,
    }),
    ...routeFlowBoardPosition(4, 2),
  },
  {
    id: `driver-list`,
    title: `Destinations List`,
    flow: `driver`,
    component: CurrentDriverDestinations,
    next: {
      component: DriverDestinations,
    },
    ...driverFlowBoardPosition(0, 0),
  },
  {
    id: `driver-pod`,
    title: `POD Tasks`,
    flow: `driver`,
    component: PodTasks,
    props: {
      done: 0,
    },
    next: driverAppNextView({
      jump: `tasks`,
    }),
    ...driverFlowBoardPosition(1, 0),
  },
  {
    id: `driver-signature`,
    title: `Signature Name`,
    flow: `driver`,
    component: SignatureName,
    next: driverAppNextView({
      jump: `tasks`,
      task: `signature`,
    }),
    ...driverFlowBoardPosition(2, 0),
  },
  {
    id: `driver-code`,
    title: `Delivery Code`,
    flow: `driver`,
    component: CurrentDeliveryCode,
    next: driverAppNextView({
      jump: `tasks`,
      task: `code`,
    }),
    ...driverFlowBoardPosition(2, 1),
  },
  {
    id: `driver-photo`,
    title: `Proof Photo`,
    flow: `driver`,
    ...notInAppPlaceholderView(`Proof Photo`),
    next: driverAppNextView({
      jump: `tasks`,
      task: `photo`,
    }),
    ...driverFlowBoardPosition(3, 1),
  },
  {
    id: `driver-fail`,
    title: `Can't Complete`,
    flow: `driver`,
    ...notInAppPlaceholderView(`Can't Complete`),
    next: driverAppNextView({
      jump: `fail`,
    }),
    ...driverFlowBoardPosition(1, 1),
  },
  {
    id: `assets-list`,
    title: `Destination Assets`,
    flow: `assets`,
    ...notInAppPlaceholderView(`Destination Assets`),
    next: driverAppNextView({
      jump: `tasks`,
      assets: `list`,
    }),
    ...assetsFlowBoardPosition(0, 0),
  },
  {
    id: `assets-detail`,
    title: `Asset Detail`,
    flow: `assets`,
    ...notInAppPlaceholderView(`Asset Detail`),
    next: driverAppNextView({
      jump: `tasks`,
      assets: `detail`,
    }),
    ...assetsFlowBoardPosition(1, 0),
  },
  {
    id: `assets-scan`,
    title: `Scan Asset`,
    flow: `assets`,
    ...notInAppPlaceholderView(`Scan Asset`),
    next: driverAppNextView({
      jump: `tasks`,
      assets: `scanner`,
    }),
    ...assetsFlowBoardPosition(2, 0),
  },
  {
    id: `assets-match`,
    title: `Scan Matched`,
    flow: `assets`,
    ...notInAppPlaceholderView(`Scan Matched`),
    next: driverAppNextView({
      jump: `tasks`,
      assets: `matched`,
    }),
    ...assetsFlowBoardPosition(3, 0),
  },
  {
    id: `assets-problem`,
    title: `Wrong Asset`,
    flow: `assets`,
    ...notInAppPlaceholderView(`Wrong Asset`),
    next: driverAppNextView({
      jump: `tasks`,
      assets: `problem`,
    }),
    ...assetsFlowBoardPosition(3, 1),
  },
  {
    id: `driver-scan`,
    title: `Scan Label`,
    flow: `driver`,
    component: ScanLabel,
    next: driverAppNextView({
      jump: `tasks`,
      task: `scan`,
    }),
    ...driverFlowBoardPosition(3, 0),
  },
  ...applyLegacyNextViewOverrides(screenshotBoardNodes),
  ...conceptBoardScreens,
].filter(
  (screen) =>
    ![
      `navigation`,
      `n-map`,
      `n-mute`,
      `n-free`,
      `n-exit`,
      `n-overview`,
      `h-locations`,
      `h-contact`,
      `h-contact-search`,
      `h-contact-picked`,
      `h-contact-form`,
      `h-locmap`,
      `a-options`,
      `a-invalid`,
      `a-filled`,
      `a-password`,
      `a-pass-empty`,
      `a-sso`,
      `a-forgot`,
    ].includes(screen.id),
)

export const flowBoardEdges: BoardEdge[] = [
  {
    from: `my-routes-empty`,
    to: `new-route-settings`,
    label: `Plan New Route`,
  },
  {
    from: `new-route-settings`,
    to: `address-input`,
    label: `Confirm`,
  },
  {
    from: `address-input`,
    to: `destination-detail`,
    label: `Select address`,
  },
  {
    from: `destination-detail`,
    to: `address-input`,
    label: `Add Next Destination`,
  },
  {
    from: `destination-detail`,
    to: `destinations-list`,
    label: `Go to Route`,
  },
  {
    from: `destinations-list`,
    to: `route-overview-planned`,
    label: `Hold to Plan Route`,
  },
  {
    from: `route-overview-planned`,
    to: `destination-card`,
    label: `Start Route`,
  },
  {
    from: `my-routes`,
    to: `route-overview`,
    label: `Resume Route`,
  },
  {
    from: `route-overview`,
    to: `destination-card`,
    label: `Tap destination`,
  },
  {
    from: `destination-card`,
    to: `nav-picker`,
    label: `Navigate`,
  },
  {
    from: `nav-picker`,
    to: `navigation`,
    label: `In-App Navigation`,
  },
  {
    from: `navigation`,
    to: `destination-card`,
    label: `Arrived`,
  },
  {
    from: `destination-card`,
    to: `destination-menu`,
    label: `⋯`,
  },
  {
    from: `route-overview`,
    to: `route-action-menu`,
    label: `⋯`,
  },
  {
    from: `route-action-menu`,
    to: `end-route`,
    label: `End Route`,
  },
  {
    from: `end-route`,
    to: `route-ended`,
    label: `Yes`,
  },
  {
    from: `route-overview`,
    to: `route-overview-late`,
    label: `Running late`,
  },
  {
    from: `route-overview-planned`,
    to: `route-action-menu`,
    label: `⋯`,
  },
  {
    from: `route-action-menu`,
    to: `t-details`,
    label: `Route Details`,
  },
  {
    from: `driver-list`,
    to: `route-action-menu`,
    label: `⋯`,
  },
  {
    from: `driver-list`,
    to: `t-info`,
    label: `ⓘ`,
  },
  {
    from: `destination-menu`,
    to: `t-info`,
    label: `Destination Info`,
  },
  {
    from: `v-classic-menu`,
    to: `t-info`,
    label: `Destination Info`,
  },
  {
    from: `t-more-ended`,
    to: `t-details`,
    label: `Route Details`,
  },
  {
    from: `driver-list`,
    to: `driver-pod`,
    label: `Arrived · Set Status`,
  },
  {
    from: `driver-pod`,
    to: `driver-signature`,
    label: `Signature`,
  },
  {
    from: `driver-pod`,
    to: `driver-code`,
    label: `Delivery code`,
  },
  {
    from: `driver-pod`,
    to: `driver-scan`,
    label: `Scan label`,
  },
  {
    from: `driver-pod`,
    to: `driver-photo`,
    label: `Photo`,
  },
  {
    from: `driver-pod`,
    to: `driver-fail`,
    label: `Can't Complete`,
  },
  {
    from: `assets-list`,
    to: `assets-detail`,
    label: `Open asset`,
  },
  {
    from: `assets-detail`,
    to: `assets-scan`,
    label: `Scan to Drop Off`,
  },
  {
    from: `assets-scan`,
    to: `assets-match`,
    label: `Expected asset`,
  },
  {
    from: `assets-scan`,
    to: `assets-problem`,
    label: `Unknown asset`,
  },
  ...screenshotBoardEdges,
  ...conceptBoardEdges,
]

export const findFlowBoardScreen = (id: string) => flowBoardScreens.find((screen) => screen.id === id)

/**
 * The view to render for `screen` in `design`: the kit design's own rendering (or a placeholder),
 * the redesigned view, or — for the `current` design — the current app screen.
 */
export const resolveFlowBoardScreenView = (screen: BoardScreen, design: string): ScreenView =>
  screen.alt?.[design] ??
  (isKitDesign(design)
    ? notInAppPlaceholderView(screen.title)
    : design !== `current` && screen.next
      ? screen.next
      : {
          component: screen.component,
          props: screen.props,
        })

export const isFlowBoardScreenVisibleInDesign = (screen: BoardScreen, design: string) =>
  isKitDesign(design) ? !!screen.alt?.[design] : screen.flow !== `concept`
