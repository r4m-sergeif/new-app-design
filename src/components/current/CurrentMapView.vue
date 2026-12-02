<script lang="ts">
// The Google Maps JS SDK is loaded at runtime and has no bundled type definitions.
declare const google: any

async function createMap(element: HTMLElement, options: Record<string, unknown> = {}) {
  return new (await loadGoogleMaps()).Map(element, {
    ...options,
    mapId: googleMapsMapId || undefined,
  })
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { classicRouteStops } from '@/modules/data/classic-route'
import { googleMapsAvailable, googleMapsMapId, loadGoogleMaps } from '@/modules/maps/google-maps-loader'

type ClassicStop = (typeof classicRouteStops)[number]

interface LatLng {
  lat: number
  lng: number
}

const props = withDefaults(
  defineProps<{
    pins?: boolean
    route?: boolean
    zoom?: number
    follow?: boolean
  }>(),
  {
    pins: true,
    route: true,
    zoom: 13,
    follow: false,
  },
)
const mapEl = ref<HTMLElement>()
const hasMapError = ref(false)
let map: any = null
const markers: unknown[] = []
const depot = classicRouteStops.find((stop) => stop.isDepot)
const stops = classicRouteStops.filter((stop) => !stop.isDepot)
const routePath = computed<LatLng[]>(() =>
  [depot, ...stops].map((stop) => ({
    lat: stop.lat,
    lng: stop.lng,
  })),
)
const pinColor = (stop: ClassicStop) =>
  stop.status === `done`
    ? `var(--c-success)`
    : stop.status === `failed`
      ? `var(--c-danger)`
      : getComputedStyle(mapEl.value).getPropertyValue(`--c-pin`) || `#ff6400`
function createStopPin(stop: ClassicStop) {
  const pin = document.createElement(`div`)
  pin.style.cssText = `transform:translateY(-2px)`
  pin.innerHTML = `<svg width="30" height="38" viewBox="-15 -36 30 38"><path d="M-12-34 h24 a4 4 0 0 1 4 4 v18 a4 4 0 0 1-4 4 h-7 l-5 6 -5-6 h-7 a4 4 0 0 1-4-4 v-18 a4 4 0 0 1 4-4 Z" fill="${pinColor(stop)}" stroke="#fff" stroke-width="2"/><text x="0" y="-15" text-anchor="middle" font-family="Open Sans,Roboto,sans-serif" font-size="16" font-weight="700" fill="#fff">${stop.seq}</text></svg>`
  return pin
}
function createDepotPin() {
  const pin = document.createElement(`div`)
  const color = getComputedStyle(mapEl.value).getPropertyValue(`--c-pin`).trim() || `#ff6400`
  pin.style.cssText = `transform:translateY(-2px)`
  pin.innerHTML = `<svg width="30" height="38" viewBox="-15 -36 30 38"><path d="M-12-34 h24 a4 4 0 0 1 4 4 v18 a4 4 0 0 1-4 4 h-7 l-5 6 -5-6 h-7 a4 4 0 0 1-4-4 v-18 a4 4 0 0 1 4-4 Z" fill="${color}" stroke="#fff" stroke-width="2"/><path d="M-7-26 0-33 7-26 V-19 h-4.5 v-4.5 h-5 V-19 H-7 Z" fill="#fff"/></svg>`
  return pin
}
async function initMap() {
  if (mapEl.value && googleMapsAvailable.value)
    try {
      map = await createMap(mapEl.value, {
        center: {
          lat: depot.lat,
          lng: depot.lng,
        },
        zoom: props.zoom,
        disableDefaultUI: true,
        clickableIcons: false,
        gestureHandling: `none`,
        keyboardShortcuts: false,
        isFractionalZoomEnabled: true,
      })
      if (props.route) {
        const routeColor = getComputedStyle(mapEl.value).getPropertyValue(`--c-route`).trim() || `#3e83f4`
        new google.maps.Polyline({
          path: routePath.value,
          map,
          strokeColor: `#ffffff`,
          strokeWeight: 9,
          strokeOpacity: 1,
          zIndex: 1,
        })
        new google.maps.Polyline({
          path: routePath.value,
          map,
          strokeColor: routeColor,
          strokeWeight: 6,
          strokeOpacity: 1,
          zIndex: 2,
        })
      }
      const { AdvancedMarkerElement } = await google.maps.importLibrary(`marker`)
      if (props.pins) {
        markers.push(
          new AdvancedMarkerElement({
            map,
            position: {
              lat: depot.lat,
              lng: depot.lng,
            },
            content: createDepotPin(),
          }),
        )
        for (const stop of stops)
          markers.push(
            new AdvancedMarkerElement({
              map,
              position: {
                lat: stop.lat,
                lng: stop.lng,
              },
              content: createStopPin(stop),
            }),
          )
      }
      if (props.follow) {
        map.setCenter({
          lat: stops[0].lat,
          lng: stops[0].lng,
        })
        map.setZoom(16)
      } else {
        const bounds = new google.maps.LatLngBounds()
        for (const point of routePath.value) bounds.extend(point)
        map.fitBounds(bounds, props.pins ? 56 : 24)
      }
    } catch {
      hasMapError.value = true
    }
}
onMounted(initMap)
watch(googleMapsAvailable, (available) => available && !map && initMap())
onBeforeUnmount(() => {
  if (map) google.maps.event.clearInstanceListeners(map)
  markers.length = 0
})
const verticalLineXs = Array.from(
  {
    length: 16,
  },
  (_, index) => -60 + index * 30,
)
const horizontalLineYs = Array.from(
  {
    length: 40,
  },
  (_, index) => -100 + index * 22,
)
const routePoints = [depot, ...stops].map((stop) => `${stop.x},${stop.y}`).join(` `)
const showFallback = computed(() => !googleMapsAvailable.value || hasMapError.value)
</script>

<template>
  <div class="map">
    <div ref="mapEl" class="map__live" v-show="!showFallback"></div>
    <svg v-if="showFallback" class="map__svg" viewBox="40 180 300 420" preserveAspectRatio="xMidYMid slice">
      <rect x="0" y="0" width="420" height="844" fill="var(--c-map-land)"></rect>
      <g transform="rotate(12 200 380)" stroke="#ffffff" stroke-linecap="round">
        <line
          v-for="(x, index) in verticalLineXs"
          :key="`a${index}`"
          :x1="x"
          y1="100"
          :x2="x"
          y2="680"
          :stroke-width="index % 3 == 0 ? 5 : 3"
        ></line>
        <line
          v-for="(y, index) in horizontalLineYs"
          :key="`s${index}`"
          x1="-80"
          :y1="y"
          x2="480"
          :y2="y"
          :stroke-width="index % 5 == 0 ? 4 : 2"
        ></line>
      </g>
      <polygon
        points="330,180 360,180 400,620 370,620"
        fill="var(--c-map-water)"
        transform="rotate(12 360 400)"
      ></polygon>
      <template v-if="route">
        <polyline :points="routePoints" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"></polyline>
        <polyline :points="routePoints" fill="none" stroke="var(--c-route)" stroke-width="4" stroke-linejoin="round"></polyline>
      </template>
      <g v-if="pins" :transform="`translate(${depot.x} ${depot.y})`">
        <rect
          x="-11"
          y="-11"
          width="22"
          height="22"
          rx="3"
          fill="var(--c-text-1)"
          stroke="#fff"
          stroke-width="2"
        ></rect>
        <path d="M-6 0 0-5.5 6 0V6h-4v-4h-4v4h-4z" fill="#fff"></path>
      </g>
      <template v-if="pins">
        <g v-for="stop in stops" :key="stop.seq" :transform="`translate(${stop.x} ${stop.y})`">
          <path
            d="M0-26 C7-26 13-20 13-13 C13-4 0 8 0 8 C0 8-13-4-13-13 C-13-20-7-26 0-26 Z"
            fill="var(--c-pin)"
            stroke="#fff"
            stroke-width="1.5"
          ></path>
          <text x="0" y="-9" text-anchor="middle" class="map__num">{{ stop.seq }}</text>
        </g>
      </template>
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
.map__live,
.map__svg {
  width: 100%;
  height: 100%;
}
.map__num {
  font-family: var(--font);
  fill: #fff;
  font-size: 13px;
  font-weight: 700;
}
</style>
