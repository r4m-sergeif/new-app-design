import type { Component } from 'vue'
import { createSyncedSettings } from '@/modules/proto/synced-settings'
import type { BoardEdge, BoardFlowTab, BoardScreen, PickerOption, ScreenView, ViewProps } from '@/types/models'
import NotInApp from '@/components/proto/NotInApp.vue'
import Shot from '@/components/current/Shot.vue'
import DestinationInfo from '@/components/next/stop/DestinationInfo.vue'
import NewRouteSettings from '@/components/next/plan/NewRouteSettings.vue'
import PlanDestinationsList from '@/components/next/plan/PlanDestinationsList.vue'
import AddressScanner from '@/components/next/plan/AddressScanner.vue'
import SettingsPage from '@/components/next/menu/SettingsPage.vue'
import MenuDrawer from '@/components/next/menu/MenuDrawer.vue'
import NavOverview from '@/components/next/navigate/NavOverview.vue'
import RouteReport from '@/components/next/route/RouteReport.vue'
import DriverApp from '@/components/next/DriverApp.vue'
import AccountPage from '@/components/next/menu/AccountPage.vue'
import ActionSheet from '@/components/next/ActionSheet.vue'
import AuthFlow from '@/components/next/menu/AuthFlow.vue'
import ConfirmSheet from '@/components/next/ConfirmSheet.vue'
import DarkView from '@/components/proto/DarkView.vue'
import DateTimeSheet from '@/components/next/plan/DateTimeSheet.vue'
import EditDestinationMap from '@/components/next/plan/EditDestinationMap.vue'
import EditDurationSheet from '@/components/next/plan/EditDurationSheet.vue'
import EditMoveSheet from '@/components/next/plan/EditMoveSheet.vue'
import LocationsFlow from '@/components/next/menu/LocationsFlow.vue'
import Moment from '@/components/next/Moment.vue'
import PickerSheet from '@/components/next/PickerSheet.vue'
import ProgressSheet from '@/components/next/ProgressSheet.vue'
import RoutesCalendar from '@/components/next/menu/RoutesCalendar.vue'
import RouteSearch from '@/components/next/route/RouteSearch.vue'
import SupportFlow from '@/components/next/menu/SupportFlow.vue'
import Tabbed from '@/components/next/menu/Tabbed.vue'
import VoiceSheet from '@/components/next/plan/VoiceSheet.vue'
import DriverDestinations from '@/components/next/route/DriverDestinations.vue'
import DestinationScreen from '@/components/next/stop/DestinationScreen.vue'
import DestinationActions from '@/components/next/stop/DestinationActions.vue'
import EndRoute from '@/components/next/route/EndRoute.vue'
import $c from '@/assets/img/$c.webp'
import Ac from '@/assets/img/Ac.webp'
import Aee from '@/assets/img/Aee.webp'
import Bc from '@/assets/img/Bc.webp'
import Bee from '@/assets/img/Bee.webp'
import Cee from '@/assets/img/Cee.webp'
import Dee from '@/assets/img/Dee.webp'
import Eee from '@/assets/img/Eee.webp'
import Fc from '@/assets/img/Fc.webp'
import Fee from '@/assets/img/Fee.webp'
import Gc from '@/assets/img/Gc.webp'
import Gee from '@/assets/img/Gee.webp'
import Hc from '@/assets/img/Hc.webp'
import Hee from '@/assets/img/Hee.webp'
import Ic from '@/assets/img/Ic.webp'
import Iee from '@/assets/img/Iee.webp'
import Jc from '@/assets/img/Jc.webp'
import Jee from '@/assets/img/Jee.webp'
import Kc from '@/assets/img/Kc.webp'
import Kee from '@/assets/img/Kee.webp'
import Lc from '@/assets/img/Lc.webp'
import Lee from '@/assets/img/Lee.webp'
import Mc from '@/assets/img/Mc.webp'
import Mee from '@/assets/img/Mee.webp'
import Nc from '@/assets/img/Nc.webp'
import Nee from '@/assets/img/Nee.webp'
import Oee from '@/assets/img/Oee.webp'
import Pc from '@/assets/img/Pc.webp'
import Pee from '@/assets/img/Pee.webp'
import Qc from '@/assets/img/Qc.webp'
import Rc from '@/assets/img/Rc.webp'
import Ree from '@/assets/img/Ree.webp'
import See from '@/assets/img/See.webp'
import Sl from '@/assets/img/Sl.webp'
import Tee from '@/assets/img/Tee.webp'
import Uc from '@/assets/img/Uc.webp'
import Uee from '@/assets/img/Uee.webp'
import Vc from '@/assets/img/Vc.webp'
import Vee from '@/assets/img/Vee.webp'
import Wc from '@/assets/img/Wc.webp'
import Wee from '@/assets/img/Wee.webp'
import Xc from '@/assets/img/Xc.webp'
import Xee from '@/assets/img/Xee.webp'
import Yee from '@/assets/img/Yee.webp'
import Zc from '@/assets/img/Zc.webp'
import Zee from '@/assets/img/Zee.webp'
import _ee from '@/assets/img/_ee.webp'
import _l from '@/assets/img/_l.webp'
import al from '@/assets/img/al.webp'
import bee from '@/assets/img/bee.webp'
import bl from '@/assets/img/bl.webp'
import cl from '@/assets/img/cl.webp'
import dl from '@/assets/img/dl.webp'
import el from '@/assets/img/el.webp'
import fl from '@/assets/img/fl.webp'
import gee from '@/assets/img/gee.webp'
import gl from '@/assets/img/gl.webp'
import hl from '@/assets/img/hl.webp'
import il from '@/assets/img/il.webp'
import jc from '@/assets/img/jc.webp'
import jee from '@/assets/img/jee.webp'
import kc from '@/assets/img/kc.webp'
import kee from '@/assets/img/kee.webp'
import ll from '@/assets/img/ll.webp'
import ml from '@/assets/img/ml.webp'
import nl from '@/assets/img/nl.webp'
import ol from '@/assets/img/ol.webp'
import pl from '@/assets/img/pl.webp'
import qc from '@/assets/img/qc.webp'
import qee from '@/assets/img/qee.webp'
import rl from '@/assets/img/rl.webp'
import sl from '@/assets/img/sl.webp'
import tl from '@/assets/img/tl.webp'
import ul from '@/assets/img/ul.webp'
import vee from '@/assets/img/vee.webp'
import vl from '@/assets/img/vl.webp'
import wee from '@/assets/img/wee.webp'
import xee from '@/assets/img/xee.webp'
import xl from '@/assets/img/xl.webp'
import yee from '@/assets/img/yee.webp'
import yl from '@/assets/img/yl.webp'
import zc from '@/assets/img/zc.webp'
import zee from '@/assets/img/zee.webp'

