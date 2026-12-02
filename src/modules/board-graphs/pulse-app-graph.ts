import type { Component } from 'vue'
import PuaAuth from '@/components/concepts/pulse/PuaAuth.vue'
import PuaHelp from '@/components/concepts/pulse/PuaHelp.vue'
import PuaMenu from '@/components/concepts/pulse/PuaMenu.vue'
import PuaSettings from '@/components/concepts/pulse/PuaSettings.vue'
import PuaTools from '@/components/concepts/pulse/PuaTools.vue'
import PuaViews from '@/components/concepts/pulse/PuaViews.vue'
import type { BoardEdge, BoardGraph, BoardGraphNode, ViewProps } from '@/types/models'

export const PULSE_APP_BOARD_ROW_START = 12.65

export const PULSE_APP_BOARD_ROW_STEP = 1.15

/** A pulse app node; `row` is counted from the first pulse app row. */
export const pulseAppNode = (
  id: string,
  title: string,
  component: Component,
  props: ViewProps,
  column: number,
  row: number,
): BoardGraphNode => ({
  id,
  title,
  view: {
    component,
    props,
  },
  c: column,
  r: PULSE_APP_BOARD_ROW_START + row * PULSE_APP_BOARD_ROW_STEP,
})

export const pulseAppEdge = (from: string, to: string, label: string): BoardEdge => ({
  from,
  to,
  label,
})

