import type { Component } from 'vue'
import DarkView from '@/components/proto/DarkView.vue'
import WfaAuth from '@/components/concepts/wayfinding/WfaAuth.vue'
import WfaHelp from '@/components/concepts/wayfinding/WfaHelp.vue'
import WfaMenu from '@/components/concepts/wayfinding/WfaMenu.vue'
import WfaPick from '@/components/concepts/wayfinding/WfaPick.vue'
import WfaPlaces from '@/components/concepts/wayfinding/WfaPlaces.vue'
import WfaReport from '@/components/concepts/wayfinding/WfaReport.vue'
import WfaRoute from '@/components/concepts/wayfinding/WfaRoute.vue'
import WfaSearch from '@/components/concepts/wayfinding/WfaSearch.vue'
import WfaSettings from '@/components/concepts/wayfinding/WfaSettings.vue'
import type { BoardGraph, PickerOption, ScreenView, ViewProps } from '@/types/models'

export const WAYFINDING_APP_BOARD_ROWS = {
  menu: 12.65,
  tools: 13.8,
  tools2: 14.95,
  set: 16.1,
  set2: 17.25,
  account: 18.4,
  help: 19.55,
  help2: 20.7,
  views: 21.85,
  views2: 23,
}

/** Renders `screen` with `view` as its props inside a dark-theme scope. */
export const wayfindingDarkView = (screen: Component, view: ViewProps): ScreenView => ({
  component: DarkView,
  props: {
    screen,
    view,
  },
})

/** A `WfaPick` picker screen: breadcrumb, prompt, options and extra props. */
export const wayfindingPickView = (
  crumb: string,
  verb: string,
  options: PickerOption[],
  extraProps: ViewProps = {},
): ScreenView => ({
  component: WfaPick,
  props: {
    crumb,
    verb,
    options,
    ...extraProps,
  },
})