/** Screenshot image URLs of the current app, keyed by their original asset path. */
export const SCREENSHOT_IMAGES: Record<string, string> = Object.assign({
  '../assets/v58/02-side-menu.webp': kc,
  '../assets/v58/04-routes-calendar-month.webp': Ac,
  '../assets/v58/05-routes-day-with-route.webp': jc,
  '../assets/v58/06-route-details.webp': Mc,
  '../assets/v58/07-route-details-distance.webp': Nc,
  '../assets/v58/08-route-details-utilization.webp': Pc,
  '../assets/v58/09-route-details-financial.webp': Fc,
  '../assets/v58/10-ended-route-more.webp': Ic,
  '../assets/v58/11-search-in-route.webp': Lc,
  '../assets/v58/12-search-in-route-results.webp': Rc,
  '../assets/v58/13-search-in-route-empty.webp': zc,
  '../assets/v58/14-duplicate-route.webp': Bc,
  '../assets/v58/15-reopen-route-confirm.webp': Vc,
  '../assets/v58/16-route-resumed-home.webp': Hc,
  '../assets/v58/17-destination-info.webp': Uc,
  '../assets/v58/18-destination-info-visit.webp': Wc,
  '../assets/v58/30-settings-p2.webp': Gc,
  '../assets/v58/30-settings.webp': Kc,
  '../assets/v58/31-settings-language.webp': qc,
  '../assets/v58/32-settings-map-type.webp': Jc,
  '../assets/v58/34-default-route-settings.webp': Xc,
  '../assets/v58/35-default-service-time.webp': Zc,
  '../assets/v58/36-default-route-end.webp': Qc,
  '../assets/v58/37-default-optimization-off.webp': $c,
  '../assets/v58/38-navigation-settings.webp': el,
  '../assets/v58/39-nav-default-app.webp': tl,
  '../assets/v58/40-nav-mode.webp': nl,
  '../assets/v58/41-nav-color-scheme.webp': rl,
  '../assets/v58/42-nav-speed-limit.webp': il,
  '../assets/v58/43-nav-traffic-on.webp': al,
  '../assets/v58/44-settings-theme-manual.webp': ol,
  '../assets/v58/45-settings-dark.webp': sl,
  '../assets/v58/46-side-menu-dark.webp': cl,
  '../assets/v58/47-all-routes-dark.webp': ll,
  '../assets/v58/47b-routes-day-dark.webp': ul,
  '../assets/v58/48-home-dark.webp': dl,
  '../assets/v58/49-route-map-dark.webp': fl,
  '../assets/v58/50-route-home-dark.webp': pl,
  '../assets/v58/51-destinations-list-dark.webp': ml,
  '../assets/v58/52-locations.webp': hl,
  '../assets/v58/53-add-contact.webp': gl,
  '../assets/v58/54-add-contact-search.webp': _l,
  '../assets/v58/55-add-contact-picked.webp': vl,
  '../assets/v58/56-contact-details-form.webp': yl,
  '../assets/v58/57-locations-map.webp': bl,
  '../assets/v58/58-help.webp': xl,
  '../assets/v58/59-help-live-chat.webp': Sl,
  '../assets/v58/60-share-feedback.webp': gee,
  '../assets/v58/61-share-feedback-thanks.webp': _ee,
  '../assets/v58/62-sign-in.webp': vee,
  '../assets/v58/63-sign-in-options.webp': yee,
  '../assets/v58/64-sign-in-email-filled.webp': bee,
  '../assets/v58/65-sign-in-email-invalid.webp': xee,
  '../assets/v58/66-sign-in-next.webp': See,
  '../assets/v58/67-sign-in-password-empty.webp': Cee,
  '../assets/v58/68-forgot-password.webp': wee,
  '../assets/v58/69-sign-in-sso.webp': Tee,
  '../assets/v58/72-edit-route.webp': Eee,
  '../assets/v58/73-edit-route-end-menu.webp': Dee,
  '../assets/v58/74-import-addresses.webp': Oee,
  '../assets/v58/76-date-picker.webp': kee,
  '../assets/v58/77-time-picker.webp': Aee,
  '../assets/v58/78-map-info.webp': jee,
  '../assets/v58/79-voice-input.webp': Mee,
  '../assets/v58/80-recognize-addresses.webp': Nee,
  '../assets/v58/81-recognize-menu.webp': Pee,
  '../assets/v58/82-stop-menu.webp': Fee,
  '../assets/v58/83-move-to-sequence.webp': Iee,
  '../assets/v58/84-delete-destination-confirm.webp': Lee,
  '../assets/v58/85-start-menu.webp': Ree,
  '../assets/v58/86-delete-route-confirm.webp': zee,
  '../assets/v58/87-reoptimize.webp': Bee,
  '../assets/v58/88-destination-card-2.webp': Vee,
  '../assets/v58/89-route-sheet-expanded.webp': Hee,
  '../assets/v58/91-classic-route-view.webp': Uee,
  '../assets/v58/92-classic-stop-menu.webp': Wee,
  '../assets/v58/93-nav-map-toast.webp': Gee,
  '../assets/v58/94-nav-mute.webp': Kee,
  '../assets/v58/95-nav-free-pan-recenter.webp': qee,
  '../assets/v58/96-nav-route-overview.webp': Jee,
  '../assets/v58/97-nav-exit.webp': Yee,
  '../assets/v58/98-classic-end-route.webp': Xee,
  '../assets/v58/99-classic-route-ended.webp': Zee,
})

