import { computed, inject, provide, type InjectionKey } from 'vue'
import { protoSettings } from '@/modules/proto/board-screens'
// Fonts and the per-design CSS overrides that go with the design systems below
import '@/styles/fonts.css'
import '@/styles/designs/common.css'
import '@/styles/designs/pro.css'
import '@/styles/designs/here.css'
import '@/styles/designs/hivis.css'
import '@/styles/designs/hivisent.css'
import '@/styles/designs/meridian.css'
import '@/styles/designs/next.css'

/** Names of the CSS custom properties a design system defines (used as `--<name>`). */
export type DesignTokenName =
  | 'font'
  | 'c-bg'
  | 'c-surface'
  | 'c-surface-2'
  | 'c-line'
  | 'c-line-strong'
  | 'c-text-1'
  | 'c-text-2'
  | 'c-text-3'
  | 'c-primary'
  | 'c-primary-soft'
  | 'c-action'
  | 'c-action-press'
  | 'c-on-action'
  | 'c-pin'
  | 'c-route'
  | 'c-route-done'
  | 'c-success'
  | 'c-success-soft'
  | 'c-danger'
  | 'c-danger-soft'
  | 'c-warning'
  | 'c-warning-soft'
  | 'c-nav-bg'
  | 'c-nav-ink'
  | 'c-nav-ink-2'
  | 'c-map-land'
  | 'c-map-road'
  | 'c-map-water'
  | 'c-map-park'
  | 'btn-2-bg'
  | 'btn-2-border'
  | 'btn-2-ink'
  | 'fs-caption'
  | 'fs-small'
  | 'fs-body'
  | 'fs-title'
  | 'fs-headline'
  | 'fs-display'
  | 'lh-caption'
  | 'lh-small'
  | 'lh-body'
  | 'lh-title'
  | 'lh-headline'
  | 'lh-display'
  | 'fw-medium'
  | 'fw-strong'
  | 'fw-heavy'
  | 'ls-title'
  | 'h-button'
  | 'h-chip'
  | 'r-control'
  | 'r-card'
  | 'r-sheet'
  | 'r-pin'
  | 'r-float'
  | 'shadow-float'
  | 'shadow-sheet'
  | 'card-border'
  | 'shadow-card'
  | 'shadow-action'
  | 'sp-gutter'
  | 'sp-card'
  | 'sp-gap'
  | 'sp-section'

export type DesignTokens = Record<DesignTokenName, string>

/**
 * Layout variant chosen by a design system for each UI part (`pin: 'callout'`, `list: 'timeline'`…).
 * Applied as `v-<part>-<variant>` classes and read by components to switch markup.
 */
export interface DesignVariants {
  pin: string
  list: string
  progress: string
  nextCard: string
  navDock: string
  sections: string
  grouping: string
  streetView: string
  navBanner: string
  home: string
  placeCard: string
  status: string
  sheetHead: string
  choice: string
  overview: string
  icons: string
}

/** A design system of the redesigned app: CSS tokens plus component layout variants. */
export interface DesignSystem {
  name: string
  /** Sort order in the design picker. */
  order?: number
  tokens: DesignTokens
  variants: DesignVariants
}

export const defineDesign = (design: DesignSystem) => design

export const DESIGN_FONT_STACKS = {
  Inter: `'Inter', -apple-system, system-ui, sans-serif`,
  'DM Sans': `'DM Sans', -apple-system, system-ui, sans-serif`,
  'Open Sans': `'Open Sans', -apple-system, system-ui, sans-serif`,
  Archivo: `'Archivo Variable', 'Archivo', -apple-system, system-ui, sans-serif`,
  'Fira Sans': `'Fira Sans', -apple-system, system-ui, sans-serif`,
  Geist: `'Geist Variable', 'Geist', -apple-system, system-ui, sans-serif`,
  'Nunito Sans': `'Nunito Sans Variable', 'Nunito Sans', -apple-system, system-ui, sans-serif`,
  System: `-apple-system, system-ui, sans-serif`,
}

