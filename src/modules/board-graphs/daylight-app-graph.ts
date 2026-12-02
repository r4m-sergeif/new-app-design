import type { Component } from 'vue'
import DarkView from '@/components/proto/DarkView.vue'
import DlaAccount from '@/components/concepts/daylight/DlaAccount.vue'
import DlaClassic from '@/components/concepts/daylight/DlaClassic.vue'
import DlaMenu from '@/components/concepts/daylight/DlaMenu.vue'
import DlaSettings from '@/components/concepts/daylight/DlaSettings.vue'
import DlaSupport from '@/components/concepts/daylight/DlaSupport.vue'
import DlaTools from '@/components/concepts/daylight/DlaTools.vue'
import type { BoardGraph, BoardGraphNode, ViewProps } from '@/types/models'

export const DAYLIGHT_APP_BOARD_ROWS = {
  menu: 16.1,
  tools: 17.25,
  settings: 18.4,
  account: 19.55,
  support: 20.7,
  views: 21.85,
}

/** Returns a node factory for `component` screens placed on board row `row`. */
export const makeDaylightAppNodeFactory =
  (component: Component, row: number) =>
  (id: string, title: string, screen: string, column: number): BoardGraphNode => ({
    id,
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

/** A node rendering `screen` with `view` as its props inside a dark-theme scope. */
export const daylightAppDarkNode = (
  id: string,
  title: string,
  screen: Component,
  view: ViewProps,
  column: number,
  row: number,
): BoardGraphNode => ({
  id,
  title,
  view: {
    component: DarkView,
    props: {
      screen,
      view,
    },
  },
  c: column,
  r: row,
})

export const daylightMenuNode = makeDaylightAppNodeFactory(DlaMenu, DAYLIGHT_APP_BOARD_ROWS.menu)

export const daylightToolsNode = makeDaylightAppNodeFactory(DlaTools, DAYLIGHT_APP_BOARD_ROWS.tools)

export const daylightSettingsNode = makeDaylightAppNodeFactory(DlaSettings, DAYLIGHT_APP_BOARD_ROWS.settings)

export const daylightAccountNode = makeDaylightAppNodeFactory(DlaAccount, DAYLIGHT_APP_BOARD_ROWS.account)

export const daylightSupportNode = makeDaylightAppNodeFactory(DlaSupport, DAYLIGHT_APP_BOARD_ROWS.support)

export const daylightClassicNode = makeDaylightAppNodeFactory(DlaClassic, DAYLIGHT_APP_BOARD_ROWS.views)

export const daylightAppGraph: BoardGraph = {
  nodes: [
    daylightMenuNode(`dla-menu`, `Menu · All Options`, `menu`, 0),
    daylightMenuNode(`dla-routes-month`, `My Routes · Month`, `month`, 1),
    daylightMenuNode(`dla-routes-day`, `My Routes · Day with Route`, `day`, 2),
    daylightMenuNode(`dla-guest`, `Menu · Not Signed In`, `guest`, 3),
    daylightToolsNode(`dla-sheet`, `Route Sheet · Expanded`, `sheet`, 0),
    daylightToolsNode(`dla-report`, `Route Details · General`, `report`, 1),
    daylightToolsNode(`dla-report-time`, `Route Details · Distance and Duration`, `time`, 2),
    daylightToolsNode(`dla-report-load`, `Route Details · Load and Cost`, `load`, 3),
    daylightToolsNode(`dla-stop-info`, `Destination Info · Order and Visit`, `info`, 4),
    daylightToolsNode(`dla-ended`, `Ended Route · Actions`, `ended`, 5),
    daylightToolsNode(`dla-search`, `Search in Route`, `search`, 6),
    daylightToolsNode(`dla-search-none`, `Search · No Results`, `none`, 7),
    daylightToolsNode(`dla-copy`, `Duplicate · Copy Opened`, `copy`, 8),
    daylightToolsNode(`dla-reopened`, `Route Reopened`, `reopened`, 9),
    daylightToolsNode(`dla-reopen-ask`, `Resume Route Now?`, `reopen`, 10),
    daylightToolsNode(`dla-dup-ask`, `Duplicate Ended Route?`, `dupask`, 11),
    daylightToolsNode(`dla-stop-info-now`, `Destination Info · Current Destination`, `infonow`, 12),
    daylightSettingsNode(`dla-settings`, `Settings`, `main`, 0),
    daylightAppDarkNode(
      `dla-settings-night`,
      `Settings · Dark Theme`,
      DlaSettings,
      {
        screen: `main`,
        theme: `dark`,
      },
      1,
      DAYLIGHT_APP_BOARD_ROWS.settings,
    ),
    daylightSettingsNode(`dla-language`, `Language`, `language`, 2),
    daylightSettingsNode(`dla-maptype`, `Map Type`, `maptype`, 3),
    daylightSettingsNode(`dla-cluster`, `Clustering Threshold`, `cluster`, 4),
    daylightSettingsNode(`dla-defaults`, `Route Defaults`, `defaults`, 5),
    daylightSettingsNode(`dla-defaults-off`, `Route Defaults · Optimization Off`, `defaults-off`, 6),
    daylightSettingsNode(`dla-nav-settings`, `Navigation Settings`, `nav`, 7),
    daylightAccountNode(`dla-signin`, `Sign In`, `welcome`, 0),
    daylightAccountNode(`dla-signin-email`, `Sign-in Options · Email`, `options`, 1),
    daylightAccountNode(`dla-signin-invalid`, `Email · Invalid`, `invalid`, 2),
    daylightAccountNode(`dla-password`, `Sign In with Password`, `password`, 3),
    daylightAccountNode(`dla-sso`, `Single Sign-on`, `sso`, 4),
    daylightAccountNode(`dla-forgot`, `Forgot Password`, `forgot`, 5),
    daylightAccountNode(`dla-password-empty`, `Password · Empty`, `password-empty`, 6),
    daylightSupportNode(`dla-places`, `Places · Map`, `places`, 0),
    daylightSupportNode(`dla-place-search`, `Add Place · Search`, `search`, 1),
    daylightSupportNode(`dla-place-picked`, `Add Place · Picked`, `picked`, 2),
    daylightSupportNode(`dla-place-form`, `Add Place · Details`, `form`, 3),
    daylightSupportNode(`dla-help`, `Help`, `help`, 4),
    daylightSupportNode(`dla-chat`, `Live Chat`, `chat`, 5),
    daylightSupportNode(`dla-feedback`, `Share Feedback`, `feedback`, 6),
    daylightSupportNode(`dla-thanks`, `Feedback · Thank You`, `thanks`, 7),
    daylightSupportNode(`dla-places-list`, `Places · List`, `list`, 8),
    daylightSupportNode(`dla-chat-menu`, `Live Chat · Options`, `chatmenu`, 9),
    daylightAppDarkNode(
      `dla-night-menu`,
      `Night · Menu`,
      DlaMenu,
      {
        screen: `menu`,
      },
      0,
      DAYLIGHT_APP_BOARD_ROWS.views,
    ),
    daylightAppDarkNode(
      `dla-night-month`,
      `Night · My Routes`,
      DlaMenu,
      {
        screen: `month`,
      },
      1,
      DAYLIGHT_APP_BOARD_ROWS.views,
    ),
    daylightAppDarkNode(
      `dla-night-day`,
      `Night · Day with Route`,
      DlaMenu,
      {
        screen: `day`,
      },
      2,
      DAYLIGHT_APP_BOARD_ROWS.views,
    ),
    daylightAppDarkNode(
      `dla-night-stop`,
      `Night · Next Destination`,
      DlaTools,
      {
        screen: `stop`,
      },
      3,
      DAYLIGHT_APP_BOARD_ROWS.views,
    ),
    daylightAppDarkNode(
      `dla-night-stops`,
      `Night · Route Sheet`,
      DlaTools,
      {
        screen: `sheet`,
      },
      4,
      DAYLIGHT_APP_BOARD_ROWS.views,
    ),
    daylightClassicNode(`dla-classic`, `Classic · Route List`, `list`, 5),
    daylightClassicNode(`dla-classic-menu`, `Classic · Destination Menu`, `menu`, 6),
    daylightClassicNode(`dla-classic-end`, `Classic · End Route?`, `end`, 7),
    daylightClassicNode(`dla-classic-ended`, `Classic · Route Ended`, `ended`, 8),
  ],
  edges: [
    {
      from: `c-menu`,
      to: `dla-menu`,
      label: `All options`,
    },
    {
      from: `dla-menu`,
      to: `dla-routes-month`,
      label: `Routes`,
    },
    {
      from: `dla-routes-month`,
      to: `dla-routes-day`,
      label: `Pick day`,
    },
    {
      from: `dla-routes-day`,
      to: `c-today`,
      label: `Open route`,
    },
    {
      from: `dla-menu`,
      to: `d-plan`,
      label: `New route`,
    },
    {
      from: `c-route`,
      to: `dla-sheet`,
      label: `Expand`,
    },
    {
      from: `dla-sheet`,
      to: `dla-report`,
      label: `Route details`,
    },
    {
      from: `dla-report`,
      to: `dla-report-time`,
      label: `Distance`,
    },
    {
      from: `dla-report-time`,
      to: `dla-report-load`,
      label: `Load & Cost`,
    },
    {
      from: `dla-sheet`,
      to: `dla-stop-info`,
      label: `Destination info`,
    },
    {
      from: `d-summary`,
      to: `dla-ended`,
      label: `Route actions`,
    },
    {
      from: `dla-ended`,
      to: `dla-search`,
      label: `Search`,
    },
    {
      from: `dla-search`,
      to: `dla-search-none`,
      label: `No match`,
    },
    {
      from: `dla-ended`,
      to: `dla-dup-ask`,
      label: `Duplicate`,
    },
    {
      from: `dla-dup-ask`,
      to: `dla-copy`,
      label: `Duplicate`,
    },
    {
      from: `dla-ended`,
      to: `dla-reopen-ask`,
      label: `Reopen`,
    },
    {
      from: `dla-reopen-ask`,
      to: `dla-reopened`,
      label: `Resume`,
    },
    {
      from: `dla-sheet`,
      to: `dlo-routemenu`,
      label: `Route actions`,
    },
    {
      from: `c-menu`,
      to: `dla-guest`,
      label: `Not signed in`,
    },
    {
      from: `dla-guest`,
      to: `dla-signin`,
      label: `Sign In`,
    },
    {
      from: `dla-places`,
      to: `dla-places-list`,
      label: `List`,
    },
    {
      from: `dla-chat`,
      to: `dla-chat-menu`,
      label: `Options`,
    },
    {
      from: `d-settings`,
      to: `dla-settings`,
      label: `All settings`,
    },
    {
      from: `dla-menu`,
      to: `dla-settings`,
      label: `Settings`,
    },
    {
      from: `dla-settings`,
      to: `dla-settings-night`,
      label: `Theme Dark`,
    },
    {
      from: `dla-settings`,
      to: `dla-language`,
      label: `Language`,
    },
    {
      from: `dla-settings`,
      to: `dla-maptype`,
      label: `Map type`,
    },
    {
      from: `dla-settings`,
      to: `dla-cluster`,
      label: `Threshold`,
    },
    {
      from: `dla-settings`,
      to: `dla-defaults`,
      label: `Route defaults`,
    },
    {
      from: `dla-defaults`,
      to: `dla-defaults-off`,
      label: `Optimization off`,
    },
    {
      from: `dla-settings`,
      to: `dla-nav-settings`,
      label: `Navigation`,
    },
    {
      from: `dla-menu`,
      to: `dla-signin`,
      label: `Sign out`,
    },
    {
      from: `dla-signin`,
      to: `dla-signin-email`,
      label: `Other options`,
    },
    {
      from: `dla-signin-email`,
      to: `dla-signin-invalid`,
      label: `Bad email`,
    },
    {
      from: `dla-signin-email`,
      to: `dla-password`,
      label: `Continue`,
    },
    {
      from: `dla-signin-email`,
      to: `dla-sso`,
      label: `SSO`,
    },
    {
      from: `dla-password`,
      to: `dla-forgot`,
      label: `Forgot password`,
    },
    {
      from: `dla-password`,
      to: `dla-password-empty`,
      label: `Sign In, empty`,
    },
    {
      from: `dla-menu`,
      to: `dla-places`,
      label: `Places`,
    },
    {
      from: `dla-places`,
      to: `dla-place-search`,
      label: `Add place`,
    },
    {
      from: `dla-place-search`,
      to: `dla-place-picked`,
      label: `Pick`,
    },
    {
      from: `dla-place-picked`,
      to: `dla-place-form`,
      label: `Use spot`,
    },
    {
      from: `dla-menu`,
      to: `dla-help`,
      label: `Help`,
    },
    {
      from: `dla-help`,
      to: `dla-chat`,
      label: `Live chat`,
    },
    {
      from: `dla-menu`,
      to: `dla-feedback`,
      label: `Share feedback`,
    },
    {
      from: `dla-feedback`,
      to: `dla-thanks`,
      label: `Submit`,
    },
    {
      from: `dla-settings-night`,
      to: `dla-night-menu`,
      label: `Night glass`,
    },
    {
      from: `dla-night-menu`,
      to: `dla-night-month`,
      label: `Routes`,
    },
    {
      from: `dla-night-month`,
      to: `dla-night-day`,
      label: `Pick day`,
    },
    {
      from: `dla-night-stop`,
      to: `dla-night-stops`,
      label: `All destinations`,
    },
    {
      from: `d-night`,
      to: `dla-night-stop`,
      label: `Destination card`,
    },
    {
      from: `dla-classic`,
      to: `dla-classic-menu`,
      label: `Destination menu`,
    },
    {
      from: `dla-classic`,
      to: `dla-classic-end`,
      label: `End route`,
    },
    {
      from: `dla-classic-end`,
      to: `dla-classic-ended`,
      label: `End`,
    },
  ],
}