export const screenshotUrl = (file: string) => SCREENSHOT_IMAGES[`../assets/v58/${file}.webp`]

export const SCREENSHOT_FLOWS: BoardFlowTab[] = [
  {
    id: `menu`,
    name: `Main Menu`,
  },
  {
    id: `tools`,
    name: `Route Tools`,
  },
  {
    id: `editing`,
    name: `Route Editing`,
  },
  {
    id: `settings`,
    name: `Settings`,
  },
  {
    id: `support`,
    name: `Help & Feedback`,
  },
]

export const BOARD_COLUMN_WIDTH = 520

export const BOARD_ROW_HEIGHT = 1020

/** Number of board rows each screenshot flow occupies. */
export const FLOW_ROW_COUNTS: [flow: string, rows: number][] = [
  [`menu`, 2],
  [`tools`, 3],
  [`editing`, 4],
  [`settings`, 3],
  [`support`, 1],
]

export const FIRST_FLOW_ROW = 8.6

export const FLOW_ROW_GAP = 0.6

/** First board row of each screenshot flow. */
export const flowRowOffsets: Record<string, number> = {}

FLOW_ROW_COUNTS.reduce((offset, [flow, rows]) => {
  flowRowOffsets[flow] = offset
  return offset + rows + FLOW_ROW_GAP
}, FIRST_FLOW_ROW)

/** A screenshot card: id, screenshot file name (empty when the screen is not in the app), title, column, row. */
export type ScreenshotSpec = [id: string, file: string, title: string, column: number, row: number]

export const SCREENSHOTS_BY_FLOW: Record<string, ScreenshotSpec[]> = {
  menu: [
    [`m-side`, `02-side-menu`, `Side Menu`, 0, 0],
    [`m-calendar`, `04-routes-calendar-month`, `My Routes — Month`, 1, 0],
    [`m-day`, `05-routes-day-with-route`, `My Routes — Day with Route`, 2, 0],
    [`m-tab-today`, ``, `Menu A · Today with Tab Bar`, 0, 1],
    [`m-tab-routes`, ``, `Menu A · Routes Tab`, 1, 1],
    [`m-tab-you`, ``, `Menu A · You Tab`, 2, 1],
    [`m-hub`, ``, `Menu B · Account Hub`, 4, 1],
  ],
  tools: [
    [`t-details`, `06-route-details`, `Route Details — General`, 0, 0],
    [`t-distance`, `07-route-details-distance`, `Route Details — Distance & Duration`, 1, 0],
    [`t-util`, `08-route-details-utilization`, `Route Details — Utilization`, 2, 0],
    [`t-fin`, `09-route-details-financial`, `Route Details — Financial`, 3, 0],
    [`t-more-ended`, `10-ended-route-more`, `Ended Route — More`, 0, 1],
    [`t-search`, `11-search-in-route`, `Search in Route`, 1, 1],
    [`t-search-res`, `12-search-in-route-results`, `Search — Results`, 2, 1],
    [`t-search-empty`, `13-search-in-route-empty`, `Search — No Results`, 3, 1],
    [`t-duplicate`, `14-duplicate-route`, `Duplicate Route`, 4, 1],
    [`t-reopen`, `15-reopen-route-confirm`, `Resume Route Now?`, 5, 1],
    [`t-copied`, ``, `Route Copied`, 5, 2],
    [`t-resumed`, `16-route-resumed-home`, `Route Resumed`, 0, 2],
    [`t-info`, `17-destination-info`, `Destination Info — Order`, 1, 2],
    [`t-info-visit`, `18-destination-info-visit`, `Destination Info — Visit Details`, 2, 2],
    [`t-card-2`, `88-destination-card-2`, `Next Destination (2/2)`, 3, 2],
    [`t-sheet`, `89-route-sheet-expanded`, `Route Sheet — Expanded`, 4, 2],
  ],
  editing: [
    [`e-edit`, `72-edit-route`, `Edit Route`, 0, 0],
    [`e-menu`, `73-edit-route-end-menu`, `Edit Route — Menu`, 1, 0],
    [`e-import`, `74-import-addresses`, `Import Addresses`, 2, 0],
    [`e-reopt`, `87-reoptimize`, `Re-optimize — Planning`, 3, 0],
    [`e-delete-route`, `86-delete-route-confirm`, `Delete Route?`, 4, 0],
    [`e-saved`, ``, `Edit Route — Saved`, 0, 1],
    [`e-settings`, ``, `Route Settings`, 1, 1],
    [`e-date`, `76-date-picker`, `Start Date Picker`, 2, 1],
    [`e-time`, `77-time-picker`, `Start Time Picker`, 3, 1],
    [`e-mapinfo`, `78-map-info`, `Map Hint — Long Press`, 0, 2],
    [`e-voice`, `79-voice-input`, `Voice Address Input`, 1, 2],
    [`e-scan`, `80-recognize-addresses`, `Scan Address`, 2, 2],
    [`e-scan-mode`, `81-recognize-menu`, `Scan Address — Mode`, 3, 2],
    [`e-stop-menu`, `82-stop-menu`, `Destination Menu`, 0, 3],
    [`e-seq`, `83-move-to-sequence`, `Move To Sequence No.`, 1, 3],
    [`e-del-dest`, `84-delete-destination-confirm`, `Delete Destination?`, 2, 3],
    [`e-start-menu`, `85-start-menu`, `Start Point Menu`, 3, 3],
  ],
  navstates: [
    [`n-map`, `93-nav-map-toast`, `Navigation — Live Map`, 0, 0],
    [`n-mute`, `94-nav-mute`, `Navigation — Muted`, 1, 0],
    [`n-free`, `95-nav-free-pan-recenter`, `Navigation — Free Pan`, 2, 0],
    [`n-overview`, `96-nav-route-overview`, `Navigation — Route Overview`, 3, 0],
    [`n-exit`, `97-nav-exit`, `Exit Navigation?`, 4, 0],
  ],
  settings: [
    [`s-settings`, `30-settings`, `Settings`, 0, 0],
    [`s-settings-2`, `30-settings-p2`, `Settings — Scrolled`, 1, 0],
    [`s-default`, `34-default-route-settings`, `Default Route Settings`, 2, 0],
    [`s-service`, `35-default-service-time`, `Default Service Time`, 3, 0],
    [`s-end`, `36-default-route-end`, `Default Route End`, 4, 0],
    [`s-opt-off`, `37-default-optimization-off`, `Optimization Off`, 5, 0],
    [`s-language`, `31-settings-language`, `Language`, 0, 1],
    [`s-maptype`, `32-settings-map-type`, `Map Type`, 1, 1],
    [`s-theme`, `44-settings-theme-manual`, `Theme — Manual`, 2, 1],
    [`s-nav`, `38-navigation-settings`, `Navigation Settings`, 0, 2],
    [`s-nav-app`, `39-nav-default-app`, `Default Navigation App`, 1, 2],
    [`s-nav-mode`, `40-nav-mode`, `Navigation Mode`, 2, 2],
    [`s-color`, `41-nav-color-scheme`, `Color Scheme`, 3, 2],
    [`s-speed`, `42-nav-speed-limit`, `Show Speed Limit`, 4, 2],
    [`s-traffic`, `43-nav-traffic-on`, `Live Traffic On`, 5, 2],
  ],
  account: [
    [`a-options`, `63-sign-in-options`, `Sign-in Options`, 0, 0],
    [`a-invalid`, `65-sign-in-email-invalid`, `Email — Invalid`, 1, 0],
    [`a-filled`, `64-sign-in-email-filled`, `Email — Filled`, 2, 0],
    [`a-password`, `66-sign-in-next`, `Sign in with Password`, 3, 0],
    [`a-pass-empty`, `67-sign-in-password-empty`, `Password — Empty`, 4, 0],
    [`a-sso`, `69-sign-in-sso`, `Single Sign-on`, 1, 1],
    [`a-forgot`, `68-forgot-password`, `Forgot Password`, 3, 1],
  ],
  support: [
    [`h-locations`, `52-locations`, `Locations — Empty`, 0, 0],
    [`h-contact`, `53-add-contact`, `Add Contact — Map`, 1, 0],
    [`h-contact-search`, `54-add-contact-search`, `Add Contact — Search`, 2, 0],
    [`h-contact-picked`, `55-add-contact-picked`, `Add Contact — Picked`, 3, 0],
    [`h-contact-form`, `56-contact-details-form`, `Contact Details`, 4, 0],
    [`h-locmap`, `57-locations-map`, `Locations Map`, 1, 1],
    [`h-help`, `58-help`, `Help`, 0, 0],
    [`h-chat`, `59-help-live-chat`, `Live Chat`, 1, 0],
    [`h-feedback`, `60-share-feedback`, `Share Feedback`, 2, 0],
    [`h-thanks`, `61-share-feedback-thanks`, `Feedback — Thank You`, 3, 0],
  ],
}

