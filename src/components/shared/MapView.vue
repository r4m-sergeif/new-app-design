<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import RealMap from '@/components/shared/RealMap.vue'
import { protoSettings } from '@/modules/proto/board-screens'
import type { MapPoint } from '@/types/models'
import type { MapVehicle } from '@/types/ui'

const props = withDefaults(
  defineProps<{
    statuses?: readonly string[]
    current?: number
    started?: boolean
    mode?: string
    vehicle?: MapVehicle | null
    insetTop?: number
    insetBottom?: number
    pad?: number
    dots?: boolean
    bare?: boolean
    focus?: readonly MapPoint[]
  }>(),
  {
    current: -1,
    started: false,
    mode: `overview`,
    insetTop: 0,
    insetBottom: 0,
    pad: 28,
    dots: false,
    bare: false,
  },
)
const mapEl = ref<HTMLElement>()
const size = ref({
  w: 390,
  h: 844,
})
let resizeObserver: ResizeObserver | undefined
onMounted(() => {
  resizeObserver = new ResizeObserver(([entry]) => {
    size.value = {
      w: entry.contentRect.width,
      h: entry.contentRect.height,
    }
  })
  if (mapEl.value) resizeObserver.observe(mapEl.value)
})
onBeforeUnmount(() => resizeObserver?.disconnect())
const westRiverX = (y: number) => 220 - (130 * y) / 600
const eastRiverX = (y: number) => 390 - (110 * y) / 600
const westRiver = [
  [westRiverX(-300) - 55, -300],
  [westRiverX(-300), -300],
  [westRiverX(900), 900],
  [westRiverX(900) - 55, 900],
]
  .map((point) => point.join(`,`))
  .join(` `)
const eastRiver = [
  [eastRiverX(-300), -300],
  [eastRiverX(-300) + 34, -300],
  [eastRiverX(900) + 34, 900],
  [eastRiverX(900), 900],
]
  .map((point) => point.join(`,`))
  .join(` `)
const avenues = Array.from(
  {
    length: 30,
  },
  (_, index) => -200 + index * 30,
)
const streets = Array.from(
  {
    length: 90,
  },
  (_, index) => -300 + index * 13,
)
const routePoints = computed<MapPoint[]>(() => [demoDepot, ...demoDestinations, demoDepot])
const routeLine = computed(() => routePoints.value.map((point) => `${point.x},${point.y}`).join(` `))
const doneLine = computed(() => {
  if (!props.started) return ``
  const firstPending = props.statuses.findIndex((status) => status === `pending`)
  const doneCount = firstPending === -1 ? demoDestinations.length : firstPending
  return routePoints.value
    .slice(0, doneCount + 1)
    .map((point) => `${point.x},${point.y}`)
    .join(` `)
})
const bounds = computed(() => {
  let points: readonly MapPoint[] = props.focus?.length ? props.focus : [demoDepot, ...demoDestinations]
  if (props.mode === `nav` && props.vehicle && props.current >= 0) {
    const target = demoDestinations[props.current]
    const midX = (props.vehicle.x + target.x) / 2
    const midY = (props.vehicle.y + target.y) / 2
    points = [
      props.vehicle,
      target,
      {
        x: midX - 45,
        y: midY - 60,
      },
      {
        x: midX + 45,
        y: midY + 60,
      },
    ]
  }
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  return {
    x0: Math.min(...xs),
    x1: Math.max(...xs),
    y0: Math.min(...ys),
    y1: Math.max(...ys),
  }
})
const view = computed(() => {
  const { w: width, h: height } = size.value
  const box = bounds.value
  const pad = props.pad
  const availableHeight = Math.max(80, height - props.insetTop - props.insetBottom - pad * 2)
  const availableWidth = Math.max(80, width - pad * 2)
  const scale = Math.min(availableWidth / (box.x1 - box.x0 || 1), availableHeight / (box.y1 - box.y0 || 1))
  const viewWidth = width / scale
  const viewHeight = height / scale
  const centerX = (box.x0 + box.x1) / 2
  const centerY = (box.y0 + box.y1) / 2
  const anchorY = props.insetTop + (height - props.insetTop - props.insetBottom) / 2
  return {
    x: centerX - viewWidth / 2,
    y: centerY - anchorY / scale,
    w: viewWidth,
    h: viewHeight,
    k: 1 / scale,
  }
})
const pins = computed(() =>
  demoDestinations
    .map((destination, index) => ({
      d: destination,
      i: index,
      status: props.statuses[index],
      active: props.started && index === props.current,
    }))
    .sort((a, b) => Number(a.active) - Number(b.active)),
)
</script>