export const designR4mNext = defineDesign({
  name: `R4M Next`,
  order: 0,
  tokens: {
    font: DESIGN_FONT_STACKS[`Open Sans`],
    'c-bg': `#f4f7fb`,
    'c-surface': `#ffffff`,
    'c-surface-2': `#f0f3f9`,
    'c-line': `#e7e9f0`,
    'c-line-strong': `#d3d8e4`,
    'c-text-1': `#1e2b48`,
    'c-text-2': `#5a6888`,
    'c-text-3': `#677189`,
    'c-primary': `#333e94`,
    'c-primary-soft': `#ebedf8`,
    'c-action': `#80bf00`,
    'c-action-press': `#77b100`,
    'c-on-action': `#ffffff`,
    'c-pin': `#ff6400`,
    'c-route': `#3f7fe8`,
    'c-route-done': `#b9c3dc`,
    'c-success': `#80bf00`,
    'c-success-soft': `#f0f8e1`,
    'c-danger': `#d64f4f`,
    'c-danger-soft': `#fbecec`,
    'c-warning': `#ff6400`,
    'c-warning-soft': `#fff1e6`,
    'c-nav-bg': `#1e2b48`,
    'c-nav-ink': `#ffffff`,
    'c-nav-ink-2': `#9aa6c4`,
    'c-map-land': `#eef2f7`,
    'c-map-road': `#ffffff`,
    'c-map-water': `#c9dcf8`,
    'c-map-park': `#dff0d2`,
    'btn-2-bg': `var(--c-surface)`,
    'btn-2-border': `var(--c-line)`,
    'btn-2-ink': `#1e2b48`,
    'fs-caption': `13px`,
    'fs-small': `15px`,
    'fs-body': `17px`,
    'fs-title': `20px`,
    'fs-headline': `26px`,
    'fs-display': `32px`,
    'lh-caption': `18px`,
    'lh-small': `21px`,
    'lh-body': `24px`,
    'lh-title': `26px`,
    'lh-headline': `32px`,
    'lh-display': `38px`,
    'fw-medium': `600`,
    'fw-strong': `700`,
    'fw-heavy': `800`,
    'ls-title': `-0.02em`,
    'h-button': `56px`,
    'h-chip': `40px`,
    'r-control': `var(--r-md)`,
    'r-card': `var(--r-xl)`,
    'r-sheet': `var(--r-xl)`,
    'r-pin': `var(--r-md)`,
    'r-float': `999px`,
    'shadow-float': `0 4px 14px rgba(30, 43, 72, 0.14)`,
    'shadow-sheet': `0 -8px 32px rgba(30, 43, 72, 0.12)`,
    'card-border': `1px solid rgba(30, 43, 72, 0.05)`,
    'shadow-card': `0 1px 2px rgba(30, 43, 72, 0.04), 0 8px 24px rgba(30, 43, 72, 0.06)`,
    'shadow-action': `0 8px 20px rgba(128, 191, 0, 0.32)`,
    'sp-gutter': `20px`,
    'sp-card': `16px`,
    'sp-gap': `24px`,
    'sp-section': `32px`,
  },
  variants: {
    pin: `callout`,
    list: `timeline`,
    progress: `cells`,
    nextCard: `metrics`,
    navDock: `card`,
    sections: `caption`,
    grouping: `cards`,
    streetView: `hero`,
    navBanner: `card`,
    home: `list`,
    placeCard: `page`,
    status: `badge`,
    sheetHead: `plain`,
    choice: `radio`,
    overview: `sheet`,
    icons: `line`,
  },
})