export const screenView = (component: Component, props?: ViewProps): ScreenView => ({
  component,
  props,
})

/** Renders `screen` with `view` as its props inside a dark-theme scope. */
export const darkScreenView = (screen: Component, view?: ViewProps) =>
  screenView(DarkView, {
    screen,
    view,
  })

export const pickerSheetView = (background: string, title: string, options: PickerOption[], subtitle?: string) =>
  screenView(PickerSheet, {
    bg: background,
    title,
    subtitle,
    options,
    selected: 0,
  })

/** The redesigned ("next") rendering of each screenshot card, by card id. */
export const SCREENSHOT_LIVE_VIEWS: Record<string, ScreenView> = {
  'm-side': screenView(MenuDrawer),
  'm-calendar': screenView(RoutesCalendar, {
    state: `month`,
  }),
  'm-day': screenView(RoutesCalendar, {
    state: `day`,
  }),
  'm-tab-today': screenView(Tabbed, {
    screen: DriverApp,
    view: {
      jump: `today`,
      state: `started`,
    },
    active: `today`,
  }),
  'm-tab-routes': screenView(Tabbed, {
    screen: RoutesCalendar,
    view: {
      state: `day`,
      tabbed: true,
    },
    active: `routes`,
  }),
  'm-tab-you': screenView(Tabbed, {
    screen: AccountPage,
    view: {
      mode: `tab`,
    },
    active: `you`,
  }),
  'm-hub': screenView(AccountPage, {
    mode: `hub`,
  }),
  't-details': screenView(RouteReport, {
    tab: `overview`,
  }),
  't-distance': screenView(RouteReport, {
    tab: `distance`,
  }),
  't-util': screenView(RouteReport, {
    tab: `load`,
  }),
  't-fin': screenView(RouteReport, {
    tab: `money`,
  }),
  't-more-ended': screenView(ActionSheet, {
    bg: `summary`,
    title: `Route Actions`,
    subtitle: `Route 0001 · ended early`,
    groups: [
      {
        items: [
          {
            icon: `refresh`,
            label: `Reopen Route`,
            hint: `12 destinations still pending`,
            tone: `primary`,
          },
        ],
      },
      {
        label: `More`,
        items: [
          {
            icon: `search`,
            label: `Search in Route`,
          },
          {
            icon: `copy`,
            label: `Duplicate Route`,
            hint: `Opens a copy with all 15 destinations`,
          },
          {
            icon: `export`,
            label: `Export Route`,
            hint: `CSV or PDF`,
            chevron: true,
          },
          {
            icon: `plus`,
            label: `Plan New Route`,
            chevron: true,
          },
        ],
      },
    ],
  }),
  't-search': screenView(RouteSearch, {
    state: `idle`,
  }),
  't-search-res': screenView(RouteSearch, {
    state: `results`,
  }),
  't-search-empty': screenView(RouteSearch, {
    state: `empty`,
  }),
  't-duplicate': screenView(ConfirmSheet, {
    bg: `summary`,
    icon: `copy`,
    title: `Duplicate Route?`,
    text: `Route 0001 stays ended with 3 completed and 12 pending. A copy with all 15 destinations opens, ready to start.`,
    confirm: `Yes`,
    cancel: `No`,
  }),
  't-copied': screenView(Moment, {
    screen: DriverApp,
    view: {
      jump: `overview`,
    },
    toast: `Route copied · 15 destinations`,
    action: `Undo`,
    at: 196,
  }),
  't-reopen': screenView(ConfirmSheet, {
    bg: `summary`,
    icon: `refresh`,
    title: `Reopen Route?`,
    text: `Pick up where you left off. 12 destinations are still pending and their customers get ETA updates again.`,
    confirm: `Reopen`,
  }),
  't-resumed': screenView(Moment, {
    bg: `route`,
    toast: `Route reopened · 12 destinations left`,
    action: `Undo`,
  }),
  't-info': screenView(DestinationInfo, {
    tab: `order`,
  }),
  't-info-visit': screenView(DestinationInfo, {
    tab: `visit`,
  }),
  't-card-2': screenView(DestinationScreen, {
    index: 4,
  }),
  't-sheet': screenView(DriverApp, {
    jump: `overview`,
    state: `started`,
  }),
  'e-edit': screenView(PlanDestinationsList, {
    mode: `edit`,
  }),
  'e-saved': screenView(Moment, {
    bg: `route`,
    toast: `Order saved · Finish about 12:40 PM`,
  }),
  'e-settings': screenView(NewRouteSettings, {
    mode: `edit`,
  }),
  'e-menu': screenView(ActionSheet, {
    bg: `edit`,
    title: `Edit Route`,
    subtitle: `Route 0001 · 15 destinations`,
    groups: [
      {
        items: [
          {
            icon: `plus`,
            label: `Plan New Route`,
            tone: `primary`,
            chevron: true,
          },
        ],
      },
      {
        label: `This Route`,
        items: [
          {
            icon: `drop`,
            label: `Import Addresses`,
            hint: `CSV, XLS, Drive, Dropbox`,
            chevron: true,
          },
          {
            icon: `sliders`,
            label: `Route Settings`,
            hint: `Name, start time, route end`,
            chevron: true,
          },
          {
            icon: `route`,
            label: `Re-optimize Route`,
            hint: `Find the fastest order again`,
          },
          {
            icon: `refresh`,
            label: `Refresh Route`,
          },
          {
            icon: `search`,
            label: `Search in Route`,
          },
          {
            icon: `export`,
            label: `Export Route`,
            chevron: true,
          },
        ],
      },
      {
        items: [
          {
            icon: `trash`,
            label: `Delete Route`,
            tone: `danger`,
          },
        ],
      },
    ],
  }),
  'e-import': screenView(ActionSheet, {
    bg: `edit`,
    title: `Import Addresses`,
    subtitle: `Add many destinations at once`,
    groups: [
      {
        items: [
          {
            icon: `export`,
            label: `Upload CSV or XLS`,
            hint: `From this phone`,
            tone: `primary`,
            chevron: true,
          },
          {
            icon: `layers`,
            label: `Google Drive`,
            chevron: true,
          },
          {
            icon: `box`,
            label: `Dropbox`,
            chevron: true,
          },
        ],
      },
      {
        items: [
          {
            icon: `drop`,
            label: `Download Template`,
            hint: `CSV with the columns we read`,
          },
        ],
      },
    ],
  }),
  'e-reopt': screenView(ProgressSheet, {
    bg: `edit`,
    title: `Optimizing Route`,
    text: `Finding the fastest order for 12 remaining destinations. Delivered destinations keep their place.`,
    steps: [`Checking addresses`, `Calculating drive times`, `Ordering destinations`],
    active: 1,
  }),
  'e-delete-route': screenView(ConfirmSheet, {
    bg: `edit`,
    icon: `trash`,
    tone: `danger`,
    title: `Delete Route?`,
    text: `Route 0001 and its 15 destinations are removed for you and dispatch. This cannot be undone.`,
    confirm: `Delete Route`,
    cancel: `Keep`,
  }),
  'e-date': screenView(DateTimeSheet, {
    bg: `edit-settings`,
    mode: `date`,
  }),
  'e-time': screenView(DateTimeSheet, {
    bg: `edit-settings`,
    mode: `time`,
  }),
  'e-mapinfo': screenView(Moment, {
    screen: PlanDestinationsList,
    view: {
      mode: `edit`,
    },
    toast: `Long-press the map to add a destination`,
    at: 208,
  }),
  'e-voice': screenView(VoiceSheet, {
    bg: `address`,
  }),
  'e-scan': screenView(AddressScanner),
  'e-scan-mode': pickerSheetView(`scanner`, `Scanning Mode`, [
    {
      label: `Manual`,
      hint: `Point at the label and tap capture`,
    },
    {
      label: `Automatic`,
      hint: `Captures once the label is sharp`,
    },
  ]),
  'e-stop-menu': screenView(ActionSheet, {
    bg: `edit`,
    title: `1430 2nd Ave`,
    subtitle: `Upper East Pharmacy · ETA 10:21 AM`,
    groups: [
      {
        items: [
          {
            icon: `edit`,
            label: `Edit Destination`,
            hint: `Address, type, time, notes`,
            tone: `primary`,
            chevron: true,
          },
        ],
      },
      {
        label: `Order`,
        items: [
          {
            icon: `chevron-left`,
            label: `Move to Next`,
            hint: `After 200 E 61st St`,
          },
          {
            icon: `flag`,
            label: `Move to Last`,
            hint: `Before the return to start`,
          },
          {
            icon: `list`,
            label: `Move After…`,
            hint: `Pick the destination it follows`,
            chevron: true,
          },
        ],
      },
      {
        items: [
          {
            icon: `trash`,
            label: `Delete Destination`,
            tone: `danger`,
          },
        ],
      },
    ],
  }),
  'e-seq': screenView(EditMoveSheet, {
    stop: 5,
    from: 3,
  }),
  'e-del-dest': screenView(ConfirmSheet, {
    bg: `edit`,
    icon: `trash`,
    tone: `danger`,
    title: `Delete Destination?`,
    text: `1430 2nd Ave is removed from Route 0001. The order of other destinations stays the same.`,
    confirm: `Delete`,
    cancel: `Keep`,
  }),
  'e-start-menu': screenView(ActionSheet, {
    bg: `edit`,
    title: `Start Point`,
    subtitle: `Empire State Building, 350 5th Ave`,
    groups: [
      {
        items: [
          {
            icon: `edit`,
            label: `Change Start Point`,
            tone: `primary`,
            chevron: true,
          },
          {
            icon: `locate`,
            label: `Use My Location`,
          },
        ],
      },
    ],
  }),
  'n-map': screenView(Moment, {
    bg: `navigate`,
  }),
  'n-mute': screenView(Moment, {
    bg: `navigate`,
  }),
  'n-free': screenView(Moment, {
    bg: `navigate`,
    pill: `Re-center`,
    pillIcon: `navigate`,
  }),
  'n-overview': screenView(NavOverview),
  'n-exit': screenView(ConfirmSheet, {
    bg: `navigate`,
    icon: `navigate`,
    title: `Exit Navigation?`,
    text: `You can resume guidance from the destination card at any time.`,
    confirm: `Exit`,
    cancel: `Continue`,
  }),
  's-settings': screenView(SettingsPage, {
    page: `main`,
  }),
  's-settings-2': screenView(SettingsPage, {
    page: `main`,
    scrolled: true,
  }),
  's-default': screenView(SettingsPage, {
    page: `default`,
  }),
  's-service': screenView(EditDurationSheet, {
    bg: `settings-default`,
    title: `Service Time`,
    subtitle: `Default for new destinations`,
    hours: 0,
    minutes: 5,
    seconds: 0,
  }),
  's-end': pickerSheetView(`settings-default`, `Route End`, [
    {
      label: `End Anywhere`,
      hint: `Finish at the last destination`,
    },
    {
      label: `Round Trip`,
      hint: `Come back to the start point`,
    },
    {
      label: `Lock Last Destination`,
      hint: `Keep the last destination fixed`,
    },
  ]),
  's-opt-off': screenView(SettingsPage, {
    page: `default`,
    optimization: false,
  }),
  's-language': pickerSheetView(`settings`, `Language`, [
    {
      label: `English`,
    },
    {
      label: `Spanish`,
    },
    {
      label: `Portuguese`,
    },
    {
      label: `French`,
    },
    {
      label: `Italian`,
    },
    {
      label: `German`,
    },
    {
      label: `Dutch`,
    },
    {
      label: `Russian`,
    },
  ]),
  's-maptype': pickerSheetView(`settings`, `Map Type`, [
    {
      label: `Normal`,
      hint: `Streets and labels`,
    },
    {
      label: `Satellite`,
      hint: `Aerial imagery`,
    },
    {
      label: `Hybrid`,
      hint: `Imagery with street names`,
    },
    {
      label: `Terrain`,
      hint: `Elevation and parks`,
    },
  ]),
  's-theme': screenView(SettingsPage, {
    page: `main`,
    appearance: `light`,
  }),
  's-nav': screenView(SettingsPage, {
    page: `nav`,
  }),
  's-nav-app': pickerSheetView(`settings-nav`, `Navigation App`, [
    {
      label: `Route4Me Navigation`,
      hint: `Built in, with proof of delivery`,
    },
    {
      label: `Google Maps`,
      hint: `Opens Google Maps per destination`,
    },
  ]),
  's-nav-mode': pickerSheetView(`settings-nav`, `Navigation Mode`, [
    {
      label: `Continuous`,
      hint: `Guides through each destination`,
    },
    {
      label: `Single Destination`,
      hint: `Stop guidance after each arrival`,
    },
  ]),
  's-color': pickerSheetView(`settings-nav`, `Color Scheme`, [
    {
      label: `Auto`,
      hint: `Dark at night, light by day`,
    },
    {
      label: `Light`,
    },
    {
      label: `Dark`,
    },
  ]),
  's-speed': pickerSheetView(`settings-nav`, `Speed Limit`, [
    {
      label: `When Speeding`,
      hint: `Show the sign only above the limit`,
    },
    {
      label: `Always`,
    },
    {
      label: `Never`,
    },
  ]),
  's-traffic': screenView(SettingsPage, {
    page: `nav`,
    traffic: true,
  }),
  'a-signin': screenView(AuthFlow, {
    step: `welcome`,
  }),
  'a-options': screenView(AuthFlow, {
    step: `options`,
  }),
  'a-invalid': screenView(AuthFlow, {
    step: `invalid`,
  }),
  'a-filled': screenView(AuthFlow, {
    step: `filled`,
  }),
  'a-password': screenView(AuthFlow, {
    step: `password`,
  }),
  'a-pass-empty': screenView(AuthFlow, {
    step: `password-empty`,
  }),
  'a-sso': screenView(AuthFlow, {
    step: `sso`,
  }),
  'a-forgot': screenView(AuthFlow, {
    step: `forgot`,
  }),
  'h-locations': screenView(LocationsFlow, {
    step: `empty`,
  }),
  'h-contact': screenView(LocationsFlow, {
    step: `pick`,
  }),
  'h-contact-search': screenView(LocationsFlow, {
    step: `search`,
  }),
  'h-contact-picked': screenView(LocationsFlow, {
    step: `picked`,
  }),
  'h-contact-form': screenView(LocationsFlow, {
    step: `form`,
  }),
  'h-locmap': screenView(LocationsFlow, {
    step: `map`,
  }),
  'h-help': screenView(ActionSheet, {
    bg: `today`,
    title: `Help`,
    subtitle: `We answer around the clock`,
    groups: [
      {
        items: [
          {
            icon: `search`,
            label: `Find an Answer`,
            hint: `Guides and how-tos`,
            chevron: true,
          },
          {
            icon: `note`,
            label: `Live Chat`,
            hint: `Usually replies in 2 min`,
            tone: `primary`,
            chevron: true,
          },
          {
            icon: `phone`,
            label: `Call Us`,
            hint: `+1 888 552 9045`,
          },
          {
            icon: `share`,
            label: `Email Support`,
          },
        ],
      },
    ],
    foot: `Route4Me 5.8 (28265)`,
  }),
  'h-chat': screenView(SupportFlow, {
    step: `chat`,
  }),
  'h-feedback': screenView(SupportFlow, {
    step: `feedback`,
  }),
  'h-thanks': screenView(SupportFlow, {
    step: `thanks`,
  }),
  'v-menu-dark': darkScreenView(MenuDrawer),
  'v-routes-dark': darkScreenView(RoutesCalendar, {
    state: `month`,
  }),
  'v-day-dark': darkScreenView(RoutesCalendar, {
    state: `day`,
  }),
  'v-card-dark': darkScreenView(DestinationScreen),
  'v-map-dark': darkScreenView(EditDestinationMap),
  'v-home-dark': darkScreenView(DriverApp, {
    jump: `next`,
  }),
  'v-list-dark': darkScreenView(DriverDestinations),
  'v-classic': screenView(DriverDestinations),
  'v-classic-menu': screenView(DestinationActions),
  'v-classic-end': screenView(EndRoute),
  'v-classic-ended': screenView(DriverApp, {
    jump: `summary`,
  }),
}