<template>
  <RealMap v-if="protoSettings.design === `next`" v-bind="props" />
  <div v-else ref="mapEl" class="map">
    <svg class="map__svg" :viewBox="`${view.x} ${view.y} ${view.w} ${view.h}`" preserveAspectRatio="xMidYMid meet">
      <rect :x="view.x - 10" :y="view.y - 10" :width="view.w + 20" :height="view.h + 20" fill="var(--c-map-land)"></rect>
      <g transform="rotate(13 220 300)" stroke="var(--c-map-road)" stroke-linecap="round">
        <line
          v-for="(x, index) in avenues"
          :key="`a${index}`"
          :x1="x"
          y1="-400"
          :x2="x"
          y2="1000"
          :stroke-width="index % 3 == 0 ? 4 : 2.5"
          vector-effect="non-scaling-stroke"
        ></line>
        <line
          v-for="(y, index) in streets"
          :key="`s${index}`"
          x1="-300"
          :y1="y"
          x2="700"
          :y2="y"
          :stroke-width="index % 6 == 0 ? 3.5 : 1.5"
          vector-effect="non-scaling-stroke"
        ></line>
      </g>
      <polygon :points="westRiver" fill="var(--c-map-water)"></polygon>
      <polygon :points="eastRiver" fill="var(--c-map-water)"></polygon>
      <rect
        x="279"
        y="128"
        width="26"
        height="112"
        rx="2"
        fill="var(--c-map-park)"
        transform="rotate(13 292 184)"
      ></rect>
      <template v-if="!bare">
        <polyline
          :points="routeLine"
          fill="none"
          stroke="var(--c-surface)"
          stroke-width="8"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        ></polyline>
        <polyline
          :points="routeLine"
          fill="none"
          stroke="var(--c-route)"
          stroke-width="4.5"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        ></polyline>
        <polyline
          v-if="doneLine"
          :points="doneLine"
          fill="none"
          stroke="var(--c-route-done)"
          stroke-width="4.5"
          stroke-linejoin="round"
          vector-effect="non-scaling-stroke"
        ></polyline>
        <g :transform="`translate(${demoDepot.x} ${demoDepot.y}) scale(${view.k * (dots ? 0.7 : 1)})`">
          <template v-if="designVariants.pin === `callout`">
            <path
              d="M-12-30h24a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H5l-5 6-5-6h-7a6 6 0 0 1-6-6v-16a6 6 0 0 1 6-6z"
              fill="var(--c-surface)"
              stroke="var(--c-primary)"
              stroke-width="2"
            ></path>
            <path d="M-7-14.5 0-21l7 6.5V-8h-4.5v-4h-5v4H-7z" fill="var(--c-primary)"></path>
          </template>
          <template v-else>
            <rect
              x="-12"
              y="-12"
              width="24"
              height="24"
              rx="4"
              fill="var(--c-text-1)"
              stroke="var(--c-surface)"
              stroke-width="2"
            ></rect>
            <path d="M-6.5-0.5 0-6l6.5 5.5V6.5h-4v-4h-5v4h-4z" fill="#fff"></path>
          </template>
        </g>
        <g v-for="pin in pins" :key="pin.d.id" :transform="`translate(${pin.d.x} ${pin.d.y}) scale(${view.k})`">
          <circle
            v-if="dots"
            r="4.5"
            :fill="pin.status === `pending` ? `var(--c-pin)` : pin.status === `completed` ? `var(--c-success)` : `var(--c-danger)`"
            stroke="var(--c-surface)"
            stroke-width="1.5"
          ></circle>
          <template v-else-if="designVariants.pin === `plate`">
            <rect
              :x="pin.active ? -17 : -12"
              :y="pin.active ? -17 : -12"
              :width="pin.active ? 34 : 24"
              :height="pin.active ? 34 : 24"
              rx="3"
              :fill="pin.active ? `var(--c-pin)` : pin.status === `pending` ? `var(--c-surface)` : pin.status === `completed` ? `var(--c-text-1)` : `var(--c-danger)`"
              stroke="var(--c-text-1)"
              :stroke-width="pin.active ? 3 : 2"
            ></rect>
            <circle v-if="pin.status === `pending`" :r="pin.active ? 5 : 3.5" fill="var(--c-text-1)"></circle>
            <path
              v-else-if="pin.status === `completed`"
              d="M-4.5 0l3 3 6-6"
              stroke="#fff"
              stroke-width="2.4"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
            ></path>
            <path v-else d="M-4-4l8 8M4-4l-8 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"></path>
          </template>
          <template v-else-if="designVariants.pin === `tag`">
            <template v-if="pin.active">
              <circle r="30" fill="var(--c-primary)" opacity="0.16"></circle><path d="M-6 15 0 23 6 15z" fill="var(--c-primary)" stroke="#fff" stroke-width="2" stroke-linejoin="round"></path><rect x="-18" y="-18" width="36" height="34" rx="8" fill="var(--c-primary)" stroke="#fff" stroke-width="3"></rect><path d="M-5.5 15.5 0 21 5.5 15.5z" fill="var(--c-primary)"></path><circle cy="-1" r="5" fill="#fff"></circle>
            </template>
            <template v-else>
              <rect
                x="-13"
                y="-13"
                width="26"
                height="26"
                rx="6"
                :fill="pin.status === `pending` ? `var(--c-pin)` : pin.status === `completed` ? `var(--c-success)` : `var(--c-danger)`"
                stroke="#fff"
                stroke-width="2"
              ></rect>
              <circle v-if="pin.status === `pending`" r="3.5" fill="#fff"></circle>
              <path
                v-else-if="pin.status === `completed`"
                d="M-4.5 0l3 3 6-6"
                stroke="#fff"
                stroke-width="2.4"
                fill="none"
                stroke-linecap="round"
                stroke-linejoin="round"
              ></path>
              <path v-else d="M-4-4l8 8M4-4l-8 8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"></path>
            </template>
          </template>
          <template v-else-if="designVariants.pin === `callout`">
            <path
              :transform="pin.active ? `scale(1.18)` : undefined"
              d="M-12-32h24a7 7 0 0 1 7 7v16a7 7 0 0 1-7 7H5l-5 6-5-6h-7a7 7 0 0 1-7-7v-16a7 7 0 0 1 7-7z"
              :fill="pin.active ? `var(--c-pin)` : pin.status === `pending` ? `var(--c-surface)` : pin.status === `completed` ? `var(--c-success)` : `var(--c-danger)`"
              :stroke="pin.status === `pending` && !pin.active ? `var(--c-pin)` : `var(--c-surface)`"
              stroke-width="2"
            ></path>
            <circle
              v-if="pin.status === `pending`"
              :cy="pin.active ? -20 : -17"
              :r="pin.active ? 5 : 4"
              :fill="pin.active ? `#fff` : `var(--c-pin)`"
            ></circle>
            <path
              v-else-if="pin.status === `completed`"
              d="M-5-17l3.5 3.5L5.5-21"
              stroke="#fff"
              stroke-width="2.4"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
            ></path>
            <path
              v-else
              d="M-4.5-21.5l9 9M4.5-21.5l-9 9"
              stroke="#fff"
              stroke-width="2.4"
              stroke-linecap="round"
            ></path>
          </template>
          <template v-else>
            <circle v-if="pin.active" r="20" fill="var(--c-pin)" opacity="0.16"></circle>
            <rect
              :x="pin.active ? -14 : -11"
              :y="pin.active ? -14 : -11"
              :width="pin.active ? 28 : 22"
              :height="pin.active ? 28 : 22"
              rx="4"
              :fill="pin.status === `pending` ? `var(--c-pin)` : pin.status === `completed` ? `var(--c-success)` : `var(--c-danger)`"
              stroke="var(--c-surface)"
              stroke-width="2"
            ></rect>
            <circle v-if="pin.status === `pending`" :r="pin.active ? 4.5 : 3.5" fill="#fff"></circle>
            <path
              v-else-if="pin.status === `completed`"
              d="M-4.5 0l3 3 6-6"
              stroke="#fff"
              stroke-width="2.2"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
            ></path>
            <path v-else d="M-4-4l8 8M4-4l-8 8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"></path>
          </template>
        </g>
      </template>
      <g v-if="vehicle" :transform="`translate(${vehicle.x} ${vehicle.y}) scale(${view.k})`">
        <template v-if="mode === `nav`">
          <ellipse rx="26" ry="20" fill="var(--c-surface)" class="map__shadow"></ellipse>
          <path :transform="`rotate(${vehicle.angle})`" d="M0-13 10 10 0 5-10 10z" fill="var(--c-primary)"></path>
        </template>
        <template v-else>
          <circle r="16" fill="var(--c-primary)" opacity="0.18"></circle>
          <circle r="7" fill="var(--c-primary)" stroke="#fff" stroke-width="3"></circle>
        </template>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.map {
  background: var(--c-map-land);
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.map__svg {
  width: 100%;
  height: 100%;
  display: block;
}
.map__num {
  font-family: var(--font);
  font-variant-numeric: tabular-nums;
  font-size: 12px;
  font-weight: 700;
}
.map__num--circuit {
  font-size: 13px;
}
.map__num--active {
  font-size: 14px;
}
.map__num--plate {
  font-size: 13px;
  font-weight: 800;
  font-stretch: 75%;
}
.map__num--plate.map__num--active {
  font-size: 18px;
}
.map__shadow {
  filter: drop-shadow(0 2px 6px #00000038);
}
.map__num--tag {
  font-size: 13px;
}
.map__num--tag.map__num--active {
  font-size: 17px;
}
</style>
