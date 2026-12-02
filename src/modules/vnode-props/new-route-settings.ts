import type { ButtonHTMLAttributes, HTMLAttributes } from 'vue'

export const newRouteSettingsRootProps: HTMLAttributes = {
  class: `settings`,
}

export const newRouteSettingsBodyProps: HTMLAttributes = {
  class: `settings__body`,
}

export const newRouteSettingsPillsProps: HTMLAttributes = {
  class: `pills`,
}

export const newRouteSettingsPillProps: ButtonHTMLAttributes = {
  class: `pill`,
  type: `button`,
}

export const routeEndChipsProps: HTMLAttributes = {
  class: `chips`,
  role: `radiogroup`,
  'aria-label': `Route End`,
}

/** Names of the props that change between renders of a route end chip. */
export const routeEndChipDynamicProps: string[] = [`aria-checked`, `onClick`]
