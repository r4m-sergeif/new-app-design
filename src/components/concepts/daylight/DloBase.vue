<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { useInDarkScope } from '@/modules/theme/design-systems'
import NextScope from '@/components/ui/NextScope.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import type { DloBaseMap, DloBaseWash, MapMode, MapPoint, MapVehicle, StopStatus } from '@/types/daylight'

const props = withDefaults(
  defineProps<{
    time?: string
    map?: DloBaseMap
    mode?: MapMode
    vehicle?: MapVehicle
    focus?: MapPoint[]
    pad?: number
    insetTop?: number
    insetBottom?: number
    wash?: DloBaseWash
    scrim?: boolean
  }>(),
  {
    time: `9:50`,
    map: `started`,
    mode: `overview`,
    pad: 40,
    insetTop: 110,
    insetBottom: 220,
    wash: `soft`,
    scrim: false,
  },
)
const isNight = useInDarkScope()
const started = computed(() => props.map === `started` || props.map === `ended`)
const statuses = computed(() =>
  demoDestinations.map(
    (destination, index): StopStatus => (started.value && index < currentStopIndex ? `completed` : `pending`),
  ),
)
</script>

<template>
  <NextScope>
    <div class="dlo" :class="{ 'dlo--night': isNight, 'dlo--cam': map === `none` }">
      <MapView
        v-if="!(map === `none`)"
        class="dlo__map"
        :statuses="statuses"
        :current="map === `started` ? currentStopIndex : -1"
        :started="started"
        :mode="mode"
        :vehicle="vehicle"
        :focus="focus"
        :pad="pad"
        :inset-top="insetTop"
        :inset-bottom="insetBottom"
        :bare="map === `bare`"
        dots
      />
      <div
        v-if="map !== `none` && wash !== `none`"
        class="dlo__wash"
        :class="{ 'dlo__wash--strong': wash === `strong` }"
      ></div>
      <slot name="under" />
      <div v-if="scrim" class="dlo__scrim"></div>
      <StatusBar :time="time" :dark="map === `none`" />
      <slot />
    </div>
  </NextScope>
</template>