export const screenshotBoardNodes: BoardScreen[] = Object.keys(SCREENSHOTS_BY_FLOW).flatMap((flow) =>
  SCREENSHOTS_BY_FLOW[flow].map(([id, file, title, column, row]) => ({
    id,
    title,
    flow,
    component: file ? Shot : NotInApp,
    props: file
      ? {
          src: screenshotUrl(file),
          alt: title,
        }
      : flow === `menu`
        ? {
            title: `Proposed Menu`,
          }
        : {},
    next: SCREENSHOT_LIVE_VIEWS[id],
    x: column * BOARD_COLUMN_WIDTH,
    y: (flowRowOffsets[flow] + row) * BOARD_ROW_HEIGHT,
  })),
)

export const boardEdge = (from: string, to: string, label: string): BoardEdge => ({
  from,
  to,
  label,
})

export const screenshotBoardEdges: BoardEdge[] = [
  boardEdge(`m-side`, `m-calendar`, `View All Routes`),
  boardEdge(`m-calendar`, `m-day`, `Select day`),
  boardEdge(`m-day`, `route-ended`, `Open route`),
  boardEdge(`m-tab-today`, `m-tab-routes`, `Routes tab`),
  boardEdge(`m-tab-routes`, `m-tab-you`, `You tab`),
  boardEdge(`m-tab-you`, `s-settings`, `Settings`),
  boardEdge(`m-hub`, `s-settings`, `Settings`),
  boardEdge(`my-routes`, `m-hub`, `Avatar`),
  boardEdge(`m-side`, `new-route-settings`, `Add New Route`),
  boardEdge(`m-side`, `s-settings`, `Settings`),
  boardEdge(`m-side`, `h-locations`, `Locations`),
  boardEdge(`m-side`, `h-help`, `Help`),
  boardEdge(`m-side`, `h-feedback`, `Share Feedback`),
  boardEdge(`route-ended`, `t-details`, `Route Details`),
  boardEdge(`t-details`, `t-distance`, `Tab`),
  boardEdge(`t-distance`, `t-util`, `Tab`),
  boardEdge(`t-util`, `t-fin`, `Tab`),
  boardEdge(`route-ended`, `t-more-ended`, `⋯`),
  boardEdge(`t-more-ended`, `t-search`, `Search in Route`),
  boardEdge(`t-search`, `t-search-res`, `Type`),
  boardEdge(`t-search-res`, `t-search-empty`, `No match`),
  boardEdge(`t-more-ended`, `t-duplicate`, `Duplicate Route`),
  boardEdge(`t-duplicate`, `t-copied`, `Yes`),
  boardEdge(`t-more-ended`, `t-reopen`, `Reopen Route`),
  boardEdge(`t-reopen`, `t-resumed`, `Yes`),
  boardEdge(`t-resumed`, `t-info`, `Destination Info`),
  boardEdge(`t-info`, `t-info-visit`, `Visit Details`),
  boardEdge(`t-resumed`, `t-card-2`, `Swipe`),
  boardEdge(`route-overview`, `t-sheet`, `Pull up`),
  boardEdge(`destination-card`, `t-info`, `Destination Info`),
  boardEdge(`route-action-menu`, `e-edit`, `Edit Route`),
  boardEdge(`e-edit`, `e-menu`, `⋮`),
  boardEdge(`e-edit`, `e-saved`, `Done`),
  boardEdge(`e-edit`, `e-reopt`, `Re-optimize`),
  boardEdge(`e-menu`, `e-import`, `Import Addresses`),
  boardEdge(`e-menu`, `e-reopt`, `Re-optimize Route`),
  boardEdge(`e-menu`, `e-delete-route`, `Delete Route`),
  boardEdge(`e-menu`, `e-settings`, `Route Settings`),
  boardEdge(`e-settings`, `e-date`, `Start date`),
  boardEdge(`e-settings`, `e-time`, `Start time`),
  boardEdge(`e-edit`, `e-mapinfo`, `ⓘ`),
  boardEdge(`e-edit`, `e-voice`, `Mic`),
  boardEdge(`e-edit`, `e-scan`, `Camera`),
  boardEdge(`e-scan`, `e-scan-mode`, `Mode`),
  boardEdge(`e-edit`, `e-stop-menu`, `Destination ⋮`),
  boardEdge(`e-stop-menu`, `e-seq`, `Move After…`),
  boardEdge(`e-stop-menu`, `e-del-dest`, `Delete Destination`),
  boardEdge(`e-edit`, `e-start-menu`, `Start ⋮`),
  boardEdge(`navigation`, `n-map`, `Map loaded`),
  boardEdge(`n-map`, `n-mute`, `Sound off`),
  boardEdge(`n-mute`, `n-free`, `Pan map`),
  boardEdge(`n-free`, `n-overview`, `Route overview`),
  boardEdge(`n-map`, `n-exit`, `Back`),
  boardEdge(`s-settings`, `s-settings-2`, `Scroll`),
  boardEdge(`s-settings`, `s-language`, `Language`),
  boardEdge(`s-settings`, `s-maptype`, `Map Type`),
  boardEdge(`s-settings`, `s-theme`, `System Theme off`),
  boardEdge(`s-settings-2`, `s-default`, `Default Route Settings`),
  boardEdge(`s-default`, `s-service`, `Service Time`),
  boardEdge(`s-default`, `s-end`, `Route End`),
  boardEdge(`s-default`, `s-opt-off`, `Optimization off`),
  boardEdge(`s-settings-2`, `s-nav`, `Navigation Settings`),
  boardEdge(`s-nav`, `s-nav-app`, `Default App`),
  boardEdge(`s-nav`, `s-nav-mode`, `Mode`),
  boardEdge(`s-nav`, `s-color`, `Color Scheme`),
  boardEdge(`s-nav`, `s-speed`, `Speed Limit`),
  boardEdge(`s-nav`, `s-traffic`, `Live Traffic`),
  boardEdge(`a-options`, `a-invalid`, `Invalid email`),
  boardEdge(`a-invalid`, `a-filled`, `Fix email`),
  boardEdge(`a-filled`, `a-password`, `Continue`),
  boardEdge(`a-password`, `a-pass-empty`, `Sign in`),
  boardEdge(`a-password`, `a-forgot`, `Forgot password?`),
  boardEdge(`a-options`, `a-sso`, `Continue with SSO`),
  boardEdge(`h-locations`, `h-contact`, `Add New Contact`),
  boardEdge(`h-contact`, `h-contact-search`, `Type address`),
  boardEdge(`h-contact-search`, `h-contact-picked`, `Select`),
  boardEdge(`h-contact-picked`, `h-contact-form`, `Next`),
  boardEdge(`h-locations`, `h-locmap`, `Locations Map`),
  boardEdge(`h-help`, `h-chat`, `Live Chat`),
  boardEdge(`h-feedback`, `h-thanks`, `Submit`),
]