export const wayfindingAppGraph: BoardGraph = {
  nodes: [
    {
      id: `wfa-levels`,
      title: `Wayfinding · Menu Levels`,
      view: {
        component: WfaMenu,
        props: {
          screen: `levels`,
        },
      },
      c: 0,
      r: WAYFINDING_APP_BOARD_ROWS.menu,
    },
    {
      id: `wfa-month`,
      title: `Wayfinding · All Routes — Month`,
      view: {
        component: WfaMenu,
        props: {
          screen: `month`,
        },
      },
      c: 1,
      r: WAYFINDING_APP_BOARD_ROWS.menu,
    },
    {
      id: `wfa-day`,
      title: `Wayfinding · All Routes — Day`,
      view: {
        component: WfaMenu,
        props: {
          screen: `day`,
        },
      },
      c: 2,
      r: WAYFINDING_APP_BOARD_ROWS.menu,
    },
    {
      id: `wfa-ended`,
      title: `Wayfinding · Route Ended`,
      view: {
        component: WfaRoute,
        props: {
          screen: `ended`,
        },
      },
      c: 0,
      r: WAYFINDING_APP_BOARD_ROWS.tools,
    },
    {
      id: `wfa-report`,
      title: `Wayfinding · Details — General`,
      view: {
        component: WfaReport,
        props: {
          tab: `general`,
        },
      },
      c: 1,
      r: WAYFINDING_APP_BOARD_ROWS.tools,
    },
    {
      id: `wfa-report-distance`,
      title: `Wayfinding · Details — Distance`,
      view: {
        component: WfaReport,
        props: {
          tab: `distance`,
        },
      },
      c: 2,
      r: WAYFINDING_APP_BOARD_ROWS.tools,
    },
    {
      id: `wfa-report-load`,
      title: `Wayfinding · Details — Load`,
      view: {
        component: WfaReport,
        props: {
          tab: `load`,
        },
      },
      c: 3,
      r: WAYFINDING_APP_BOARD_ROWS.tools,
    },
    {
      id: `wfa-report-money`,
      title: `Wayfinding · Details — Money`,
      view: {
        component: WfaReport,
        props: {
          tab: `money`,
        },
      },
      c: 4,
      r: WAYFINDING_APP_BOARD_ROWS.tools,
    },
    {
      id: `wfa-search`,
      title: `Wayfinding · Search in Route`,
      view: {
        component: WfaSearch,
        props: {
          state: `idle`,
        },
      },
      c: 5,
      r: WAYFINDING_APP_BOARD_ROWS.tools,
    },
    {
      id: `wfa-search-results`,
      title: `Wayfinding · Search — Results`,
      view: {
        component: WfaSearch,
        props: {
          state: `results`,
        },
      },
      c: 6,
      r: WAYFINDING_APP_BOARD_ROWS.tools,
    },
    {
      id: `wfa-search-empty`,
      title: `Wayfinding · Search — No Match`,
      view: {
        component: WfaSearch,
        props: {
          state: `empty`,
        },
      },
      c: 7,
      r: WAYFINDING_APP_BOARD_ROWS.tools,
    },
    {
      id: `wfa-duplicate`,
      title: `Wayfinding · Duplicate Route`,
      view: {
        component: WfaRoute,
        props: {
          screen: `duplicate`,
        },
      },
      c: 8,
      r: WAYFINDING_APP_BOARD_ROWS.tools,
    },
    {
      id: `wfa-resumed`,
      title: `Wayfinding · Route Reopened`,
      view: {
        component: WfaRoute,
        props: {
          screen: `resumed`,
        },
      },
      c: 0,
      r: WAYFINDING_APP_BOARD_ROWS.tools2,
    },
    {
      id: `wfa-info`,
      title: `Wayfinding · Destination Info`,
      view: {
        component: WfaRoute,
        props: {
          screen: `info`,
        },
      },
      c: 1,
      r: WAYFINDING_APP_BOARD_ROWS.tools2,
    },
    {
      id: `wfa-peek`,
      title: `Wayfinding · Looking Ahead`,
      view: {
        component: WfaRoute,
        props: {
          screen: `peek`,
        },
      },
      c: 2,
      r: WAYFINDING_APP_BOARD_ROWS.tools2,
    },
    {
      id: `wfa-stops`,
      title: `Wayfinding · All Destinations`,
      view: {
        component: WfaRoute,
        props: {
          screen: `stops`,
        },
      },
      c: 3,
      r: WAYFINDING_APP_BOARD_ROWS.tools2,
    },
    {
      id: `wfa-reopen`,
      title: `Wayfinding · Resume Route?`,
      view: {
        component: WfaRoute,
        props: {
          screen: `reopen`,
        },
      },
      c: 4,
      r: WAYFINDING_APP_BOARD_ROWS.tools2,
    },
    {
      id: `wfa-ended-stops`,
      title: `Wayfinding · Ended Route — All Destinations`,
      view: {
        component: WfaRoute,
        props: {
          screen: `ended-stops`,
        },
      },
      c: 5,
      r: WAYFINDING_APP_BOARD_ROWS.tools2,
    },
    {
      id: `wfa-peek-menu`,
      title: `Wayfinding · Looking Ahead — More`,
      view: {
        component: WfaRoute,
        props: {
          screen: `peek-menu`,
        },
      },
      c: 6,
      r: WAYFINDING_APP_BOARD_ROWS.tools2,
    },
    {
      id: `wfa-settings`,
      title: `Wayfinding · Settings`,
      view: {
        component: WfaSettings,
        props: {
          page: `hub`,
        },
      },
      c: 0,
      r: WAYFINDING_APP_BOARD_ROWS.set,
    },
    {
      id: `wfa-set-look`,
      title: `Wayfinding · Settings — Look`,
      view: {
        component: WfaSettings,
        props: {
          page: `look`,
        },
      },
      c: 1,
      r: WAYFINDING_APP_BOARD_ROWS.set,
    },
    {
      id: `wfa-pick-language`,
      title: `Wayfinding · Language`,
      view: wayfindingPickView(
        `Settings · Look`,
        `Pick a language.`,
        [`English`, `Spanish`, `Portuguese`, `French`, `Italian`, `German`, `Dutch`, `Russian`].map((label) => ({
          label,
        })),
      ),
      c: 2,
      r: WAYFINDING_APP_BOARD_ROWS.set,
    },
    {
      id: `wfa-set-look-dark`,
      title: `Wayfinding · Settings — Dark`,
      view: {
        component: DarkView,
        props: {
          screen: WfaSettings,
          view: {
            page: `look`,
          },
        },
      },
      c: 3,
      r: WAYFINDING_APP_BOARD_ROWS.set,
    },
    {
      id: `wfa-set-map`,
      title: `Wayfinding · Settings — Map`,
      view: {
        component: WfaSettings,
        props: {
          page: `map`,
        },
      },
      c: 4,
      r: WAYFINDING_APP_BOARD_ROWS.set,
    },
    {
      id: `wfa-pick-maptype`,
      title: `Wayfinding · Map Type`,
      view: wayfindingPickView(
        `Settings · Map`,
        `Pick a map.`,
        [
          {
            label: `Normal`,
            hint: `Streets and labels`,
            art: `normal`,
          },
          {
            label: `Satellite`,
            hint: `Aerial imagery`,
            art: `satellite`,
          },
          {
            label: `Hybrid`,
            hint: `Imagery with streets`,
            art: `hybrid`,
          },
          {
            label: `Terrain`,
            hint: `Elevation and parks`,
            art: `terrain`,
          },
        ],
        {
          kind: `tiles`,
        },
      ),
      c: 5,
      r: WAYFINDING_APP_BOARD_ROWS.set,
    },
    {
      id: `wfa-pick-cluster`,
      title: `Wayfinding · Clustering Threshold`,
      view: wayfindingPickView(`Settings · Map`, `Group markers from…`, [], {
        kicker: `Clustering threshold`,
        kind: `number`,
        value: 100,
        unit: `destinations on a route`,
        presets: [50, 100, 200, 300],
        confirm: `Save · 100 destinations`,
      }),
      c: 6,
      r: WAYFINDING_APP_BOARD_ROWS.set,
    },
    {
      id: `wfa-set-route`,
      title: `Wayfinding · Default Route Settings`,
      view: {
        component: WfaSettings,
        props: {
          page: `route`,
        },
      },
      c: 0,
      r: WAYFINDING_APP_BOARD_ROWS.set2,
    },
    {
      id: `wfa-pick-service`,
      title: `Wayfinding · Service Time`,
      view: wayfindingPickView(`Settings · New routes`, `Time at each destination.`, [], {
        kicker: `Service time`,
        kind: `time`,
        value: 5,
        presets: [2, 5, 10, 15],
        note: `Used for every new destination you add. You can change it per destination.`,
        confirm: `Save · 0h 05m`,
      }),
      c: 1,
      r: WAYFINDING_APP_BOARD_ROWS.set2,
    },
    {
      id: `wfa-pick-end`,
      title: `Wayfinding · Route End`,
      view: wayfindingPickView(
        `Settings · New routes`,
        `Where should routes end?`,
        [
          {
            label: `End anywhere`,
            hint: `Finish at the last destination`,
          },
          {
            label: `Round trip`,
            hint: `Come back to the start point`,
          },
          {
            label: `Lock last destination`,
            hint: `Optimize all but the last destination`,
          },
        ],
        {
          kicker: `Route end for optimized routes`,
          preview: `end`,
        },
      ),
      c: 2,
      r: WAYFINDING_APP_BOARD_ROWS.set2,
    },
    {
      id: `wfa-set-route-off`,
      title: `Wayfinding · Optimization Off`,
      view: {
        component: WfaSettings,
        props: {
          page: `route`,
          optimization: false,
        },
      },
      c: 3,
      r: WAYFINDING_APP_BOARD_ROWS.set2,
    },
    {
      id: `wfa-set-drive`,
      title: `Wayfinding · Settings — Driving`,
      view: {
        component: WfaSettings,
        props: {
          page: `drive`,
        },
      },
      c: 4,
      r: WAYFINDING_APP_BOARD_ROWS.set2,
    },
    {
      id: `wfa-pick-navapp`,
      title: `Wayfinding · Navigation App`,
      view: wayfindingPickView(
        `Settings · Driving`,
        `Drive with…`,
        [
          {
            label: `Route4Me navigation`,
            hint: `Built in, with proof of delivery`,
          },
          {
            label: `Maps`,
            hint: `Opens the phone’s maps app per destination`,
          },
        ],
        {
          preview: `app`,
        },
      ),
      c: 5,
      r: WAYFINDING_APP_BOARD_ROWS.set2,
    },
    {
      id: `wfa-pick-navmode`,
      title: `Wayfinding · Navigation Mode`,
      view: wayfindingPickView(
        `Settings · Driving`,
        `Guide me…`,
        [
          {
            label: `Continuously`,
            hint: `Through every destination on the route`,
          },
          {
            label: `One destination at a time`,
            hint: `Guidance ends at each arrival`,
          },
        ],
        {
          preview: `mode`,
        },
      ),
      c: 6,
      r: WAYFINDING_APP_BOARD_ROWS.set2,
    },
    {
      id: `wfa-pick-color`,
      title: `Wayfinding · Color Scheme`,
      view: wayfindingPickView(
        `Settings · Driving`,
        `Driving colors.`,
        [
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
        ],
        {
          preview: `colors`,
        },
      ),
      c: 7,
      r: WAYFINDING_APP_BOARD_ROWS.set2,
    },
    {
      id: `wfa-pick-speed`,
      title: `Wayfinding · Speed Limit`,
      view: wayfindingPickView(
        `Settings · Driving`,
        `Show the speed limit…`,
        [
          {
            label: `Only when speeding`,
            hint: `The sign appears above the limit`,
          },
          {
            label: `Never`,
          },
          {
            label: `Always`,
          },
        ],
        {
          preview: `speed`,
        },
      ),
      c: 8,
      r: WAYFINDING_APP_BOARD_ROWS.set2,
    },
    {
      id: `wfa-signin`,
      title: `Wayfinding · Sign In`,
      view: {
        component: WfaAuth,
        props: {
          step: `welcome`,
        },
      },
      c: 0,
      r: WAYFINDING_APP_BOARD_ROWS.account,
    },
    {
      id: `wfa-signin-options`,
      title: `Wayfinding · Sign-in Options`,
      view: {
        component: WfaAuth,
        props: {
          step: `options`,
        },
      },
      c: 1,
      r: WAYFINDING_APP_BOARD_ROWS.account,
    },
    {
      id: `wfa-signin-invalid`,
      title: `Wayfinding · Email — Invalid`,
      view: {
        component: WfaAuth,
        props: {
          step: `invalid`,
        },
      },
      c: 2,
      r: WAYFINDING_APP_BOARD_ROWS.account,
    },
    {
      id: `wfa-signin-filled`,
      title: `Wayfinding · Email — Filled`,
      view: {
        component: WfaAuth,
        props: {
          step: `filled`,
        },
      },
      c: 3,
      r: WAYFINDING_APP_BOARD_ROWS.account,
    },
    {
      id: `wfa-signin-password`,
      title: `Wayfinding · Password`,
      view: {
        component: WfaAuth,
        props: {
          step: `password`,
        },
      },
      c: 4,
      r: WAYFINDING_APP_BOARD_ROWS.account,
    },
    {
      id: `wfa-signin-pass-empty`,
      title: `Wayfinding · Password — Empty`,
      view: {
        component: WfaAuth,
        props: {
          step: `password-empty`,
        },
      },
      c: 5,
      r: WAYFINDING_APP_BOARD_ROWS.account,
    },
    {
      id: `wfa-signin-sso`,
      title: `Wayfinding · Single Sign-on`,
      view: {
        component: WfaAuth,
        props: {
          step: `sso`,
        },
      },
      c: 6,
      r: WAYFINDING_APP_BOARD_ROWS.account,
    },
    {
      id: `wfa-forgot`,
      title: `Wayfinding · Forgot Password`,
      view: {
        component: WfaAuth,
        props: {
          step: `forgot`,
        },
      },
      c: 7,
      r: WAYFINDING_APP_BOARD_ROWS.account,
    },
    {
      id: `wfa-places`,
      title: `Wayfinding · Places — Empty`,
      view: {
        component: WfaPlaces,
        props: {
          step: `empty`,
        },
      },
      c: 0,
      r: WAYFINDING_APP_BOARD_ROWS.help,
    },
    {
      id: `wfa-place-find`,
      title: `Wayfinding · Add Place — Find`,
      view: {
        component: WfaPlaces,
        props: {
          step: `find`,
        },
      },
      c: 1,
      r: WAYFINDING_APP_BOARD_ROWS.help,
    },
    {
      id: `wfa-place-results`,
      title: `Wayfinding · Add Place — Results`,
      view: {
        component: WfaPlaces,
        props: {
          step: `results`,
        },
      },
      c: 2,
      r: WAYFINDING_APP_BOARD_ROWS.help,
    },
    {
      id: `wfa-place-picked`,
      title: `Wayfinding · Add Place — Pin`,
      view: {
        component: WfaPlaces,
        props: {
          step: `picked`,
        },
      },
      c: 3,
      r: WAYFINDING_APP_BOARD_ROWS.help,
    },
    {
      id: `wfa-place-details`,
      title: `Wayfinding · Add Place — Details`,
      view: {
        component: WfaPlaces,
        props: {
          step: `form`,
        },
      },
      c: 4,
      r: WAYFINDING_APP_BOARD_ROWS.help,
    },
    {
      id: `wfa-places-map`,
      title: `Wayfinding · Places Map`,
      view: {
        component: WfaPlaces,
        props: {
          step: `map`,
        },
      },
      c: 5,
      r: WAYFINDING_APP_BOARD_ROWS.help,
    },
    {
      id: `wfa-help`,
      title: `Wayfinding · Help`,
      view: {
        component: WfaHelp,
        props: {
          step: `help`,
        },
      },
      c: 0,
      r: WAYFINDING_APP_BOARD_ROWS.help2,
    },
    {
      id: `wfa-chat`,
      title: `Wayfinding · Live Chat`,
      view: {
        component: WfaHelp,
        props: {
          step: `chat`,
        },
      },
      c: 1,
      r: WAYFINDING_APP_BOARD_ROWS.help2,
    },
    {
      id: `wfa-feedback`,
      title: `Wayfinding · Share Feedback`,
      view: {
        component: WfaHelp,
        props: {
          step: `feedback`,
        },
      },
      c: 2,
      r: WAYFINDING_APP_BOARD_ROWS.help2,
    },
    {
      id: `wfa-thanks`,
      title: `Wayfinding · Feedback — Thank You`,
      view: {
        component: WfaHelp,
        props: {
          step: `thanks`,
        },
      },
      c: 3,
      r: WAYFINDING_APP_BOARD_ROWS.help2,
    },
    {
      id: `wfa-levels-dark`,
      title: `Wayfinding · Menu Levels — Dark`,
      view: wayfindingDarkView(WfaMenu, {
        screen: `levels`,
      }),
      c: 0,
      r: WAYFINDING_APP_BOARD_ROWS.views,
    },
    {
      id: `wfa-month-dark`,
      title: `Wayfinding · All Routes — Dark`,
      view: wayfindingDarkView(WfaMenu, {
        screen: `month`,
      }),
      c: 1,
      r: WAYFINDING_APP_BOARD_ROWS.views,
    },
    {
      id: `wfa-day-dark`,
      title: `Wayfinding · Day with Route — Dark`,
      view: wayfindingDarkView(WfaMenu, {
        screen: `day`,
      }),
      c: 2,
      r: WAYFINDING_APP_BOARD_ROWS.views,
    },
    {
      id: `wfa-card-dark`,
      title: `Wayfinding · Next Destination — Dark`,
      view: wayfindingDarkView(WfaRoute, {
        screen: `card`,
      }),
      c: 3,
      r: WAYFINDING_APP_BOARD_ROWS.views,
    },
    {
      id: `wfa-map-dark`,
      title: `Wayfinding · Destination on Map — Dark`,
      view: wayfindingDarkView(WfaRoute, {
        screen: `map`,
      }),
      c: 4,
      r: WAYFINDING_APP_BOARD_ROWS.views,
    },
    {
      id: `wfa-deck-dark`,
      title: `Wayfinding · Route — Dark`,
      view: wayfindingDarkView(WfaRoute, {
        screen: `deck`,
      }),
      c: 5,
      r: WAYFINDING_APP_BOARD_ROWS.views,
    },
    {
      id: `wfa-stops-dark`,
      title: `Wayfinding · All Destinations — Dark`,
      view: wayfindingDarkView(WfaRoute, {
        screen: `stops`,
      }),
      c: 6,
      r: WAYFINDING_APP_BOARD_ROWS.views,
    },
    {
      id: `wfa-stop-menu`,
      title: `Wayfinding · Destination Actions`,
      view: {
        component: WfaRoute,
        props: {
          screen: `stop-menu`,
        },
      },
      c: 1,
      r: WAYFINDING_APP_BOARD_ROWS.views2,
    },
    {
      id: `wfa-end`,
      title: `Wayfinding · End Route?`,
      view: {
        component: WfaRoute,
        props: {
          screen: `end`,
        },
      },
      c: 2,
      r: WAYFINDING_APP_BOARD_ROWS.views2,
    },
  ],
  edges: [
    {
      from: `c-menu`,
      to: `wfa-levels`,
      label: `Menu`,
    },
    {
      from: `wfa-levels`,
      to: `wfa-month`,
      label: `All routes`,
    },
    {
      from: `wfa-month`,
      to: `wfa-day`,
      label: `Select day`,
    },
    {
      from: `wfa-day`,
      to: `wfa-ended`,
      label: `Open route`,
    },
    {
      from: `wfa-levels`,
      to: `wfa-settings`,
      label: `Settings`,
    },
    {
      from: `wfa-levels`,
      to: `wfa-signin`,
      label: `Switch account`,
    },
    {
      from: `wfa-levels`,
      to: `wfa-places`,
      label: `Places`,
    },
    {
      from: `wfa-levels`,
      to: `wfa-help`,
      label: `Help`,
    },
    {
      from: `wfa-levels`,
      to: `wfa-feedback`,
      label: `Feedback`,
    },
    {
      from: `wfa-ended`,
      to: `wfa-report`,
      label: `Route details`,
    },
    {
      from: `wfa-report`,
      to: `wfa-report-distance`,
      label: `Distance`,
    },
    {
      from: `wfa-report-distance`,
      to: `wfa-report-load`,
      label: `Load`,
    },
    {
      from: `wfa-report-load`,
      to: `wfa-report-money`,
      label: `Money`,
    },
    {
      from: `wfa-ended`,
      to: `wfa-search`,
      label: `Search in route`,
    },
    {
      from: `wfa-search`,
      to: `wfa-search-results`,
      label: `Type`,
    },
    {
      from: `wfa-search-results`,
      to: `wfa-search-empty`,
      label: `No match`,
    },
    {
      from: `wfa-ended`,
      to: `wfa-duplicate`,
      label: `Duplicate route`,
    },
    {
      from: `wfa-ended`,
      to: `wfa-reopen`,
      label: `Reopen route`,
    },
    {
      from: `wfa-reopen`,
      to: `wfa-resumed`,
      label: `Resume route`,
    },
    {
      from: `wfa-ended`,
      to: `wfa-ended-stops`,
      label: `All destinations`,
    },
    {
      from: `wfa-peek`,
      to: `wfa-peek-menu`,
      label: `More`,
    },
    {
      from: `wfa-peek`,
      to: `wfa-resumed`,
      label: `Back to current`,
    },
    {
      from: `wfa-resumed`,
      to: `wfa-info`,
      label: `Info`,
    },
    {
      from: `wfa-resumed`,
      to: `wfa-peek`,
      label: `Swipe ahead`,
    },
    {
      from: `wfa-resumed`,
      to: `wfa-stops`,
      label: `All destinations`,
    },
    {
      from: `c-route`,
      to: `wfa-stops`,
      label: `All destinations`,
    },
    {
      from: `c-stop`,
      to: `wfa-info`,
      label: `Info`,
    },
    {
      from: `wfa-settings`,
      to: `wfa-set-look`,
      label: `Look`,
    },
    {
      from: `wfa-set-look`,
      to: `wfa-pick-language`,
      label: `Language`,
    },
    {
      from: `wfa-set-look`,
      to: `wfa-set-look-dark`,
      label: `Dark`,
    },
    {
      from: `wfa-settings`,
      to: `wfa-set-map`,
      label: `Map`,
    },
    {
      from: `wfa-set-map`,
      to: `wfa-pick-maptype`,
      label: `Map type`,
    },
    {
      from: `wfa-set-map`,
      to: `wfa-pick-cluster`,
      label: `Clustering threshold`,
    },
    {
      from: `wfa-settings`,
      to: `wfa-set-route`,
      label: `New routes`,
    },
    {
      from: `wfa-set-route`,
      to: `wfa-pick-service`,
      label: `Service time`,
    },
    {
      from: `wfa-set-route`,
      to: `wfa-pick-end`,
      label: `Route end`,
    },
    {
      from: `wfa-set-route`,
      to: `wfa-set-route-off`,
      label: `Optimization off`,
    },
    {
      from: `wfa-settings`,
      to: `wfa-set-drive`,
      label: `Driving`,
    },
    {
      from: `wfa-set-drive`,
      to: `wfa-pick-navapp`,
      label: `Navigation app`,
    },
    {
      from: `wfa-set-drive`,
      to: `wfa-pick-navmode`,
      label: `Navigation mode`,
    },
    {
      from: `wfa-set-drive`,
      to: `wfa-pick-color`,
      label: `Color scheme`,
    },
    {
      from: `wfa-set-drive`,
      to: `wfa-pick-speed`,
      label: `Speed limit`,
    },
    {
      from: `wfa-signin`,
      to: `wfa-signin-options`,
      label: `Other ways`,
    },
    {
      from: `wfa-signin-options`,
      to: `wfa-signin-invalid`,
      label: `Invalid email`,
    },
    {
      from: `wfa-signin-invalid`,
      to: `wfa-signin-filled`,
      label: `Fix email`,
    },
    {
      from: `wfa-signin-filled`,
      to: `wfa-signin-password`,
      label: `Continue`,
    },
    {
      from: `wfa-signin-password`,
      to: `wfa-signin-pass-empty`,
      label: `Sign in`,
    },
    {
      from: `wfa-signin-pass-empty`,
      to: `wfa-forgot`,
      label: `Forgot password?`,
    },
    {
      from: `wfa-signin-options`,
      to: `wfa-signin-sso`,
      label: `SSO`,
    },
    {
      from: `wfa-places`,
      to: `wfa-place-find`,
      label: `Add place`,
    },
    {
      from: `wfa-place-find`,
      to: `wfa-place-results`,
      label: `Type address`,
    },
    {
      from: `wfa-place-results`,
      to: `wfa-place-picked`,
      label: `Select`,
    },
    {
      from: `wfa-place-picked`,
      to: `wfa-place-details`,
      label: `Next`,
    },
    {
      from: `wfa-places`,
      to: `wfa-places-map`,
      label: `Places map`,
    },
    {
      from: `wfa-help`,
      to: `wfa-chat`,
      label: `Live chat`,
    },
    {
      from: `wfa-feedback`,
      to: `wfa-thanks`,
      label: `Submit`,
    },
    {
      from: `wfa-set-look-dark`,
      to: `wfa-levels-dark`,
      label: `Dark theme`,
    },
    {
      from: `wfa-levels-dark`,
      to: `wfa-month-dark`,
      label: `All routes`,
    },
    {
      from: `wfa-month-dark`,
      to: `wfa-day-dark`,
      label: `Select day`,
    },
    {
      from: `wfa-day-dark`,
      to: `wfa-card-dark`,
      label: `Open route`,
    },
    {
      from: `wfa-card-dark`,
      to: `wfa-map-dark`,
      label: `Map`,
    },
    {
      from: `wfa-map-dark`,
      to: `wfa-deck-dark`,
      label: `Back`,
    },
    {
      from: `wfa-deck-dark`,
      to: `wfa-stops-dark`,
      label: `All destinations`,
    },
    {
      from: `wfa-stops`,
      to: `wfa-stop-menu`,
      label: `Destination ⋯`,
    },
    {
      from: `wfa-stops`,
      to: `wfa-end`,
      label: `End route`,
    },
    {
      from: `wfa-end`,
      to: `wfa-ended`,
      label: `End route`,
    },
  ],
}