export const designCompass = defineDesign({
  name: `R4M Compass`,
  order: 2,
  tokens: {
    font: DESIGN_FONT_STACKS[`Open Sans`],
    'c-bg': `#f2f5fa`,
    'c-surface': `#ffffff`,
    'c-surface-2': `#eef1f7`,
    'c-line': `#e4e8f0`,
    'c-line-strong': `#c5ccda`,
    'c-text-1': `#1e2b48`,
    'c-text-2': `#44506b`,
    'c-text-3': `#58637d`,
    'c-primary': `#1e2b48`,
    'c-primary-soft': `#e8ecf3`,
    'c-action': `#4a7c00`,
    'c-action-press': `#406c00`,
    'c-on-action': `#ffffff`,
    'c-pin': `#ff6400`,
    'c-route': `#2e48b1`,
    'c-route-done': `#c3cbe0`,
    'c-success': `#4a7c00`,
    'c-success-soft': `#eef6e0`,
    'c-danger': `#c4291d`,
    'c-danger-soft': `#fef3f2`,
    'c-warning': `#b84a00`,
    'c-warning-soft': `#fff1e6`,
    'c-nav-bg': `#1e2b48`,
    'c-nav-ink': `#ffffff`,
    'c-nav-ink-2': `#b6bfd4`,
    'c-map-land': `#e6eaf1`,
    'c-map-road': `#ffffff`,
    'c-map-water': `#cfdcf2`,
    'c-map-park': `#e1ecd8`,
    'btn-2-bg': `var(--c-surface)`,
    'btn-2-border': `var(--c-line-strong)`,
    'btn-2-ink': `#1e2b48`,
    'fs-caption': `12px`,
    'fs-small': `14px`,
    'fs-body': `16px`,
    'fs-title': `18px`,
    'fs-headline': `22px`,
    'fs-display': `28px`,
    'lh-caption': `16px`,
    'lh-small': `20px`,
    'lh-body': `22px`,
    'lh-title': `24px`,
    'lh-headline': `28px`,
    'lh-display': `34px`,
    'fw-medium': `500`,
    'fw-strong': `600`,
    'fw-heavy': `700`,
    'ls-title': `-0.015em`,
    'h-button': `50px`,
    'h-chip': `34px`,
    'r-control': `var(--r-md)`,
    'r-card': `var(--r-md)`,
    'r-sheet': `var(--r-xl)`,
    'r-pin': `var(--r-xs)`,
    'r-float': `999px`,
    'shadow-float': `0 1px 2px rgba(30, 43, 72, 0.08), 0 4px 12px rgba(30, 43, 72, 0.12)`,
    'shadow-sheet': `0 -1px 0 rgba(30, 43, 72, 0.06), 0 -10px 28px rgba(30, 43, 72, 0.12)`,
    'card-border': `1px solid #e4e8f0`,
    'shadow-card': `none`,
    'shadow-action': `none`,
    'sp-gutter': `16px`,
    'sp-card': `16px`,
    'sp-gap': `24px`,
    'sp-section': `24px`,
  },
  variants: {
    pin: `square`,
    list: `itinerary`,
    progress: `bar`,
    nextCard: `metrics`,
    navDock: `bar`,
    sections: `caption`,
    grouping: `cards`,
    streetView: `card`,
    navBanner: `tile`,
    home: `deck`,
    placeCard: `deck`,
    status: `tile`,
    sheetHead: `close`,
    choice: `chips`,
    overview: `deck`,
    icons: `solid`,
  },
})

export const designMeridian = defineDesign({
  name: `R4M Meridian`,
  tokens: {
    font: DESIGN_FONT_STACKS.Geist,
    'c-bg': `#e8ecf1`,
    'c-surface': `#ffffff`,
    'c-surface-2': `#f3f5f8`,
    'c-line': `#dbe0e7`,
    'c-line-strong': `#aeb7c4`,
    'c-text-1': `#0b1220`,
    'c-text-2': `#364152`,
    'c-text-3': `#556072`,
    'c-primary': `#1a47d1`,
    'c-primary-soft': `#e7edfc`,
    'c-action': `#1a47d1`,
    'c-action-press': `#1238a8`,
    'c-on-action': `#ffffff`,
    'c-pin': `#0b1220`,
    'c-route': `#1a47d1`,
    'c-route-done': `#8d97a8`,
    'c-success': `#0a7348`,
    'c-success-soft': `#e2f2e9`,
    'c-danger': `#bf2419`,
    'c-danger-soft': `#fbe7e5`,
    'c-warning': `#9a5500`,
    'c-warning-soft': `#fcf0dc`,
    'c-nav-bg': `#0b1220`,
    'c-nav-ink': `#ffffff`,
    'c-nav-ink-2': `#aab4c5`,
    'c-map-land': `#e8ebef`,
    'c-map-road': `#ffffff`,
    'c-map-water': `#bdd0e4`,
    'c-map-park': `#d2e3d0`,
    'btn-2-bg': `var(--c-surface)`,
    'btn-2-border': `var(--c-line-strong)`,
    'btn-2-ink': `#0b1220`,
    'fs-caption': `13px`,
    'fs-small': `15px`,
    'fs-body': `17px`,
    'fs-title': `20px`,
    'fs-headline': `26px`,
    'fs-display': `34px`,
    'lh-caption': `16px`,
    'lh-small': `20px`,
    'lh-body': `24px`,
    'lh-title': `26px`,
    'lh-headline': `32px`,
    'lh-display': `40px`,
    'fw-medium': `500`,
    'fw-strong': `600`,
    'fw-heavy': `700`,
    'ls-title': `-0.015em`,
    'h-button': `56px`,
    'h-chip': `40px`,
    'r-control': `var(--r-md)`,
    'r-card': `var(--r-md)`,
    'r-sheet': `var(--r-lg)`,
    'r-pin': `var(--r-sm)`,
    'r-float': `12px`,
    'shadow-float': `0 1px 2px rgb(11 18 32 / 12%), 0 6px 16px rgb(11 18 32 / 10%)`,
    'shadow-sheet': `0 -1px 0 #dbe0e7, 0 -10px 28px rgb(11 18 32 / 8%)`,
    'card-border': `none`,
    'shadow-card': `none`,
    'shadow-action': `none`,
    'sp-gutter': `16px`,
    'sp-card': `16px`,
    'sp-gap': `24px`,
    'sp-section': `24px`,
  },
  variants: {
    pin: `tag`,
    list: `ledger`,
    progress: `bar`,
    nextCard: `metrics`,
    navDock: `ledger`,
    navBanner: `card`,
    sections: `caption`,
    grouping: `cards`,
    streetView: `frame`,
    home: `ledger`,
    placeCard: `ledger`,
    status: `ledger`,
    sheetHead: `close`,
    choice: `radio`,
    overview: `ledger`,
    icons: `line`,
  },
})