/** Concept kit designs; they show their own concept screens on the board instead of the app flows. */
export type KitDesign = 'daylight' | 'wayfinding' | 'pulse'

export const KIT_DESIGNS: KitDesign[] = [`daylight`, `wayfinding`, `pulse`]

export const KIT_DESIGN_TITLES: Record<KitDesign, string> = {
  daylight: `Daylight · Map First`,
  wayfinding: `Wayfinding · One Step at a Time`,
  pulse: `Live Pulse · Day Timeline`,
}

export const isKitDesign = (design: string): design is KitDesign => (KIT_DESIGNS as string[]).includes(design)

/** Keeps only the string values of a token overrides object. */
export const sanitizeTokenOverrides = (overrides: unknown): Record<string, string> =>
  overrides && typeof overrides == `object` && !Array.isArray(overrides)
    ? Object.fromEntries(Object.entries(overrides).filter(([, value]) => typeof value == `string`))
    : {}

/** Prototype settings, persisted to localStorage. */
export interface ProtoSettings {
  /** `board` shows the flow board, `solo` a single screen. */
  view: string
  /** Active design: `current`, `next`, `pro`, `here`, `hivis`, `meridian`, `hivisent` or a kit design. */
  design: string
  /** Flow tab shown on the board: `all`, `route`, `driver`, `assets` or a screenshot flow id. */
  flow: string
  /** Id of the board screen shown in solo view. */
  screen: string
  /** Theme of the current app. */
  theme: string
  /** CSS token overrides for the current theme. */
  tokens: Record<string, string>
}

export const { settings: protoSettings } = createSyncedSettings<ProtoSettings>({
  defaults: () => ({
    view: `board`,
    design: `here`,
    flow: `all`,
    screen: `my-routes`,
    theme: `current`,
    tokens: {},
  }),
  sanitize: (input, defaults) => ({
    view: input.view === `solo` ? `solo` : `board`,
    design:
      input.design === `current` ||
      input.design === `pro` ||
      input.design === `next` ||
      input.design === `hivis` ||
      input.design === `meridian` ||
      input.design === `hivisent` ||
      (KIT_DESIGNS as unknown[]).includes(input.design)
        ? (input.design as string)
        : `here`,
    flow:
      input.flow === `route` ||
      input.flow === `driver` ||
      input.flow === `assets` ||
      SCREENSHOT_FLOWS.some((tab) => tab.id === input.flow)
        ? (input.flow as string)
        : `all`,
    screen: typeof input.screen == `string` ? input.screen : defaults.screen,
    theme: typeof input.theme == `string` ? input.theme : defaults.theme,
    tokens: sanitizeTokenOverrides(input.tokens),
  }),
})
