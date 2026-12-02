<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    name?: string
    size?: number
    stroke?: number
  }>(),
  {
    size: 22,
    stroke: 1.8,
  },
)
const paths: Record<string, string> = {
  back: `M15 18l-6-6 6-6`,
  map: `M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3zM9 3v15M15 6v15`,
  image: `M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM9.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM21 15l-5-5L5 21`,
  note: `M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8`,
  signature: `M3 17c3-3 4.5-9 7.5-9 2.5 0-1.5 9 1.5 9 2 0 2.5-3.5 4.5-3.5 1.5 0 1.5 2.5 4.5 2.5M3 21h18`,
  'chevron-right': `M9 18l6-6-6-6`,
  check: `M20 6 9 17l-5-5`,
  'x-circle': `M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 9l-6 6M9 9l6 6`,
  plus: `M12 5v14M5 12h14`,
  flag: `M4 22V4M4 4h13l-2 4 2 4H4`,
  close: `M18 6 6 18M6 6l12 12`,
  nav: `M3 11 22 2l-9 19-2-8-8-2z`,
  'chevron-down': `M6 9l6 6 6-6`,
  search: `M21 21l-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z`,
  home: `M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z`,
  more: `M12 12h.01M19 12h.01M5 12h.01`,
  'more-v': `M12 5h.01M12 12h.01M12 19h.01`,
  gear: `M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1A2 2 0 1 1 6.9 4.2l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z`,
  volume: `M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7`,
  compass: `M12 2 L15 10 L12 8 L9 10 Z`,
}
const path = computed(() => paths[props.name])
const isFilled = computed(() => props.name === `compass`)
</script>

<template>
  <svg
    class="icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    :fill="isFilled ? `currentColor` : `none`"
    stroke="currentColor"
    :stroke-width="stroke"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path :d="path"></path>
  </svg>
</template>

<style scoped>
.icon {
  flex: none;
  display: block;
}
</style>