export const designHiVis = defineDesign({
  name: `R4M Hi-Vis`,
  order: 4,
  tokens: {
    font: DESIGN_FONT_STACKS[`Nunito Sans`],
    'c-bg': `#F4F6F8`,
    'c-surface': `#FFFFFF`,
    'c-surface-2': `#EEF1F5`,
    'c-line': `#E1E5EB`,
    'c-line-strong': `#B8C0CC`,
    'c-text-1': `#1A2440`,
    'c-text-2': `#465169`,
    'c-text-3': `#56617A`,
    'c-primary': `#1766D6`,
    'c-primary-soft': `#E3EEFC`,
    'c-action': `#1766D6`,
    'c-action-press': `#1257BB`,
    'c-on-action': `#FFFFFF`,
    'c-pin': `#FFD60A`,
    'c-route': `#1766D6`,
    'c-route-done': `#AAB3C0`,
    'c-success': `#1F8A3A`,
    'c-success-soft': `#E1F4E4`,
    'c-danger': `#D2311F`,
    'c-danger-soft': `#FCE6E2`,
    'c-warning': `#A86300`,
    'c-warning-soft': `#FFF5D1`,
    'c-nav-bg': `#FFFFFF`,
    'c-nav-ink': `#1A2440`,
    'c-nav-ink-2': `#465169`,
    'c-map-land': `#ECEFE8`,
    'c-map-road': `#FFFFFF`,
    'c-map-water': `#BCD6EC`,
    'c-map-park': `#CFE6C4`,
    'btn-2-bg': `var(--c-surface)`,
    'btn-2-border': `#D3D9E1`,
    'btn-2-ink': `#1A2440`,
    'fs-caption': `13px`,
    'fs-small': `15px`,
    'fs-body': `17px`,
    'fs-title': `21px`,
    'fs-headline': `28px`,
    'fs-display': `36px`,
    'lh-caption': `17px`,
    'lh-small': `20px`,
    'lh-body': `24px`,
    'lh-title': `27px`,
    'lh-headline': `34px`,
    'lh-display': `42px`,
    'fw-medium': `600`,
    'fw-strong': `700`,
    'fw-heavy': `800`,
    'ls-title': `-0.01em`,
    'h-button': `58px`,
    'h-chip': `44px`,
    'r-control': `var(--r-md)`,
    'r-card': `var(--r-lg)`,
    'r-sheet': `var(--r-xl)`,
    'r-pin': `var(--r-sm)`,
    'r-float': `14px`,
    'shadow-float': `0 0 0 2px #D3D9E1, 0 4px 0 #D3D9E1`,
    'shadow-sheet': `0 -2px 0 #E1E5EB, 0 -12px 30px rgb(26 36 64 / 8%)`,
    'card-border': `2px solid #E1E5EB`,
    'shadow-card': `0 3px 0 #E1E5EB`,
    'shadow-action': `0 4px 0 #0E4BA3`,
    'sp-gutter': `16px`,
    'sp-card': `16px`,
    'sp-gap': `24px`,
    'sp-section': `24px`,
  },
  variants: {
    pin: `plate`,
    list: `path`,
    progress: `bar`,
    nextCard: `metrics`,
    navDock: `ledger`,
    navBanner: `card`,
    sections: `caption`,
    grouping: `cards`,
    streetView: `plate`,
    home: `path`,
    placeCard: `ledger`,
    status: `ledger`,
    sheetHead: `close`,
    choice: `chips`,
    overview: `path`,
    icons: `solid`,
  },
})

