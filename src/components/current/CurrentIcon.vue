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
    stroke: 2,
  },
)
const paths: Record<string, string> = {
  menu: `M3 6h18M3 12h18M3 18h18`,
  back: `M15 18l-6-6 6-6`,
  more: `M12 12h.01M19 12h.01M5 12h.01`,
  'more-v': `M12 5h.01M12 12h.01M12 19h.01`,
  info: `M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01`,
  search: `M21 21l-4.3-4.3M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z`,
  locate: `M12 2v3M12 19v3M2 12h3M19 12h3M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0z`,
  fullscreen: `M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M3 16v3a2 2 0 0 0 2 2h3`,
  route: `M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM6 16V10a4 4 0 0 1 4-4h6M18 8v6a4 4 0 0 1-4 4H8`,
  navigate: `M3 11 22 2l-9 19-2-8-8-2z`,
  flag: `M4 22V4M4 4h13l-2 4 2 4H4`,
  list: `M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01`,
  map: `M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3zM9 3v15M15 6v15`,
  home: `M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z`,
  check: `M20 6 9 17l-5-5`,
  close: `M18 6 6 18M6 6l12 12`,
  'chevron-right': `M9 18l6-6-6-6`,
  'chevron-down': `M6 9l6 6 6-6`,
  phone: `M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.3 2 .9 3 .7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z`,
  share: `M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v13`,
  note: `M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6`,
  scan: `M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M12 8v8M17 8v8`,
  edit: `M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z`,
  refresh: `M23 4v6h-6M1 20v-6h6M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15`,
  copy: `M20 9H11a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1`,
  export: `M12 15V3M7 8l5-5 5 5M20 21H4a2 2 0 0 1-2-2v-4`,
  plus: `M12 5v14M5 12h14`,
  mic: `M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4`,
  camera: `M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3zM15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0z`,
  volume: `M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7`,
  layers: `M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5`,
}
const path = computed(() => paths[props.name])
const strokeWidth = computed(() => (props.name === `more` ? props.stroke * 1.5 : props.stroke))
</script>

<template>
  <svg
    class="icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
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
