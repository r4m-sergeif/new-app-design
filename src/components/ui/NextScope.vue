<script lang="ts">
const fade = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`

const lighten = (color: string) => `color-mix(in srgb, ${color} 62%, #ffffff)`

const isVeryDark = (color: string) => {
  const hexMatch = color.trim().match(/^#([0-9a-f]{6})$/i)
  if (!hexMatch) return false
  const rgb = parseInt(hexMatch[1], 16)
  return (0.2126 * ((rgb >> 16) & 255) + 0.7152 * ((rgb >> 8) & 255) + 0.0722 * (rgb & 255)) / 255 < 0.2
}

const darkCssVars = computed<Record<string, string>>(() => {
  const vars = designCssVars.value as Record<string, string>
  const primary = lighten(vars[`--c-primary`])
  return {
    ...vars,
    '--c-bg': `#0e1014`,
    '--c-surface': `#171a20`,
    '--c-surface-2': `#21252d`,
    '--c-line': `rgb(255 255 255 / 8%)`,
    '--c-line-strong': `rgb(255 255 255 / 16%)`,
    '--c-text-1': `#f3f5f8`,
    '--c-text-2': `#a9b0bd`,
    '--c-text-3': `#7d8595`,
    '--c-primary': primary,
    ...(isVeryDark(vars[`--c-action`])
      ? {
          '--c-action': lighten(vars[`--c-action`]),
          '--c-action-press': vars[`--c-action`],
        }
      : {}),
    '--c-primary-soft': fade(primary, 18),
    '--c-success-soft': fade(vars[`--c-success`], 20),
    '--c-danger': `color-mix(in srgb, ${vars[`--c-danger`]} 70%, #ffffff)`,
    '--c-danger-soft': fade(vars[`--c-danger`], 20),
    '--c-warning-soft': fade(vars[`--c-warning`], 20),
    '--c-nav-bg': `#05070a`,
    '--c-nav-ink': `#f3f5f8`,
    '--c-nav-ink-2': `#a9b0bd`,
    '--c-map-land': `#1a1e25`,
    '--c-map-road': `#2b313b`,
    '--c-map-water': `#10283d`,
    '--c-map-park': `#1b2a21`,
    '--btn-2-bg': `#21252d`,
    '--btn-2-border': `#3a404b`,
    '--btn-2-ink': `#f3f5f8`,
    '--card-border': `1px solid rgb(255 255 255 / 6%)`,
    '--shadow-card': `none`,
    '--shadow-sheet': `0 -12px 40px rgb(0 0 0 / 50%)`,
  }
})
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { designClassList, designCssVars, useInDarkScope } from '@/modules/theme/design-systems'

const inDarkScope = useInDarkScope()
const scopeStyle = computed(() => (inDarkScope ? darkCssVars.value : (designCssVars.value as Record<string, string>)))
</script>

<template>
  <div class="r4m-next" :class="[designClassList, { 'is-dark': inDarkScope }]" :style="scopeStyle">
    <slot />
  </div>
</template>

<style scoped>
.r4m-next {
  background: var(--c-bg);
  font-family: var(--font);
  color: var(--c-text-1);
  -webkit-font-smoothing: antialiased;
  position: absolute;
  inset: 0;
  overflow: hidden;
}
</style>

<style>
:where(.r4m-next button) {
  font: inherit;
  color: inherit;
}
:where(.r4m-next *) {
  box-sizing: border-box;
}
</style>
