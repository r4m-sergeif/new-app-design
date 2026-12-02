<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import DlaShell from '@/components/concepts/daylight/DlaShell.vue'
import type { DlaShellMap, DlaShellWash } from '@/types/daylight'

interface MapTypeOption {
  k: string
  hint: string
  /** Preview image modifier class suffix. */
  c: string
}

/** A marker cluster bubble drawn on the map. */
interface ClusterBubble {
  x: number
  y: number
  n: number
}

const props = withDefaults(
  defineProps<{
    screen?: 'main' | 'language' | 'maptype' | 'cluster' | 'defaults' | 'defaults-off' | 'nav'
    theme?: 'system' | 'light' | 'dark'
  }>(),
  {
    theme: `system`,
  },
)
const mapOptions = computed<DlaShellMap>(() => {
  const screen = props.screen
  return screen === `nav`
    ? {
        mode: `nav`,
        vehicle: {
          x: 262,
          y: 470,
          angle: 30,
        },
        insetTop: 110,
        insetBottom: 480,
        pad: 60,
      }
    : screen === `maptype`
      ? {
          insetTop: 110,
          insetBottom: 420,
        }
      : screen === `cluster`
        ? {
            bare: true,
            insetTop: 110,
            insetBottom: 380,
          }
        : screen === `defaults` || screen === `defaults-off`
          ? {
              insetTop: 110,
              insetBottom: 520,
              pad: 30,
            }
          : {}
})
const wash = computed<DlaShellWash>(() =>
  props.screen === `main` ? `strong` : props.screen === `language` ? `heavy` : `soft`,
)
const languages = [`English`, `Spanish`, `Portuguese`, `French`, `Italian`, `German`, `Dutch`, `Russian`]
const mapTypes: MapTypeOption[] = [
  {
    k: `Normal`,
    hint: `Streets and labels`,
    c: `normal`,
  },
  {
    k: `Satellite`,
    hint: `Aerial imagery`,
    c: `sat`,
  },
  {
    k: `Hybrid`,
    hint: `Imagery with names`,
    c: `hybrid`,
  },
  {
    k: `Terrain`,
    hint: `Elevation and parks`,
    c: `terrain`,
  },
]
const clusters: ClusterBubble[] = [
  {
    x: 120,
    y: 330,
    n: 24,
  },
  {
    x: 230,
    y: 250,
    n: 38,
  },
  {
    x: 180,
    y: 420,
    n: 15,
  },
]
const optimizationOff = computed(() => props.screen === `defaults-off`)
const routeEndOptions = [`End Anywhere`, `Round Trip`, `Lock Last Destination`]
</script>