export const designHiVisEnterprise = defineDesign({
  name: `R4M Hi-Vis Enterprise`,
  tokens: {
    font: DESIGN_FONT_STACKS[`Nunito Sans`],
    'c-bg': `#F4F6F8`,
    'c-surface': `#FFFFFF`,
    'c-surface-2': `#EEF1F5`,
    'c-line': `#E1E5EB`,
    'c-line-strong': `#B8C0CC`,
    'c-text-1': `#1A2440`,
    'c-text-2': `#465169`,
    'c-text-3': `#56617A`,
    'c-primary': `#1766D6`,
    'c-primary-soft': `#E3EEFC`,
    'c-action': `#1766D6`,
    'c-action-press': `#1257BB`,
    'c-on-action': `#FFFFFF`,
    'c-pin': `#FFD60A`,
    'c-route': `#1766D6`,
    'c-route-done': `#AAB3C0`,
    'c-success': `#1F8A3A`,
    'c-success-soft': `#E1F4E4`,
    'c-danger': `#D2311F`,
    'c-danger-soft': `#FCE6E2`,
    'c-warning': `#A86300`,
    'c-warning-soft': `#FFF5D1`,
    'c-nav-bg': `#FFFFFF`,
    'c-nav-ink': `#1A2440`,
    'c-nav-ink-2': `#465169`,
    'c-map-land': `#ECEFE8`,
    'c-map-road': `#FFFFFF`,
    'c-map-water': `#BCD6EC`,
    'c-map-park': `#CFE6C4`,
    'btn-2-bg': `var(--c-surface)`,
    'btn-2-border': `#D3D9E1`,
    'btn-2-ink': `#1A2440`,
    'fs-caption': `13px`,
    'fs-small': `14px`,
    'fs-body': `16px`,
    'fs-title': `18px`,
    'fs-headline': `20px`,
    'fs-display': `24px`,
    'lh-caption': `18px`,
    'lh-small': `20px`,
    'lh-body': `22px`,
    'lh-title': `24px`,
    'lh-headline': `26px`,
    'lh-display': `30px`,
    'fw-medium': `500`,
    'fw-strong': `700`,
    'fw-heavy': `800`,
    'ls-title': `-0.01em`,
    'h-button': `54px`,
    'h-chip': `44px`,
    'r-control': `var(--r-md)`,
    'r-card': `var(--r-md)`,
    'r-sheet': `var(--r-lg)`,
    'r-pin': `var(--r-sm)`,
    'r-float': `10px`,
    'shadow-float': `0 0 0 1px #D3D9E1, 0 2px 0 #D3D9E1, 0 6px 16px rgb(26 36 64 / 8%)`,
    'shadow-sheet': `0 -1px 0 #E1E5EB, 0 -8px 24px rgb(26 36 64 / 7%)`,
    'card-border': `1px solid #DCE1E8`,
    'shadow-card': `0 2px 0 #E1E5EB`,
    'shadow-action': `0 3px 0 #0E4BA3`,
    'sp-gutter': `16px`,
    'sp-card': `12px`,
    'sp-gap': `16px`,
    'sp-section': `20px`,
  },
  variants: {
    pin: `plate`,
    list: `path`,
    progress: `bar`,
    nextCard: `metrics`,
    navDock: `ledger`,
    navBanner: `card`,
    sections: `caption`,
    grouping: `cards`,
    streetView: `plate`,
    home: `path`,
    placeCard: `ledger`,
    status: `ledger`,
    sheetHead: `close`,
    choice: `chips`,
    overview: `path`,
    icons: `solid`,
  },
})