export const pulseAppGraph: BoardGraph = {
  nodes: [
    pulseAppNode(
      `pua-menu`,
      `Pulse · Menu`,
      PuaMenu,
      {
        screen: `menu`,
      },
      0,
      0,
    ),
    pulseAppNode(
      `pua-routes`,
      `Pulse · My Routes`,
      PuaMenu,
      {
        screen: `month`,
      },
      1,
      0,
    ),
    pulseAppNode(
      `pua-routes-day`,
      `Pulse · My Routes — Day`,
      PuaMenu,
      {
        screen: `day`,
      },
      2,
      0,
    ),
    pulseAppNode(
      `pua-day-list`,
      `Pulse · Day List`,
      PuaTools,
      {
        screen: `day-list`,
      },
      0,
      1,
    ),
    pulseAppNode(
      `pua-report`,
      `Pulse · Route Details`,
      PuaTools,
      {
        screen: `report`,
      },
      1,
      1,
    ),
    pulseAppNode(
      `pua-report-time`,
      `Pulse · Route Details — Time & Distance`,
      PuaTools,
      {
        screen: `report-time`,
      },
      2,
      1,
    ),
    pulseAppNode(
      `pua-report-load`,
      `Pulse · Route Details — Load & Money`,
      PuaTools,
      {
        screen: `report-load`,
      },
      3,
      1,
    ),
    pulseAppNode(
      `pua-actions`,
      `Pulse · Ended Route Actions`,
      PuaTools,
      {
        screen: `actions`,
      },
      4,
      1,
    ),
    pulseAppNode(
      `pua-search`,
      `Pulse · Search in Route`,
      PuaTools,
      {
        screen: `search`,
      },
      5,
      1,
    ),
    pulseAppNode(
      `pua-search-empty`,
      `Pulse · Search — No Results`,
      PuaTools,
      {
        screen: `search-empty`,
      },
      6,
      1,
    ),
    pulseAppNode(
      `pua-duplicate`,
      `Pulse · Duplicate Route?`,
      PuaTools,
      {
        screen: `duplicate`,
      },
      7,
      1,
    ),
    pulseAppNode(
      `pua-reopen`,
      `Pulse · Resume Route?`,
      PuaTools,
      {
        screen: `reopen`,
      },
      8,
      1,
    ),
    pulseAppNode(
      `pua-resumed`,
      `Pulse · Route Resumed`,
      PuaTools,
      {
        screen: `resumed`,
      },
      0,
      2,
    ),
    pulseAppNode(
      `pua-info`,
      `Pulse · Destination Info`,
      PuaTools,
      {
        screen: `info`,
      },
      1,
      2,
    ),
    pulseAppNode(
      `pua-card-2`,
      `Pulse · Later Destination`,
      PuaTools,
      {
        screen: `card-2`,
      },
      2,
      2,
    ),
    pulseAppNode(
      `pua-settings`,
      `Pulse · Settings`,
      PuaSettings,
      {
        screen: `main`,
      },
      0,
      3,
    ),
    pulseAppNode(
      `pua-settings-2`,
      `Pulse · Settings — Scrolled`,
      PuaSettings,
      {
        screen: `main-2`,
      },
      1,
      3,
    ),
    pulseAppNode(
      `pua-theme-light`,
      `Pulse · Settings — Light Theme`,
      PuaSettings,
      {
        screen: `theme-light`,
      },
      2,
      3,
    ),
    pulseAppNode(
      `pua-language`,
      `Pulse · Language`,
      PuaSettings,
      {
        screen: `language`,
      },
      3,
      3,
    ),
    pulseAppNode(
      `pua-maptype`,
      `Pulse · Map Type`,
      PuaSettings,
      {
        screen: `maptype`,
      },
      4,
      3,
    ),
    pulseAppNode(
      `pua-cluster`,
      `Pulse · Clustering Threshold`,
      PuaSettings,
      {
        screen: `cluster`,
      },
      5,
      3,
    ),
    pulseAppNode(
      `pua-defaults`,
      `Pulse · Default Route Settings`,
      PuaSettings,
      {
        screen: `defaults`,
      },
      6,
      3,
    ),
    pulseAppNode(
      `pua-service`,
      `Pulse · Default Service Time`,
      PuaSettings,
      {
        screen: `service`,
      },
      7,
      3,
    ),
    pulseAppNode(
      `pua-end`,
      `Pulse · Default Route End`,
      PuaSettings,
      {
        screen: `end`,
      },
      8,
      3,
    ),
    pulseAppNode(
      `pua-defaults-off`,
      `Pulse · Optimization Off`,
      PuaSettings,
      {
        screen: `defaults-off`,
      },
      9,
      3,
    ),
    pulseAppNode(
      `pua-nav`,
      `Pulse · Navigation Settings`,
      PuaSettings,
      {
        screen: `nav`,
      },
      0,
      4,
    ),
    pulseAppNode(
      `pua-nav-app`,
      `Pulse · Default Navigation App`,
      PuaSettings,
      {
        screen: `nav-app`,
      },
      1,
      4,
    ),
    pulseAppNode(
      `pua-nav-mode`,
      `Pulse · Navigation Mode`,
      PuaSettings,
      {
        screen: `nav-mode`,
      },
      2,
      4,
    ),
    pulseAppNode(
      `pua-color`,
      `Pulse · Color Scheme`,
      PuaSettings,
      {
        screen: `color`,
      },
      3,
      4,
    ),
    pulseAppNode(
      `pua-speed`,
      `Pulse · Show Speed Limit`,
      PuaSettings,
      {
        screen: `speed`,
      },
      4,
      4,
    ),
    pulseAppNode(
      `pua-traffic`,
      `Pulse · Live Traffic On`,
      PuaSettings,
      {
        screen: `nav-traffic`,
      },
      5,
      4,
    ),
    pulseAppNode(
      `pua-signin`,
      `Pulse · Sign In`,
      PuaAuth,
      {
        step: `welcome`,
      },
      0,
      5,
    ),
    pulseAppNode(
      `pua-options`,
      `Pulse · Sign-in Options`,
      PuaAuth,
      {
        step: `options`,
      },
      1,
      5,
    ),
    pulseAppNode(
      `pua-invalid`,
      `Pulse · Email — Invalid`,
      PuaAuth,
      {
        step: `invalid`,
      },
      2,
      5,
    ),
    pulseAppNode(
      `pua-filled`,
      `Pulse · Email — Filled`,
      PuaAuth,
      {
        step: `filled`,
      },
      3,
      5,
    ),
    pulseAppNode(
      `pua-password`,
      `Pulse · Sign in with Password`,
      PuaAuth,
      {
        step: `password`,
      },
      4,
      5,
    ),
    pulseAppNode(
      `pua-pass-empty`,
      `Pulse · Password — Empty`,
      PuaAuth,
      {
        step: `password-empty`,
      },
      5,
      5,
    ),
    pulseAppNode(
      `pua-forgot`,
      `Pulse · Forgot Password`,
      PuaAuth,
      {
        step: `forgot`,
      },
      6,
      5,
    ),
    pulseAppNode(
      `pua-sso`,
      `Pulse · Single Sign-on`,
      PuaAuth,
      {
        step: `sso`,
      },
      7,
      5,
    ),
    pulseAppNode(
      `pua-loc`,
      `Pulse · Locations`,
      PuaHelp,
      {
        screen: `loc`,
      },
      0,
      6,
    ),
    pulseAppNode(
      `pua-loc-add`,
      `Pulse · Add Address`,
      PuaHelp,
      {
        screen: `loc-add`,
      },
      1,
      6,
    ),
    pulseAppNode(
      `pua-loc-picked`,
      `Pulse · Add Address — Picked`,
      PuaHelp,
      {
        screen: `loc-picked`,
      },
      2,
      6,
    ),
    pulseAppNode(
      `pua-loc-form`,
      `Pulse · Contact Details`,
      PuaHelp,
      {
        screen: `loc-form`,
      },
      3,
      6,
    ),
    pulseAppNode(
      `pua-loc-map`,
      `Pulse · Locations Map`,
      PuaHelp,
      {
        screen: `loc-map`,
      },
      4,
      6,
    ),
    pulseAppNode(
      `pua-help`,
      `Pulse · Help`,
      PuaHelp,
      {
        screen: `help`,
      },
      5,
      6,
    ),
    pulseAppNode(
      `pua-chat`,
      `Pulse · Live Chat`,
      PuaHelp,
      {
        screen: `chat`,
      },
      6,
      6,
    ),
    pulseAppNode(
      `pua-feedback`,
      `Pulse · Share Feedback`,
      PuaHelp,
      {
        screen: `feedback`,
      },
      7,
      6,
    ),
    pulseAppNode(
      `pua-thanks`,
      `Pulse · Feedback — Thank You`,
      PuaHelp,
      {
        screen: `thanks`,
      },
      8,
      6,
    ),
    pulseAppNode(
      `pua-map`,
      `Pulse · Map View`,
      PuaViews,
      {
        screen: `map`,
      },
      0,
      7,
    ),
    pulseAppNode(
      `pua-light`,
      `Pulse · Light Theme`,
      PuaViews,
      {
        screen: `light`,
      },
      1,
      7,
    ),
    pulseAppNode(
      `pua-classic`,
      `Pulse · Classic Route View`,
      PuaViews,
      {
        screen: `classic`,
      },
      2,
      7,
    ),
    pulseAppNode(
      `pua-classic-menu`,
      `Pulse · Classic — Destination Menu`,
      PuaViews,
      {
        screen: `classic-menu`,
      },
      3,
      7,
    ),
    pulseAppNode(
      `pua-classic-end`,
      `Pulse · Classic — End Route?`,
      PuaViews,
      {
        screen: `classic-end`,
      },
      4,
      7,
    ),
    pulseAppNode(
      `pua-classic-ended`,
      `Pulse · Classic — Route Ended`,
      PuaViews,
      {
        screen: `classic-ended`,
      },
      5,
      7,
    ),
  ],
  edges: [
    pulseAppEdge(`c-menu`, `pua-menu`, `Menu`),
    pulseAppEdge(`pua-menu`, `pua-routes`, `All routes`),
    pulseAppEdge(`pua-routes`, `pua-routes-day`, `Select day`),
    pulseAppEdge(`pua-menu`, `pua-settings`, `Settings`),
    pulseAppEdge(`pua-menu`, `pua-signin`, `Switch account`),
    pulseAppEdge(`pua-menu`, `pua-loc`, `Locations`),
    pulseAppEdge(`pua-menu`, `pua-help`, `Help`),
    pulseAppEdge(`pua-menu`, `pua-feedback`, `Share feedback`),
    pulseAppEdge(`c-route`, `pua-day-list`, `Day list`),
    pulseAppEdge(`pua-day-list`, `pua-report`, `Route details`),
    pulseAppEdge(`pua-report`, `pua-report-time`, `Tab`),
    pulseAppEdge(`pua-report-time`, `pua-report-load`, `Tab`),
    pulseAppEdge(`pua-day-list`, `pua-actions`, `Route ended · More`),
    pulseAppEdge(`pua-actions`, `pua-search`, `Search in route`),
    pulseAppEdge(`pua-search`, `pua-search-empty`, `No match`),
    pulseAppEdge(`pua-actions`, `pua-duplicate`, `Duplicate route`),
    pulseAppEdge(`pua-actions`, `pua-reopen`, `Reopen route`),
    pulseAppEdge(`pua-reopen`, `pua-resumed`, `Resume`),
    pulseAppEdge(`pua-resumed`, `pua-info`, `Destination info`),
    pulseAppEdge(`pua-day-list`, `pua-map`, `Map`),
    pulseAppEdge(`pua-day-list`, `pua-search`, `Search`),
    pulseAppEdge(`pua-resumed`, `pua-card-2`, `Swipe`),
    pulseAppEdge(`c-stop`, `pua-info`, `Destination info`),
    pulseAppEdge(`pua-settings`, `pua-settings-2`, `Scroll`),
    pulseAppEdge(`pua-settings`, `pua-theme-light`, `Theme Light`),
    pulseAppEdge(`pua-settings`, `pua-language`, `Language`),
    pulseAppEdge(`pua-settings`, `pua-maptype`, `Map type`),
    pulseAppEdge(`pua-settings-2`, `pua-cluster`, `Clustering threshold`),
    pulseAppEdge(`pua-settings-2`, `pua-defaults`, `Default route settings`),
    pulseAppEdge(`pua-defaults`, `pua-service`, `Service time`),
    pulseAppEdge(`pua-defaults`, `pua-end`, `Route end`),
    pulseAppEdge(`pua-defaults`, `pua-defaults-off`, `Optimization off`),
    pulseAppEdge(`pua-settings-2`, `pua-nav`, `Navigation settings`),
    pulseAppEdge(`pua-nav`, `pua-nav-app`, `Default app`),
    pulseAppEdge(`pua-nav`, `pua-nav-mode`, `Mode`),
    pulseAppEdge(`pua-nav`, `pua-color`, `Color scheme`),
    pulseAppEdge(`pua-nav`, `pua-speed`, `Speed limit`),
    pulseAppEdge(`pua-nav`, `pua-traffic`, `Live traffic`),
    pulseAppEdge(`pua-signin`, `pua-options`, `Other sign-in options`),
    pulseAppEdge(`pua-options`, `pua-invalid`, `Invalid email`),
    pulseAppEdge(`pua-invalid`, `pua-filled`, `Fix email`),
    pulseAppEdge(`pua-filled`, `pua-password`, `Continue`),
    pulseAppEdge(`pua-password`, `pua-pass-empty`, `Sign in`),
    pulseAppEdge(`pua-password`, `pua-forgot`, `Forgot password?`),
    pulseAppEdge(`pua-options`, `pua-sso`, `Continue with SSO`),
    pulseAppEdge(`pua-loc`, `pua-loc-add`, `Add new contact`),
    pulseAppEdge(`pua-loc-add`, `pua-loc-picked`, `Select`),
    pulseAppEdge(`pua-loc-picked`, `pua-loc-form`, `Next`),
    pulseAppEdge(`pua-loc`, `pua-loc-map`, `Locations map`),
    pulseAppEdge(`pua-help`, `pua-chat`, `Live chat`),
    pulseAppEdge(`pua-feedback`, `pua-thanks`, `Submit`),
    pulseAppEdge(`pua-theme-light`, `pua-light`, `Light theme`),
    pulseAppEdge(`pua-settings`, `pua-classic`, `Immersive view off`),
    pulseAppEdge(`pua-classic`, `pua-classic-menu`, `Destination menu`),
    pulseAppEdge(`pua-classic`, `pua-classic-end`, `End route`),
    pulseAppEdge(`pua-classic-end`, `pua-classic-ended`, `Yes`),
  ],
}