<template>
  <DlaShell :time="screen === `nav` ? `9:52` : `9:50`" :map="mapOptions" :wash="wash">
    <section v-if="screen === `main`" class="dla-card dla-card--high set dla-gl">
      <div class="set__head">
        <button class="dla-round dla-round--sm" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <h1 class="dla-h2 set__title">Settings</h1>
        <button class="dla-round dla-round--sm" type="button" aria-label="Help">
          <Icon name="help" :size="20" />
        </button>
      </div>
      <div class="dla-group">
        <button class="dla-item" type="button">
          <Icon name="star" :size="20" />
          <span class="dla-item__text">
            <b>Subscription</b>
          </span>
          <span class="dla-item__val">Mobile Free</span>
          <Icon name="chevron-right" :size="16" class="dla-item__chev" />
        </button>
      </div>
      <p class="dla-cap dla-cap--sec">Appearance</p>
      <div class="dla-group">
        <div class="dla-item">
          <span class="dla-item__text">
            <b>Theme</b>
          </span>
          <span class="dla-seg seg3">
            <span :class="{ on: theme === `system` }">System</span>
            <span>Light</span>
            <span :class="{ on: theme === `dark` }">Dark</span>
          </span>
        </div>
        <div class="dla-item">
          <span class="dla-item__text">
            <b>Units</b>
          </span>
          <span class="dla-seg seg2">
            <span class="on">Imperial</span>
            <span>Metric</span>
          </span>
        </div>
        <button class="dla-item" type="button">
          <span class="dla-item__text">
            <b>Language</b>
          </span>
          <span class="dla-item__val">English</span>
          <Icon name="chevron-right" :size="16" class="dla-item__chev" />
        </button>
      </div>
      <p class="dla-cap dla-cap--sec">Map</p>
      <div class="dla-group">
        <button class="dla-item" type="button">
          <span class="dla-item__text">
            <b>Map Type</b>
          </span>
          <span class="dla-item__val">Normal</span>
          <Icon name="chevron-right" :size="16" class="dla-item__chev" />
        </button>
        <div class="dla-item">
          <span class="dla-item__text">
            <b>Immersive Route View</b>
            <small>Aerial route map presentation</small>
          </span>
          <span class="dla-switch on"></span>
        </div>
        <div class="dla-item">
          <span class="dla-item__text">
            <b>Simplified Markers</b>
            <small>Circles on routes over 100 destinations</small>
          </span>
          <span class="dla-switch on"></span>
        </div>
        <div class="dla-item">
          <span class="dla-item__text">
            <b>Marker Clustering</b>
            <small>Group nearby pins</small>
          </span>
          <span class="dla-switch on"></span>
        </div>
        <button class="dla-item" type="button">
          <span class="dla-item__text">
            <b>Clustering Threshold</b>
          </span>
          <span class="dla-item__val">100 destinations</span>
          <Icon name="chevron-right" :size="16" class="dla-item__chev" />
        </button>
      </div>
      <div class="dla-group gap">
        <button class="dla-item" type="button">
          <Icon name="route" :size="20" />
          <span class="dla-item__text">
            <b>Route Defaults</b>
          </span>
          <span class="dla-item__val">5 min destinations</span>
          <Icon name="chevron-right" :size="16" class="dla-item__chev" />
        </button>
        <button class="dla-item" type="button">
          <Icon name="navigate" :size="20" />
          <span class="dla-item__text">
            <b>Navigation</b>
          </span>
          <span class="dla-item__val">Route4Me</span>
          <Icon name="chevron-right" :size="16" class="dla-item__chev" />
        </button>
      </div>
    </section>
    <section v-if="screen === `language`" class="dla-card dla-card--bottom dla-gl">
      <div class="sh-head">
        <span class="sh-head__text">
          <span class="dla-cap">App language</span>
          <b class="dla-h2">Language</b>
        </span>
        <button class="dla-round dla-gl" type="button" aria-label="Close">
          <Icon name="close" :size="20" />
        </button>
      </div>
      <div class="langs">
        <button
          v-for="(language, index) in languages"
          :key="language"
          class="dla-item"
          :class="{ 'dla-item--on': index === 0 }"
          type="button"
        >
          <span class="dla-item__text">
            <b>{{ language }}</b>
          </span>
          <span v-if="index === 0" class="dla-check">
            <Icon name="check" :size="14" :stroke="3" />
          </span>
        </button>
      </div>
    </section>
    <template v-if="screen === `maptype`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Map Type</b>
          <small>Preview on your route</small>
        </span>
      </header>
      <section class="dla-card dla-card--bottom dla-gl">
        <div class="types">
          <button v-for="(mapType, index) in mapTypes" :key="mapType.k" class="type" :class="{ 'type--on': index === 0 }" type="button">
            <i :class="`type__img type__img--${mapType.c}`"></i>
            <span class="type__text">
              <b>{{ mapType.k }}</b>
              <small>{{ mapType.hint }}</small>
            </span>
            <span v-if="index === 0" class="dla-check type__check">
              <Icon name="check" :size="14" :stroke="3" />
            </span>
          </button>
        </div>
        <AppButton class="done" block>Done</AppButton>
      </section>
    </template>
    <template v-if="screen === `cluster`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Clustering Threshold</b>
          <small>Marker clustering on</small>
        </span>
      </header>
      <span v-for="cluster in clusters" :key="cluster.x" class="clu" :style="{ left: `${cluster.x}px`, top: `${cluster.y}px` }">{{ cluster.n }}</span>
      <section class="dla-card dla-card--bottom dla-gl">
        <p class="dla-cap">Destinations on a route before pins group</p>
        <div class="step">
          <button class="dla-round dla-gl" type="button" aria-label="Fewer">
            <Icon name="minus" :size="22" />
          </button>
          <span class="step__val">
            <b>100</b>
            <small>destinations</small>
          </span>
          <button class="dla-round dla-gl" type="button" aria-label="More">
            <Icon name="plus" :size="22" />
          </button>
        </div>
        <div class="presets">
          <span v-for="preset in [50, 100, 200, 300]" :key="preset" class="preset" :class="{ 'preset--on': preset === 100 }">{{ preset }}</span>
        </div>
        <AppButton class="done" block icon="check">Confirm</AppButton>
      </section>
    </template>
    <template v-if="screen === `defaults` || screen === `defaults-off`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Route Defaults</b>
          <small>Applied to new routes</small>
        </span>
      </header>
      <section class="dla-card dla-card--bottom dla-gl">
        <p class="dla-cap">Service time · at each new destination</p>
        <div class="hms">
          <span
            v-for="[value, unit] in [[`0`, `h`], [`05`, `m`], [`00`, `s`]]"
            :key="unit"
            class="hms__col"
            :class="{ 'hms__col--on': unit === `m` }"
          >
            <Icon name="chevron-down" :size="16" class="hms__up" />
            <b>{{ value }}<small>{{ unit }}</small></b>
            <Icon name="chevron-down" :size="16" />
          </span>
        </div>
        <div class="dla-group gap">
          <div class="dla-item">
            <span class="dla-item__text">
              <b>Optimization</b>
              <small>{{ optimizationOff ? `Destinations keep the order you add them` : `Sequence destinations for the route end` }}</small>
            </span>
            <span class="dla-switch" :class="{ on: !optimizationOff }"></span>
          </div>
          <div class="dla-item">
            <span class="dla-item__text">
              <b>Route End</b>
              <small>{{ optimizationOff ? `Optimization off · ends at the last destination` : `Where the route finishes` }}</small>
            </span>
          </div>
          <div v-for="(option, index) in routeEndOptions" :key="option" class="dla-item end" :class="{ 'end--off': optimizationOff }">
            <span class="dla-item__text">
              <span class="end__label">{{ option }}</span>
            </span>
            <span v-if="index === 0" class="dla-check">
              <Icon name="check" :size="14" :stroke="3" />
            </span>
          </div>
          <div v-if="!optimizationOff" class="dla-item">
            <span class="dla-item__text">
              <b>Split into Multiple Routes</b>
              <small class="locked__note"><Icon name="lock" :size="12" /> Locked on Mobile Free</small>
            </span>
            <span class="dla-switch locked"></span>
          </div>
        </div>
      </section>
    </template>
    <template v-if="screen === `nav`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Navigation</b>
          <small>Preview while driving</small>
        </span>
      </header>
      <span class="limit">
        <b>25</b>
      </span>
      <section class="dla-card dla-card--bottom dla-gl">
        <p class="dla-cap">Navigation app</p>
        <div class="apps">
          <span class="app app--on">
            <Icon name="navigate" :size="20" />
            <span>
              <b>Route4Me</b>
              <small>In-app guidance</small>
            </span>
            <span class="dla-check">
              <Icon name="check" :size="14" :stroke="3" />
            </span>
          </span>
          <span class="app">
            <Icon name="map" :size="20" />
            <span>
              <b>Maps</b>
              <small>Opens Maps app</small>
            </span>
          </span>
        </div>
        <p class="dla-cap dla-cap--sec">Mode</p>
        <div class="dla-seg">
          <span class="on">Continuous Route</span>
          <span>Single Destination</span>
        </div>
        <div class="dla-group gap">
          <div class="dla-item">
            <span class="dla-item__text">
              <b>Live Traffic</b>
              <small>Real-time conditions on the map</small>
            </span>
            <span class="dla-switch on"></span>
          </div>
        </div>
        <p class="dla-cap dla-cap--sec">Color scheme</p>
        <div class="dla-seg">
          <span class="on">Auto</span>
          <span>Light</span>
          <span>Dark</span>
        </div>
        <p class="dla-cap dla-cap--sec">Show speed limit</p>
        <div class="dla-seg">
          <span class="on">When Speeding</span>
          <span>Always</span>
          <span>Never</span>
        </div>
      </section>
    </template>
  </DlaShell>
