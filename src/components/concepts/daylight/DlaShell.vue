<script setup lang="ts">
import { computed } from 'vue'
import { useInDarkScope } from '@/modules/theme/design-systems'
import NextScope from '@/components/ui/NextScope.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import type { DlaShellMap, DlaShellWash, StopStatus } from '@/types/daylight'

const props = withDefaults(
  defineProps<{
    time?: string
    /** Map options; `false` hides the map. */
    map?: DlaShellMap | boolean
    wash?: DlaShellWash
  }>(),
  {
    time: `9:50`,
    map: () => ({}),
    wash: `soft`,
  },
)
const isNight = useInDarkScope()
const defaultStatuses = demoDestinations.map(
  (destination, index): StopStatus => (index < 3 ? `completed` : `pending`),
)
// `map: true` is passed through as-is (every option then falls back to its default)
const mapOptions = computed(() => (props.map === false ? null : (props.map as DlaShellMap)))
</script>

<template>
  <NextScope>
    <div class="dla" :class="{ 'dla--night': isNight }">
      <MapView
        v-if="mapOptions"
        class="dla__map"
        :statuses="mapOptions.statuses ?? defaultStatuses"
        :current="mapOptions.current ?? 3"
        :started="mapOptions.started ?? true"
        :focus="mapOptions.focus"
        :pad="mapOptions.pad ?? 40"
        :inset-top="mapOptions.insetTop ?? 110"
        :inset-bottom="mapOptions.insetBottom ?? 300"
        :bare="mapOptions.bare"
        :mode="mapOptions.mode ?? `overview`"
        :vehicle="mapOptions.vehicle"
        dots
      />
      <div class="dla__wash" :class="`dla__wash--${wash}`"></div>
      <StatusBar :time="time" />
      <slot />
    </div>
  </NextScope>
</template>