export const designPro = defineDesign({
  name: `R4M Pro`,
  order: 1,
  tokens: {
    font: DESIGN_FONT_STACKS[`Open Sans`],
    'c-bg': `#f4f5f8`,
    'c-surface': `#ffffff`,
    'c-surface-2': `#f2f4f7`,
    'c-line': `#e4e7ec`,
    'c-line-strong': `#d0d5dd`,
    'c-text-1': `#101828`,
    'c-text-2': `#475467`,
    'c-text-3': `#667085`,
    'c-primary': `#2e48b1`,
    'c-primary-soft': `#eef1fb`,
    'c-action': `#1e2b48`,
    'c-action-press': `#111a2e`,
    'c-on-action': `#ffffff`,
    'c-pin': `#ff6400`,
    'c-route': `#2e48b1`,
    'c-route-done': `#c3cbe0`,
    'c-success': `#4a7c00`,
    'c-success-soft': `#eef6e0`,
    'c-danger': `#d92d20`,
    'c-danger-soft': `#fef3f2`,
    'c-warning': `#c25000`,
    'c-warning-soft': `#fff4ea`,
    'c-nav-bg': `#0f1729`,
    'c-nav-ink': `#ffffff`,
    'c-nav-ink-2': `#98a2b3`,
    'c-map-land': `#eceff4`,
    'c-map-road': `#ffffff`,
    'c-map-water': `#cfdcf2`,
    'c-map-park': `#e1ecd8`,
    'btn-2-bg': `var(--c-surface)`,
    'btn-2-border': `var(--c-line-strong)`,
    'btn-2-ink': `#101828`,
    'fs-caption': `12px`,
    'fs-small': `14px`,
    'fs-body': `16px`,
    'fs-title': `18px`,
    'fs-headline': `22px`,
    'fs-display': `28px`,
    'lh-caption': `16px`,
    'lh-small': `20px`,
    'lh-body': `22px`,
    'lh-title': `24px`,
    'lh-headline': `28px`,
    'lh-display': `34px`,
    'fw-medium': `500`,
    'fw-strong': `600`,
    'fw-heavy': `700`,
    'ls-title': `-0.015em`,
    'h-button': `50px`,
    'h-chip': `34px`,
    'r-control': `var(--r-md)`,
    'r-card': `var(--r-md)`,
    'r-sheet': `var(--r-xl)`,
    'r-pin': `var(--r-xs)`,
    'r-float': `12px`,
    'shadow-float': `0 1px 2px rgba(16, 24, 40, 0.06), 0 4px 12px rgba(16, 24, 40, 0.1)`,
    'shadow-sheet': `0 -1px 0 rgba(16, 24, 40, 0.06), 0 -12px 32px rgba(16, 24, 40, 0.12)`,
    'card-border': `1px solid #e4e7ec`,
    'shadow-card': `0 1px 2px rgba(16, 24, 40, 0.05)`,
    'shadow-action': `0 1px 2px rgba(16, 24, 40, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.08)`,
    'sp-gutter': `20px`,
    'sp-card': `16px`,
    'sp-gap': `24px`,
    'sp-section': `24px`,
  },
  variants: {
    pin: `square`,
    list: `timeline`,
    progress: `cells`,
    nextCard: `metrics`,
    navDock: `card`,
    sections: `caption`,
    grouping: `cards`,
    streetView: `hero`,
    navBanner: `card`,
    home: `list`,
    placeCard: `page`,
    status: `badge`,
    sheetHead: `plain`,
    choice: `radio`,
    overview: `sheet`,
    icons: `fill`,
  },
})

export const activeDesign = computed<DesignSystem>(() =>
  protoSettings.design === `pro`
    ? designPro
    : protoSettings.design === `here`
      ? designCompass
      : protoSettings.design === `hivis`
        ? designHiVis
        : protoSettings.design === `meridian`
          ? designMeridian
          : protoSettings.design === `hivisent`
            ? designHiVisEnterprise
            : designR4mNext,
)

export const designVariants = computed(() => activeDesign.value.variants)

/** The active design's tokens as CSS custom properties (`{ '--c-bg': '#f4f7fb', … }`). */
export const designCssVars = computed<Record<string, string>>(() =>
  Object.fromEntries(Object.entries(activeDesign.value.tokens).map(([name, value]) => [`--${name}`, value])),
)

export const designClassList = computed(() => [
  `t-${protoSettings.design}`,
  ...Object.entries(activeDesign.value.variants).map(([part, variant]) => `v-${part}-${variant}`),
])

/** Provided as `true` by components that render their subtree in the dark theme. */
export const DARK_SCOPE_KEY: InjectionKey<boolean> = Symbol(`r4m-dark`)

export const provideDarkScope = () => provide(DARK_SCOPE_KEY, true)

export const useInDarkScope = () => inject(DARK_SCOPE_KEY, false)