</template>

<style scoped>
.locked {
  opacity: 0.45;
}
.locked__note {
  align-items: center;
  gap: 4px;
  display: flex;
}
.set {
  padding: 12px 12px 16px;
  bottom: 16px;
  overflow: hidden;
}
.set__head {
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  display: flex;
}
.set__title {
  flex: 1;
  margin: 0;
}
.set .dla-item {
  min-height: 48px;
  padding: 4px 12px;
}
.set .dla-cap--sec {
  margin: 12px 4px 6px;
}
.seg3 {
  flex: none;
  width: 196px;
}
.seg2 {
  flex: none;
  width: 176px;
}
.gap {
  margin-top: 12px;
}
.sh-head {
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 10px;
  display: flex;
}
.sh-head__text {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.langs .dla-item {
  border-radius: 14px;
  min-height: 50px;
}
.langs .dla-item + .dla-item {
  border-top: none;
}
.types {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  display: grid;
}
.type {
  text-align: left;
  color: var(--c-text-1);
  cursor: pointer;
  background: #fff9;
  border: none;
  border-radius: 18px;
  flex-direction: column;
  gap: 8px;
  padding: 6px 6px 10px;
  font-family: inherit;
  display: flex;
  position: relative;
}
.dla--night .type {
  background: #ffffff12;
}
.type--on {
  box-shadow: inset 0 0 0 2px var(--c-primary);
}
.type__img {
  border-radius: 13px;
  height: 84px;
  display: block;
}
.type__img--normal {
  background:
    linear-gradient(115deg, transparent 46%, var(--c-route) 47%, var(--c-route) 51%, transparent 52%),
    repeating-linear-gradient(0deg, #e6ebf1 0 1px, transparent 1px 12px),
    repeating-linear-gradient(90deg, #e6ebf1 0 1px, transparent 1px 12px), #f6f8fb;
}
.type__img--sat {
  background:
    linear-gradient(115deg, #0000 46%, #fff 47% 51%, #0000 52%), radial-gradient(circle at 30% 30%, #5f7a55, #0000 40%),
    radial-gradient(circle at 70% 70%, #6e6a5b, #0000 45%), #4b5a4a;
}
.type__img--hybrid {
  background:
    linear-gradient(115deg, transparent 46%, var(--c-route) 47%, var(--c-route) 51%, transparent 52%),
    repeating-linear-gradient(0deg, #ffffff59 0 1px, transparent 1px 12px),
    radial-gradient(circle at 30% 30%, #5f7a55, transparent 40%),
    radial-gradient(circle at 70% 70%, #6e6a5b, transparent 45%), #4b5a4a;
}
.type__img--terrain {
  background:
    linear-gradient(115deg, transparent 46%, var(--c-route) 47%, var(--c-route) 51%, transparent 52%),
    radial-gradient(circle at 25% 35%, #cfe3c4 0 18%, transparent 19%),
    radial-gradient(circle at 70% 65%, #d9e8cd 0 24%, #c9ddb9 25% 30%, transparent 31%), #eef1e6;
}
.type__text {
  flex-direction: column;
  padding: 0 6px;
  display: flex;
}
.type__text b {
  font-size: var(--fs-body);
  line-height: 22px;
}
.type__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.type__check {
  position: absolute;
  top: 12px;
  right: 12px;
}
.done {
  margin-top: 16px;
}
.clu {
  z-index: 2;
  background: var(--c-pin);
  width: 48px;
  height: 48px;
  font-size: var(--fs-small);
  font-weight: var(--fw-heavy);
  color: #fff;
  box-shadow: 0 0 0 8px color-mix(in srgb, var(--c-pin) 20%, transparent);
  border: 4px solid #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: absolute;
  transform: translate(-50%, -50%);
}
.step {
  justify-content: space-between;
  align-items: center;
  margin: 16px 8px;
  display: flex;
}
.step__val {
  flex-direction: column;
  align-items: center;
  display: flex;
}
.step__val b {
  font-size: 48px;
  line-height: 52px;
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
}
.step__val small {
  font-size: var(--fs-small);
  color: var(--c-text-2);
}
.presets {
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  display: grid;
}
.preset {
  height: 44px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  background: #ffffffa6;
  border-radius: 14px;
  justify-content: center;
  align-items: center;
  display: flex;
}
.dla--night .preset {
  background: #ffffff14;
}
.preset--on {
  background: var(--c-primary);
  color: #fff;
}
.hms {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 8px;
  display: grid;
}
.hms__col {
  color: var(--c-text-3);
  background: #fff9;
  border-radius: 16px;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 0;
  display: flex;
}
.dla--night .hms__col {
  background: #ffffff12;
}
.hms__col--on {
  box-shadow: inset 0 0 0 2px var(--c-primary);
}
.hms__up {
  transform: rotate(180deg);
}
.hms__col b {
  font-size: var(--fs-headline);
  line-height: 30px;
  font-weight: var(--fw-heavy);
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
}
.hms__col b small {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin-left: 2px;
  font-weight: 600;
}
.end {
  min-height: 48px;
  padding-left: 30px;
}
.end__label {
  font-size: var(--fs-body);
}
.end--off {
  opacity: 0.45;
}
.limit {
  z-index: 4;
  border: 5px solid var(--c-danger);
  background: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 52px;
  height: 52px;
  display: inline-flex;
  position: absolute;
  top: 124px;
  right: 16px;
  box-shadow: 0 6px 16px #0000002e;
}
.limit b {
  font-size: var(--fs-title);
  font-weight: var(--fw-heavy);
  color: #1e2b48;
}
.apps {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 8px;
  display: grid;
}
.app {
  background: #fff9;
  border-radius: 16px;
  align-items: center;
  gap: 8px;
  min-height: 56px;
  padding: 8px 10px;
  display: flex;
}
.dla--night .app {
  background: #ffffff12;
}
.app > svg {
  color: var(--c-primary);
  flex: none;
}
.app > span:not(.dla-check) {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.app b {
  font-size: var(--fs-small);
  line-height: 20px;
}
.app small {
  color: var(--c-text-2);
  white-space: nowrap;
  font-size: 12px;
  line-height: 16px;
}
.app--on {
  box-shadow: inset 0 0 0 2px var(--c-primary);
}
.app .dla-check {
  width: 20px;
  height: 20px;
}
</style>
