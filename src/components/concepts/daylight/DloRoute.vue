<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { currentDriver, demoDepot, demoDestinations, demoRoute } from '@/modules/data/demo-route'
import { createMapProjection } from '@/modules/utils/map-projection-and-time'
import DloBase from '@/components/concepts/daylight/DloBase.vue'
import type { DloScene, IconLabel, MapPoint } from '@/types/daylight'

type RouteScreen =
  | 'empty'
  | 'routes'
  | 'newroute'
  | 'settings'
  | 'when'
  | 'add'
  | 'dest'
  | 'routemenu'
  | 'dup'
  | 'stopmenu'
  | 'navwith'
  | 'end'
  | 'ended'

interface MenuItem extends IconLabel {
  sub?: string
  chev?: boolean
}

const props = defineProps<{
  screen?: RouteScreen
}>()
const currentStop = demoDestinations[currentStopIndex]
const firstStop = demoDestinations[0]
/** The driver's current location ("You are here"). */
const hereLocation: MapPoint = {
  x: 142,
  y: 548,
}
/** Stops of the second route of the day (Pickups 0002), drawn as a loop from the depot. */
const secondRouteStops: MapPoint[] = [
  {
    x: 128,
    y: 592,
  },
  {
    x: 108,
    y: 628,
  },
  {
    x: 116,
    y: 668,
  },
  {
    x: 146,
    y: 694,
  },
  {
    x: 182,
    y: 688,
  },
  {
    x: 214,
    y: 662,
  },
  {
    x: 228,
    y: 628,
  },
  {
    x: 200,
    y: 600,
  },
]
const screenScenes: Record<RouteScreen, DloScene> = {
  empty: {
    map: `bare`,
    time: `7:40`,
    pad: 40,
    insetTop: 230,
    insetBottom: 300,
    wash: `soft`,
  },
  routes: {
    map: `started`,
    time: `9:50`,
    focus: [demoDepot, ...demoDestinations, ...secondRouteStops],
    pad: 30,
    insetTop: 220,
    insetBottom: 330,
    wash: `soft`,
  },
  newroute: {
    map: `bare`,
    time: `7:42`,
    focus: [demoDepot, demoDestinations[0], demoDestinations[13]],
    pad: 60,
    insetTop: 110,
    insetBottom: 480,
    wash: `soft`,
  },
  settings: {
    map: `plan`,
    time: `7:51`,
    pad: 40,
    insetTop: 110,
    insetBottom: 480,
    wash: `soft`,
  },
  when: {
    map: `plan`,
    time: `7:51`,
    pad: 40,
    insetTop: 110,
    insetBottom: 560,
    wash: `strong`,
  },
  add: {
    map: `bare`,
    time: `7:44`,
    focus: [demoDepot, firstStop, demoDestinations[1], demoDestinations[14]],
    pad: 50,
    insetTop: 400,
    insetBottom: 110,
    wash: `soft`,
    vehicle: {
      ...hereLocation,
      angle: 0,
    },
  },
  dest: {
    map: `bare`,
    time: `7:47`,
    focus: [demoDepot, firstStop, demoDestinations[1]],
    pad: 50,
    insetTop: 100,
    insetBottom: 520,
    wash: `soft`,
  },
  routemenu: {
    map: `started`,
    time: `9:50`,
    pad: 40,
    insetTop: 110,
    insetBottom: 220,
    wash: `strong`,
  },
  dup: {
    map: `started`,
    time: `9:50`,
    pad: 40,
    insetTop: 110,
    insetBottom: 220,
    wash: `strong`,
  },
  stopmenu: {
    map: `started`,
    time: `9:50`,
    focus: [demoDestinations[2], currentStop, demoDestinations[4]],
    pad: 60,
    insetTop: 90,
    insetBottom: 530,
    wash: `soft`,
  },
  navwith: {
    map: `started`,
    time: `9:50`,
    focus: [demoDestinations[2], currentStop, demoDestinations[4]],
    pad: 60,
    insetTop: 70,
    insetBottom: 590,
    wash: `soft`,
  },
  end: {
    map: `started`,
    time: `9:52`,
    pad: 40,
    insetTop: 60,
    insetBottom: 600,
    wash: `strong`,
  },
  ended: {
    map: `ended`,
    time: `9:53`,
    pad: 40,
    insetTop: 110,
    insetBottom: 380,
    wash: `soft`,
  },
}
const scene = computed(() => screenScenes[props.screen])
const project = computed(() => createMapProjection(scene.value))
const loopPoints = computed(() => secondRouteStops.map((point) => project.value(point)))
const loopPolyline = computed(() =>
  [project.value(demoDepot), ...loopPoints.value, project.value(demoDepot)]
    .map((point) => `${point.x},${point.y}`)
    .join(` `),
)
const weekDays: [weekday: string, day: number][] = [
  [`Mon`, 9],
  [`Tue`, 10],
  [`Wed`, 11],
  [`Thu`, 12],
  [`Fri`, 13],
  [`Sat`, 14],
  [`Sun`, 15],
]
const weekdayInitials = [`S`, `M`, `T`, `W`, `T`, `F`, `S`]
const monthDays = Array.from(
  {
    length: 30,
  },
  (day, index) => index + 1,
)
const routeMenuItems: MenuItem[] = [
  {
    icon: `search`,
    label: `Search in Route`,
    sub: `Find a destination by address or name`,
  },
  {
    icon: `info`,
    label: `Route Details`,
    sub: `Times, distance, load and cost`,
    chev: true,
  },
  {
    icon: `edit`,
    label: `Edit Route`,
    sub: `Add, remove or reorder destinations`,
    chev: true,
  },
  {
    icon: `copy`,
    label: `Duplicate Route`,
    sub: `Ends this route, opens a copy`,
  },
  {
    icon: `refresh`,
    label: `Refresh Route`,
    sub: `Get the latest from dispatch`,
  },
  {
    icon: `export`,
    label: `Export Route`,
    sub: `CSV or PDF`,
    chev: true,
  },
  {
    icon: `route`,
    label: `Plan New Route`,
    chev: true,
  },
]
const routeEndOptions = [`End Anywhere`, `Round Trip`, `Lock Last Destination`]
const stopMenuItems: MenuItem[] = [
  {
    icon: `info`,
    label: `Destination Info`,
    sub: `Order, service time, visit times`,
    chev: true,
  },
  {
    icon: `share`,
    label: `Share ETA`,
    sub: `Text the arrival time to Sam Okafor`,
  },
  {
    icon: `note`,
    label: `Add Note`,
    sub: `Seen by dispatch and on the report`,
  },
  {
    icon: `scan`,
    label: `Scan Label Code`,
    sub: `Match a package to this destination`,
    chev: true,
  },
  {
    icon: `phone`,
    label: `Call Sam Okafor`,
    sub: `Customer · 3 pieces`,
  },
]
const navApps: MenuItem[] = [
  {
    icon: `navigate`,
    label: `Route4Me Navigation`,
    sub: `Turn by turn, built for routes`,
  },
  {
    icon: `map`,
    label: `Maps`,
    sub: `Opens the phone maps app`,
  },
  {
    icon: `navigate`,
    label: `Waze`,
    sub: `Live traffic from drivers`,
  },
  {
    icon: `map`,
    label: `HERE WeGo`,
    sub: `Works offline`,
  },
  {
    icon: `locate`,
    label: `Uber`,
    sub: `Driver app navigation`,
  },
  {
    icon: `truck`,
    label: `CoPilot GPS`,
    sub: `Truck-safe roads`,
  },
]
const pendingStops = demoDestinations.slice(currentStopIndex, 6)
</script>

<template>
  <DloBase
    :time="scene.time"
    :map="scene.map"
    :focus="scene.focus"
    :pad="scene.pad"
    :inset-top="scene.insetTop"
    :inset-bottom="scene.insetBottom"
    :wash="scene.wash"
    :vehicle="scene.vehicle"
    :scrim="screen === `dup`"
  >
    <template v-if="screen === `empty` || screen === `routes`">
      <svg v-if="screen === `routes`" class="r2" viewBox="0 0 368 822">
        <polyline :points="loopPolyline" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"></polyline>
        <polyline
          :points="loopPolyline"
          fill="none"
          stroke="var(--c-primary)"
          stroke-width="3.5"
          stroke-dasharray="7 6"
          stroke-linejoin="round"
        ></polyline>
        <circle
          v-for="(point, index) in loopPoints"
          :key="index"
          :cx="point.x"
          :cy="point.y"
          r="4.5"
          fill="var(--c-primary)"
          stroke="#fff"
          stroke-width="1.5"
        ></circle>
      </svg>
      <div
        v-if="screen === `empty`"
        class="tag tag--right"
        :style="{ left: `${project(demoDepot).x}px`, top: `${project(demoDepot).y}px` }"
      >
        <span class="tag__dot tag__dot--navy"></span>
        <span class="tag__body gl">
          <small>Depot</small>
          <b>{{ demoDepot.street }}</b>
        </span>
      </div>
      <template v-else>
        <div
          class="tag tag--left"
          :style="{ left: `${project(demoDestinations[7]).x}px`, top: `${project(demoDestinations[7]).y}px` }"
        >
          <span class="tag__dot"></span>
          <span class="tag__body gl">
            <small>In progress · 3 of 15</small>
            <b>Route 0001</b>
          </span>
        </div>
        <div class="tag tag--right" :style="{ left: `${loopPoints[1].x}px`, top: `${loopPoints[1].y}px` }">
          <span class="tag__dot tag__dot--navy"></span>
          <span class="tag__body gl">
            <small>Starts 2:00 PM</small>
            <b>Pickups 0002</b>
          </span>
        </div>
      </template>
      <header class="top">
        <button class="pill gl" type="button">
          <span class="pill__avatar" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
          <span class="pill__text">
            <b>Thu, Nov 12</b>
            <small>{{ screen === `empty` ? `No routes` : `2 routes` }}</small>
          </span>
          <Icon name="chevron-down" :size="16" />
        </button>
        <button class="round gl" type="button" aria-label="Search routes">
          <Icon name="search" :size="20" />
        </button>
      </header>
      <section class="week gl">
        <button class="week__month" type="button">November 2026 <Icon name="chevron-down" :size="14" /></button>
        <div class="week__days">
          <button
            v-for="[weekday, day] in weekDays"
            :key="day"
            class="week__day"
            :class="{ 'week__day--on': day === 12 }"
            type="button"
          >
            <small>{{ weekday }}</small>
            <b>{{ day }}</b>
            <i v-if="screen === `routes` && (day === 12 || day === 13)"></i>
          </button>
        </div>
      </section>
      <button v-if="screen === `routes`" class="round gl locate" type="button" aria-label="My location">
        <Icon name="locate" :size="20" />
      </button>
      <section v-if="screen === `empty`" class="card gl">
        <p class="cap">Thursday, November 12</p>
        <h2 class="h2">No routes yet</h2>
        <p class="sub">Nothing is scheduled for this day. Expired routes are removed automatically.</p>
        <AppButton class="mt" block icon="route">Plan New Route</AppButton>
      </section>
      <section v-else class="card gl">
        <div class="rt">
          <div class="rt__top">
            <span class="badge badge--pin">In progress</span>
            <small>Started 9:00 AM</small>
            <button class="icon-btn" type="button" aria-label="Route info">
              <Icon name="info" :size="20" />
            </button>
            <button class="icon-btn" type="button" aria-label="Route actions">
              <Icon name="more" :size="20" />
            </button>
          </div>
          <b class="rt__name">{{ demoRoute.name }}</b>
          <small class="rt__sub">3 of 15 done · finish 12:40 PM · {{ demoRoute.distance }}</small>
          <div class="cells rt__cells">
            <i v-for="cell in 15" :key="cell" :class="{ on: cell <= 3, now: cell === 4 }"></i>
          </div>
        </div>
        <div class="rt rt--row">
          <span class="rt__dash"></span>
          <span class="srow__text">
            <b>Pickups 0002</b>
            <small class="wrap">2:00 PM · 8 destinations · 9 mi<br />Expires in 7 days</small>
          </span>
          <button class="icon-btn" type="button" aria-label="Route info">
            <Icon name="info" :size="20" />
          </button>
          <button class="icon-btn" type="button" aria-label="Route actions">
            <Icon name="more" :size="20" />
          </button>
        </div>
        <div class="row">
          <button class="round gl" type="button" aria-label="Plan new route">
            <Icon name="plus" :size="22" />
          </button>
          <AppButton class="grow" icon="navigate">Continue Route</AppButton>
        </div>
      </section>
    </template>
    <template v-if="screen === `newroute` || screen === `settings` || screen === `when`">
      <div
        v-if="screen === `newroute`"
        class="tag tag--right"
        :style="{ left: `${project(demoDepot).x}px`, top: `${project(demoDepot).y}px` }"
      >
        <span class="tag__dot tag__dot--navy"></span>
        <span class="tag__body gl">
          <small>Start and finish</small>
          <b>{{ demoDepot.street }}</b>
        </span>
      </div>
      <header class="top">
        <button class="round gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span v-if="screen === `newroute`" class="title gl">
          <b>New route</b>
          <small>Set up, then add destinations</small>
        </span>
        <span v-else class="title gl">
          <b>Route settings</b>
          <small>Route 0001 · 15 destinations · not started</small>
        </span>
      </header>
    </template>
    <section v-if="screen === `newroute` || screen === `settings`" class="card gl">
      <div class="field">
        <span class="field__text">
          <small>Route name</small>
          <span>{{ demoRoute.name }}<i class="caret"></i></span>
        </span>
        <Icon name="close" :size="18" />
      </div>
      <p class="label">Start</p>
      <div class="pair">
        <button class="when gl gl--solid" type="button"><Icon name="calendar" :size="18" /> Thu, Nov 12</button>
        <button class="when gl gl--solid" type="button"><Icon name="clock" :size="18" /> 9:00 AM</button>
      </div>
      <p class="label">Route end</p>
      <div class="rows">
        <div v-for="(option, index) in routeEndOptions" :key="option" class="srow srow--tight">
          <span class="srow__text">
            <b>{{ option }}</b>
          </span>
          <span class="radio" :class="{ 'radio--on': index === 0 }"></span>
        </div>
      </div>
      <div class="rows mt">
        <div class="srow">
          <Icon name="route" :size="20" />
          <span class="srow__text">
            <b>Optimize order</b>
            <small>Reorder destinations to cut drive time</small>
          </span>
          <span class="sw sw--on"></span>
        </div>
        <div class="srow">
          <Icon name="copy" :size="20" />
          <span class="srow__text">
            <b>Split route</b>
            <small>May divide into smaller routes</small>
          </span>
          <span class="sw"></span>
        </div>
      </div>
      <AppButton class="mt" block icon="check">{{ screen === `newroute` ? `Create Route` : `Save Changes` }}</AppButton>
    </section>
    <section v-if="screen === `when`" class="card gl">
      <div class="head">
        <div>
          <p class="cap">Route start</p>
          <h2 class="h2">Nov 12 · 9:00 AM</h2>
        </div>
        <button class="round round--sm gl" type="button" aria-label="Close">
          <Icon name="close" :size="18" />
        </button>
      </div>
      <div class="month">
        <b>November 2026</b>
        <button class="round round--sm gl" type="button" aria-label="Previous month">
          <Icon name="chevron-left" :size="18" />
        </button>
        <button class="round round--sm gl" type="button" aria-label="Next month">
          <Icon name="chevron-right" :size="18" />
        </button>
      </div>
      <div class="cal">
        <small v-for="(initial, index) in weekdayInitials" :key="`d${index}`">{{ initial }}</small>
        <span v-for="day in monthDays" :key="day" :class="{ 'cal--on': day === 12, 'cal--past': day < 12 }">{{ day }}</span>
      </div>
      <div class="clock">
        <span class="clock__cell">9</span>
        <b>:</b>
        <span class="clock__cell">00</span>
        <div class="seg clock__ampm">
          <span class="seg__on">AM</span>
          <span>PM</span>
        </div>
      </div>
      <div class="row">
        <button class="ghost gl grow" type="button">Today</button>
        <button class="ghost gl grow" type="button">Now</button>
        <AppButton class="grow">Confirm</AppButton>
      </div>
    </section>
    <template v-if="screen === `add`">
      <div class="tag tag--right" :style="{ left: `${project(hereLocation).x}px`, top: `${project(hereLocation).y}px` }">
        <span class="tag__dot tag__dot--route"></span>
        <span class="tag__body gl">
          <small>You are here</small>
          <b>6th Ave & W 35th St</b>
        </span>
      </div>
      <section class="card card--top gl">
        <div class="field field--focus">
          <Icon name="search" :size="18" />
          <span class="field__text">
            <span>
              <i class="caret"></i>
              <span class="ph"> Enter address</span>
            </span>
          </span>
          <button class="icon-btn" type="button" aria-label="Voice">
            <Icon name="mic" :size="20" />
          </button>
          <button class="icon-btn" type="button" aria-label="Scan address">
            <Icon name="camera" :size="20" />
          </button>
        </div>
        <div class="list">
          <button class="srow" type="button">
            <Icon name="locate" :size="20" />
            <span class="srow__text">
              <b>Use current location</b>
              <small>6th Ave & W 35th St, New York</small>
            </span>
            <Icon name="plus" :size="18" class="plus" />
          </button>
          <button class="srow" type="button">
            <Icon name="clock" :size="20" />
            <span class="srow__text">
              <b>200 Park Ave</b>
              <small>New York, NY 10166 · recent</small>
            </span>
            <Icon name="plus" :size="18" class="plus" />
          </button>
          <button class="srow" type="button">
            <Icon name="clock" :size="20" />
            <span class="srow__text">
              <b>Empire State Building</b>
              <small>350 5th Ave, New York · recent</small>
            </span>
            <Icon name="plus" :size="18" class="plus" />
          </button>
          <button class="srow" type="button">
            <Icon name="drop" :size="20" />
            <span class="srow__text">
              <b>Import addresses</b>
              <small>CSV, XLS, Google Drive or Dropbox</small>
            </span>
            <Icon name="chevron-right" :size="16" class="srow__chev" />
          </button>
        </div>
      </section>
      <section class="card mini gl">
        <span class="srow__text">
          <b>No destinations yet</b>
          <small>Or long-press the map</small>
        </span>
        <AppButton variant="secondary" icon="route" disabled>Review</AppButton>
      </section>
    </template>
    <template v-if="screen === `dest`">
      <span class="ring" :style="{ left: `${project(firstStop).x}px`, top: `${project(firstStop).y}px` }"></span>
      <div class="tag tag--left tag--far" :style="{ left: `${project(firstStop).x}px`, top: `${project(firstStop).y}px` }">
        <span class="tag__body gl">
          <small>Pin off?</small>
          <b>Drag to adjust</b>
        </span>
      </div>
      <header class="top">
        <button class="round gl" type="button" aria-label="Close">
          <Icon name="close" :size="20" />
        </button>
        <span class="title gl">
          <b>New route</b>
          <small>Thu, Nov 12 · 1 destination</small>
        </span>
      </header>
      <section class="card gl">
        <div class="head">
          <div>
            <p class="cap cap--ok"><Icon name="check-circle" :size="16" /> Added to the route</p>
            <h2 class="h2">{{ firstStop.street }}</h2>
            <p class="sub">{{ firstStop.city }}</p>
          </div>
          <button class="round round--sm gl" type="button" aria-label="More">
            <Icon name="more" :size="20" />
          </button>
        </div>
        <div class="mt">
          <div class="field">
            <Icon name="home" :size="18" />
            <span class="field__text">
              <small>Address 2</small>
              <span class="ph">Apt, suite or floor</span>
            </span>
          </div>
          <div class="field">
            <Icon name="user" :size="18" />
            <span class="field__text">
              <small>Alias</small>
              <span>{{ firstStop.customer }}</span>
            </span>
          </div>
          <div class="field">
            <Icon name="phone" :size="18" />
            <span class="field__text">
              <small>Phone</small>
              <span class="ph">Phone number</span>
            </span>
          </div>
        </div>
        <p class="label">Service</p>
        <div class="seg">
          <span class="seg__on">Delivery</span>
          <span>Pickup</span>
          <span>Service</span>
        </div>
        <div class="stepper">
          <span class="srow__text">
            <b>Service time</b>
            <small>Time spent at the destination</small>
          </span>
          <button class="round round--sm gl" type="button" aria-label="Less">
            <Icon name="minus" :size="18" />
          </button>
          <b class="stepper__val">5 min</b>
          <button class="round round--sm gl" type="button" aria-label="More time">
            <Icon name="plus" :size="18" />
          </button>
        </div>
        <div class="row">
          <button class="ghost gl grow" type="button"><Icon name="list" :size="18" /> Route</button>
          <AppButton class="grow" icon="plus">Add Destination</AppButton>
        </div>
      </section>
    </template>
    <template v-if="screen === `routemenu`">
      <header class="top">
        <span class="title gl">
          <b>Route 0001</b>
          <small>Thu, Nov 12 · 3 of 15 done</small>
        </span>
        <button class="round gl" type="button" aria-label="Close">
          <Icon name="close" :size="20" />
        </button>
      </header>
      <section class="card card--top card--menu gl">
        <div class="rows">
          <button v-for="item in routeMenuItems" :key="item.label" class="srow" type="button">
            <Icon :name="item.icon" :size="20" />
            <span class="srow__text">
              <b>{{ item.label }}</b>
              <small v-if="item.sub">{{ item.sub }}</small>
            </span>
            <Icon v-if="item.chev" name="chevron-right" :size="16" class="srow__chev" />
          </button>
        </div>
        <div class="rows mt8">
          <button class="srow srow--danger" type="button">
            <Icon name="flag" :size="20" />
            <span class="srow__text">
              <b>Finish Route</b>
              <small>12 destinations stay Pending</small>
            </span>
            <Icon name="chevron-right" :size="16" class="srow__chev" />
          </button>
          <button class="srow srow--danger" type="button">
            <Icon name="trash" :size="20" />
            <span class="srow__text">
              <b>Delete Route</b>
              <small>Removes the route and its 15 destinations</small>
            </span>
            <Icon name="chevron-right" :size="16" class="srow__chev" />
          </button>
        </div>
      </section>
    </template>
    <template v-if="screen === `dup`">
      <header class="top">
        <span class="title gl">
          <b>Route 0001</b>
          <small>Thu, Nov 12 · 3 of 15 done</small>
        </span>
      </header>
      <section class="dialog gl gl--solid">
        <p class="cap"><Icon name="copy" :size="16" /> Duplicate route</p>
        <h2 class="h2">Duplicate Route 0001?</h2>
        <p class="warn"><Icon name="alert-circle" :size="18" /> Ends Route 0001 now · 12 destinations stay Pending</p>
        <p class="sub mt8">A copy with the same 15 destinations opens as a new route, not started. Route 0001 stays ended (3 completed, 12 pending).</p>
        <div class="row mt">
          <button class="ghost gl grow" type="button">No</button>
          <AppButton class="grow" icon="copy">Duplicate</AppButton>
        </div>
      </section>
    </template>
    <template v-if="screen === `stopmenu` || screen === `navwith`">
      <span class="ring" :style="{ left: `${project(currentStop).x}px`, top: `${project(currentStop).y}px` }"></span>
      <div class="tag tag--left tag--far" :style="{ left: `${project(currentStop).x}px`, top: `${project(currentStop).y}px` }">
        <span class="tag__body gl">
          <small>Next · ETA {{ currentStop.eta }}</small>
          <b>{{ currentStop.street }}</b>
        </span>
      </div>
    </template>
    <section v-if="screen === `stopmenu`" class="card gl">
      <div class="head">
        <div>
          <p class="cap">ETA {{ currentStop.eta }} · window {{ currentStop.window }}</p>
          <h2 class="h2">{{ currentStop.street }}</h2>
          <p class="sub">{{ currentStop.customer }} · {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece` : ` pieces` }}</p>
        </div>
        <button class="round round--sm gl" type="button" aria-label="Close">
          <Icon name="close" :size="18" />
        </button>
      </div>
      <div class="row">
        <button class="ghost gl grow" type="button"><Icon name="flag" :size="18" /> Arrived</button>
        <AppButton class="grow" icon="navigate">Navigate</AppButton>
      </div>
      <div class="rows mt">
        <button v-for="item in stopMenuItems" :key="item.label" class="srow" type="button">
          <Icon :name="item.icon" :size="20" />
          <span class="srow__text">
            <b>{{ item.label }}</b>
            <small>{{ item.sub }}</small>
          </span>
          <Icon v-if="item.chev" name="chevron-right" :size="16" class="srow__chev" />
        </button>
      </div>
    </section>
    <section v-if="screen === `navwith`" class="card gl">
      <div class="head">
        <div>
          <p class="cap">To {{ currentStop.street }} · 0.6 mi</p>
          <h2 class="h2">Navigate with</h2>
        </div>
        <button class="round round--sm gl" type="button" aria-label="Close">
          <Icon name="close" :size="18" />
        </button>
      </div>
      <div class="rows mt">
        <button v-for="(app, index) in navApps" :key="app.label" class="srow srow--tight" type="button">
          <Icon :name="app.icon" :size="20" />
          <span class="srow__text">
            <b>{{ app.label }}</b>
            <small>{{ app.sub }}</small>
          </span>
          <span class="radio" :class="{ 'radio--on': index === 0 }"></span>
        </button>
      </div>
      <div class="rows mt8">
        <div class="srow srow--tight">
          <span class="srow__text">
            <b>Remember my choice</b>
            <small>Skip this step. Change it in Settings.</small>
          </span>
          <span class="sw sw--on"></span>
        </div>
      </div>
      <AppButton class="mt" block icon="navigate">Start Navigation</AppButton>
    </section>
    <section v-if="screen === `end`" class="card gl">
      <p class="cap cap--danger"><Icon name="alert" :size="16" /> End route early · Route 0001</p>
      <h2 class="h2">End Route now?</h2>
      <p class="sub">12 destinations stay Pending. You can reopen the route later.</p>
      <div class="facts mt">
        <span class="facts--ok">
          <small>Completed</small>
          <b>3</b>
        </span>
        <span>
          <small>Failed</small>
          <b>0</b>
        </span>
        <span class="facts--pin">
          <small>Pending</small>
          <b>12</b>
        </span>
      </div>
      <p class="warn"><Icon name="alert-circle" :size="18" /> Dispatch is notified. These customers stop getting ETA updates.</p>
      <p class="label">Stay Pending</p>
      <div class="rows">
        <div v-for="stop in pendingStops" :key="stop.id" class="stop">
          <span class="stop__time">{{ stop.eta.replace(` AM`, ``) }}</span>
          <span class="stop__text">
            <b>{{ stop.street }}</b>
            <small>{{ stop.customer }} · {{ stop.window }}</small>
          </span>
        </div>
      </div>
      <p class="more">and 9 more destinations</p>
      <div class="row">
        <button class="ghost gl grow" type="button">Keep Driving</button>
        <AppButton class="grow" variant="danger" icon="flag">End Route</AppButton>
      </div>
    </section>
    <template v-if="screen === `ended`">
      <header class="top">
        <span class="title gl">
          <b>Route ended early</b>
          <small>Thu, Nov 12 · Route 0001</small>
        </span>
        <button class="round gl" type="button" aria-label="Route actions">
          <Icon name="more" :size="20" />
        </button>
      </header>
      <section class="card gl">
        <p class="cap">Ended 9:52 AM · you can reopen it later</p>
        <h2 class="h2">3 of 15 delivered</h2>
        <div class="cells mt">
          <i v-for="cell in 15" :key="cell" :class="{ on: cell <= 3 }"></i>
        </div>
        <div class="facts mt">
          <span class="facts--ok">
            <small>Completed</small>
            <b>3</b>
          </span>
          <span>
            <small>Failed</small>
            <b>0</b>
          </span>
          <span class="facts--pin">
            <small>Pending</small>
            <b>12</b>
          </span>
        </div>
        <div class="facts mt8">
          <span>
            <small>On route</small>
            <b>52m</b>
          </span>
          <span>
            <small>Driven</small>
            <b>4.1 mi</b>
          </span>
          <span>
            <small>On time</small>
            <b>3 of 3</b>
          </span>
        </div>
        <div class="row">
          <button class="ghost gl grow" type="button"><Icon name="map" :size="18" /> View Route</button>
          <AppButton class="grow" icon="check">Done</AppButton>
        </div>
      </section>
    </template>
  </DloBase>
</template>

<style scoped>
.r2 {
  z-index: 1;
  pointer-events: none;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
.mt {
  margin-top: 16px;
}
.mt8 {
  margin-top: 8px;
}
.facts .facts--pin b {
  color: var(--c-pin);
}
.week {
  z-index: 5;
  border-radius: 24px;
  padding: 6px 8px 8px;
  position: absolute;
  top: 116px;
  left: 12px;
  right: 12px;
}
.week__month {
  height: 32px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  display: inline-flex;
}
.week__days {
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  display: grid;
}
.week__day {
  height: 52px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 16px;
  flex-direction: column;
  align-items: center;
  padding: 6px 0 0;
  display: flex;
  position: relative;
}
.week__day small {
  color: var(--c-text-2);
  font-size: 12px;
  line-height: 14px;
}
.week__day b {
  font-size: var(--fs-body);
  line-height: 22px;
}
.week__day i {
  background: var(--c-pin);
  border-radius: 50%;
  width: 5px;
  height: 5px;
  position: absolute;
  bottom: 5px;
}
.week__day--on {
  background: var(--c-primary);
  color: #fff;
}
.week__day--on small {
  color: #fffc;
}
.week__day--on i {
  background: #fff;
}
.rt {
  box-shadow: inset 0 0 0 2px var(--c-pin);
  background: #ffffffb3;
  border-radius: 18px;
  flex-direction: column;
  padding: 12px 14px;
  display: flex;
}
.rt__top {
  align-items: center;
  gap: 8px;
  display: flex;
}
.rt__top small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.rt__name {
  font-size: var(--fs-body);
  margin-top: 6px;
  line-height: 20px;
}
.rt__sub {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.rt__cells {
  margin-top: 10px;
}
.rt--row {
  width: 100%;
  box-shadow: none;
  text-align: left;
  color: var(--c-text-1);
  cursor: pointer;
  background: #ffffff8c;
  border: none;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}
.rt__dash {
  border-top: 3.5px dashed var(--c-primary);
  flex: none;
  width: 22px;
  height: 0;
}
.pair {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  display: grid;
}
.when {
  height: var(--h-button);
  border-radius: var(--r-control);
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  cursor: pointer;
  justify-content: center;
  align-items: center;
  gap: 8px;
  display: inline-flex;
}
.when .icon {
  color: var(--c-primary);
}
.month {
  align-items: center;
  gap: 8px;
  margin: 16px 0 8px;
  display: flex;
}
.month b {
  font-size: var(--fs-body);
  flex: 1;
}
.month .chip {
  height: 44px;
}
.cal {
  text-align: center;
  grid-template-columns: repeat(7, 1fr);
  row-gap: 2px;
  display: grid;
}
.cal small {
  font-size: 12px;
  line-height: 24px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.cal span {
  width: 40px;
  height: 40px;
  font-size: var(--fs-body);
  font-variant-numeric: tabular-nums;
  border-radius: 50%;
  justify-content: center;
  justify-self: center;
  align-items: center;
  display: inline-flex;
}
.cal .cal--past {
  color: var(--c-text-3);
}
.cal .cal--on {
  background: var(--c-primary);
  font-weight: var(--fw-heavy);
  color: #fff;
}
.clock {
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  display: flex;
}
.clock > b {
  font-size: var(--fs-title);
}
.clock__cell {
  width: 56px;
  height: 48px;
  font-size: var(--fs-title);
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
  background: #14213d12;
  border-radius: 14px;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.dlo--night .clock__cell {
  background: #ffffff14;
}
.clock__ampm {
  flex: 1;
}
.clock__ampm span {
  height: 38px;
}
.card--top {
  padding: 10px;
  top: 108px;
  bottom: auto;
}
.card--menu {
  padding: 10px;
}
.list {
  margin-top: 6px;
}
.list .srow {
  padding: 6px 8px;
}
.plus {
  color: var(--c-primary);
  flex: none;
}
.mini {
  border-radius: 999px;
  align-items: center;
  gap: 12px;
  padding: 12px 12px 12px 20px;
  display: flex;
}
.mini .srow__text b {
  font-size: var(--fs-title);
  line-height: 22px;
}
.tag--far {
  margin-top: -34px;
  margin-left: -18px;
}
.stepper {
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  display: flex;
}
.stepper__val {
  min-width: 52px;
  font-size: var(--fs-body);
  text-align: center;
}
.srow--tight {
  min-height: 48px;
  padding-top: 4px;
  padding-bottom: 4px;
}
.warn {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  font-weight: var(--fw-strong);
  color: var(--c-danger);
  align-items: flex-start;
  gap: 8px;
  margin: 12px 0 0;
  display: flex;
}
.warn .icon {
  flex: none;
  margin-top: 1px;
}
.rt__top .icon-btn:first-of-type {
  margin-left: auto;
}
.rt__top .icon-btn {
  margin: -10px -6px -10px 0;
}
.rt--row .icon-btn {
  margin: -6px -4px;
}
.locate {
  z-index: 5;
  position: absolute;
  bottom: 360px;
  right: 12px;
}
.rt--row .srow__text b,
.rt--row .wrap {
  white-space: normal;
}
.more {
  font-size: var(--fs-small);
  text-align: center;
  color: var(--c-text-2);
  margin: 8px 0 0;
}
</style>

<style>
.pua {
  --p-bg: #121b33;
  --p-s1: #1e2b48;
  --p-s2: #283a5f;
  --p-line: #334670;
  --p-ink: #f3f6fb;
  --p-ink-2: #aab5cb;
  --p-ink-3: #7f8ba6;
  --p-go: #80bf00;
  --p-go-ink: #fff;
  --p-ok: #9ad13a;
  --p-blue: #6aa0ff;
  --p-warn: #ff8a3d;
  --p-bad: #ff6b6b;
  --p-pin: #ff6400;
  --p-scrim: #0509149e;
  --p-g: 20px;
  background: var(--p-bg);
  color: var(--p-ink);
  font-variant-numeric: tabular-nums;
  flex-direction: column;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  display: flex;
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.pua--light {
  --p-bg: #f3f5fa;
  --p-s1: #fff;
  --p-s2: #e6eaf3;
  --p-line: #d7ddea;
  --p-ink: #1e2b48;
  --p-ink-2: #4f5b78;
  --p-ink-3: #75809a;
  --p-ok: #4d8a00;
  --p-blue: #3f7fe8;
  --p-warn: #d65a12;
  --p-bad: #d63c3c;
  --p-scrim: #1e2b4866;
}
.pua > * {
  flex-shrink: 0;
}
.pua button {
  font-family: inherit;
}
.pua-head {
  margin: 52px var(--p-g) 0;
  align-items: center;
  gap: 12px;
  display: flex;
}
.pua-head__clock {
  letter-spacing: -0.02em;
  font-size: 34px;
  font-weight: 700;
  line-height: 40px;
}
.pua-head__ctx {
  color: var(--p-ink-2);
  flex: 1;
  font-size: 12px;
  line-height: 16px;
}
.pua-me {
  color: #fff;
  background: #3a6bd4;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 44px;
  height: 44px;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
}
.pua-push {
  margin: 52px var(--p-g) 0;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  display: flex;
}
.pua-push__t {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding-left: 4px;
  display: flex;
}
.pua-push__t b {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 17px;
  line-height: 22px;
  overflow: hidden;
}
.pua-push__t small {
  color: var(--p-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 18px;
  overflow: hidden;
}
.pua-icon {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  width: 44px;
  height: 44px;
  color: var(--p-ink);
  cursor: pointer;
  border-radius: 12px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.pua-icon--plain {
  background: 0 0;
  border-color: #0000;
}
.pua-hero {
  margin: 24px var(--p-g) 0;
  flex-direction: column;
  display: flex;
}
.pua-k {
  color: var(--p-ink-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}
.pua-v {
  letter-spacing: -0.04em;
  margin-top: 4px;
  font-size: 64px;
  font-weight: 700;
  line-height: 68px;
}
.pua-v--md {
  font-size: 48px;
  line-height: 56px;
}
.pua-v--ok {
  color: var(--p-ok);
}
.pua-v--warn {
  color: var(--p-warn);
}
.pua-m {
  color: var(--p-ink-2);
  margin-top: 4px;
  font-size: 13px;
  line-height: 20px;
}
.pua-card {
  margin: 0 var(--p-g);
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  overflow: hidden;
}
.pua-cap {
  margin: 20px var(--p-g) 8px;
  color: var(--p-ink-3);
  font-size: 12px;
  font-weight: 700;
  line-height: 16px;
}
.pua-row {
  border-bottom: 1px solid var(--p-line);
  box-sizing: border-box;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 8px 16px;
  display: flex;
}
.pua-row:last-child {
  border-bottom: none;
}
.pua-row > svg {
  color: var(--p-ink-2);
  flex: none;
}
.pua-row--off {
  opacity: 0.45;
}
.pua-row__b {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.pua-row__b b {
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
}
.pua-row__b small {
  color: var(--p-ink-2);
  font-size: 13px;
  line-height: 18px;
}
.pua-row__v {
  color: var(--p-ink);
  white-space: nowrap;
  flex: none;
  font-size: 15px;
  font-weight: 700;
}
.pua-row__v--ok {
  color: var(--p-ok);
}
.pua-row__v--warn {
  color: var(--p-warn);
}
.pua-row__v--mute {
  color: var(--p-ink-2);
  font-weight: 600;
}
.pua-chev {
  color: var(--p-ink-3);
  flex: none;
}
.pua-chip {
  background: var(--p-s2);
  color: var(--p-ink);
  white-space: nowrap;
  border-radius: 8px;
  flex: none;
  padding: 4px 10px;
  font-size: 13px;
  font-weight: 700;
  line-height: 20px;
}
.pua-tog {
  background: var(--p-s2);
  cursor: pointer;
  border: none;
  border-radius: 16px;
  flex: none;
  width: 52px;
  height: 32px;
  position: relative;
}
.pua-tog:after {
  content: '';
  background: var(--p-ink-3);
  border-radius: 50%;
  width: 24px;
  height: 24px;
  position: absolute;
  top: 4px;
  left: 4px;
}
.pua-tog.on {
  background: var(--p-blue);
}
.pua-tog.on:after {
  background: #fff;
  left: 24px;
}
.pua-seg {
  background: var(--p-s2);
  border-radius: 12px;
  flex: none;
  gap: 4px;
  padding: 4px;
  display: flex;
}
.pua-seg button {
  min-width: 44px;
  height: 44px;
  color: var(--p-ink-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 8px;
  padding: 0 12px;
  font-size: 13px;
  font-weight: 700;
}
.pua-seg button.on {
  background: var(--p-s1);
  color: var(--p-ink);
  box-shadow: 0 1px 2px #0003;
}
.pua-tabs {
  margin: 16px var(--p-g) 0;
  background: var(--p-s1);
  border-radius: 14px;
  gap: 4px;
  padding: 4px;
  display: flex;
}
.pua-tabs button {
  height: 44px;
  color: var(--p-ink-2);
  white-space: nowrap;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 10px;
  flex: auto;
  padding: 0 10px;
  font-size: 13px;
  font-weight: 700;
}
.pua-tabs button.on {
  background: var(--p-s2);
  color: var(--p-ink);
}
.pua-cta {
  padding: 16px var(--p-g) 34px;
  margin-top: auto;
}
.pua-cta--dock {
  padding-bottom: 100px;
}
.pua-go {
  background: var(--p-go);
  width: 100%;
  height: 60px;
  color: var(--p-go-ink);
  white-space: nowrap;
  cursor: pointer;
  border: none;
  border-radius: 16px;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 10px;
  font-size: 17px;
  font-weight: 800;
  display: flex;
}
.pua-go--sm {
  border-radius: 12px;
  height: 44px;
  font-size: 15px;
}
.pua-go--off {
  background: var(--p-s2);
  color: var(--p-ink-3);
  cursor: default;
}
.pua-go--danger {
  background: var(--p-bad);
  color: #fff;
}
.pua-pair {
  gap: 12px;
  display: flex;
}
.pua-sec {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  height: 60px;
  color: var(--p-ink);
  white-space: nowrap;
  cursor: pointer;
  border-radius: 16px;
  flex: none;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
}
.pua-sec--sm {
  border-radius: 12px;
  height: 44px;
}
.pua-sec--wide {
  flex: 1;
}
.pua-pair > .pua-go {
  white-space: nowrap;
  flex: 1 1 0;
  min-width: 0;
}
.pua-pair > .pua-sec:not(.pua-sec--sq):not(.pua-sec--wide) {
  white-space: nowrap;
  flex: none;
}
.pua-sec--sq {
  flex: none;
  width: 60px;
  padding: 0;
}
.pua-sec--danger {
  color: var(--p-bad);
}
.pua-link {
  min-height: 44px;
  color: var(--p-blue);
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  padding: 0;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
}
.pua-ev {
  border-bottom: 1px solid var(--p-line);
  align-items: center;
  gap: 12px;
  min-height: 56px;
  display: flex;
}
.pua-ev > svg {
  color: var(--p-ink-2);
  flex: none;
}
.pua-ev__t {
  width: 44px;
  color: var(--p-ink-2);
  flex: none;
  font-size: 13px;
  font-weight: 700;
}
.pua-ev__b {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.pua-ev__b b {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  line-height: 20px;
  overflow: hidden;
}
.pua-ev__b small {
  color: var(--p-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 18px;
  overflow: hidden;
}
.pua-ev--ok > svg,
.pua-ev--ok .pua-ev__t {
  color: var(--p-ok);
}
.pua-ev--live > svg,
.pua-ev--live .pua-ev__t {
  color: var(--p-blue);
}
.pua-ev--done {
  opacity: 0.6;
}
.pua-ev__do,
.pua-ev__ghost {
  cursor: pointer;
  border-radius: 12px;
  flex: none;
  min-width: 72px;
  height: 44px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 800;
}
.pua-ev__do {
  background: var(--p-go);
  color: var(--p-go-ink);
  border: none;
}
.pua-ev__ghost {
  border: 1px solid var(--p-line);
  color: var(--p-ink);
  background: 0 0;
}
.pua-facts {
  margin: 16px var(--p-g) 0;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  display: grid;
}
.pua-facts > span {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 12px;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 12px;
  display: flex;
}
.pua-facts small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.pua-facts b {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 17px;
  line-height: 24px;
  overflow: hidden;
}
.pua-field {
  margin: 16px var(--p-g) 0;
  flex-direction: column;
  gap: 8px;
  display: flex;
}
.pua-field > label {
  color: var(--p-ink-2);
  font-size: 13px;
  font-weight: 700;
}
.pua-input {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  height: 52px;
  color: var(--p-ink);
  box-sizing: border-box;
  border-radius: 12px;
  align-items: center;
  gap: 8px;
  padding: 0 8px 0 16px;
  font-size: 15px;
  display: flex;
}
.pua-input > span {
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  overflow: hidden;
}
.pua-input--empty > span {
  color: var(--p-ink-3);
}
.pua-input--focus {
  border-color: var(--p-blue);
  box-shadow: 0 0 0 1px var(--p-blue);
}
.pua-input--bad {
  border-color: var(--p-bad);
  box-shadow: 0 0 0 1px var(--p-bad);
}
.pua-input > svg {
  color: var(--p-ink-3);
  flex: none;
}
.pua-err {
  color: var(--p-bad);
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
}
.pua-scrim {
  z-index: 20;
  background: var(--p-scrim);
  position: absolute;
  inset: 0;
}
.pua-sheet {
  z-index: 21;
  border-top: 1px solid var(--p-line);
  background: var(--p-bg);
  border-radius: 24px 24px 0 0;
  flex-direction: column;
  padding: 8px 0 34px;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.pua-sheet:before {
  content: '';
  background: var(--p-line);
  border-radius: 2px;
  align-self: center;
  width: 40px;
  height: 4px;
  margin-bottom: 8px;
}
.pua-sheet__h {
  padding: 8px var(--p-g) 0;
  align-items: flex-start;
  gap: 12px;
  display: flex;
}
.pua-sheet__t {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding-top: 4px;
  display: flex;
}
.pua-sheet__t b {
  font-size: 22px;
  font-weight: 800;
  line-height: 28px;
}
.pua-sheet__t small {
  color: var(--p-ink-2);
  margin-top: 4px;
  font-size: 13px;
  line-height: 18px;
}
.pua-sheet .pua-card {
  border: none;
  border-top: 1px solid var(--p-line);
  background: 0 0;
  border-radius: 0;
  margin-top: 16px;
}
.pua-sheet .pua-card > .pua-row,
.pua-sheet .pua-card > .pua-opt {
  padding-left: 0;
  padding-right: 0;
}
.pua-opt {
  border-bottom: 1px solid var(--p-line);
  box-sizing: border-box;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 8px 16px;
  display: flex;
}
.pua-opt:last-child {
  border-bottom: none;
}
.pua-radio {
  border: 2px solid var(--p-ink-3);
  box-sizing: border-box;
  border-radius: 50%;
  flex: none;
  width: 22px;
  height: 22px;
  position: relative;
}
.pua-opt.on .pua-radio {
  border-color: var(--p-go);
}
.pua-opt.on .pua-radio:after {
  content: '';
  background: var(--p-go);
  border-radius: 50%;
  position: absolute;
  inset: 3px;
}
.pua-dock {
  z-index: 10;
  left: var(--p-g);
  right: var(--p-g);
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 20px;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 4px;
  display: grid;
  position: absolute;
  bottom: 26px;
}
.pua-dock button {
  height: 44px;
  color: var(--p-ink-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 16px;
  justify-content: center;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  position: relative;
}
.pua-dock button.on {
  background: var(--p-s2);
  color: var(--p-ink);
}
.pua-dock i {
  background: var(--p-blue);
  min-width: 18px;
  height: 18px;
  color: var(--p-bg);
  border-radius: 9px;
  padding: 0 5px;
  font-size: 12px;
  font-style: normal;
  font-weight: 800;
  line-height: 18px;
}
.pua-map {
  --c-route: #3f7fe8;
  --c-route-done: #4a5b80;
  --c-pin: #ff6400;
  --c-success: #80bf00;
}
.pua-map .map__num {
  display: none;
}
.pua-bar {
  background: var(--p-s2);
  border-radius: 4px;
  height: 8px;
  position: relative;
  overflow: hidden;
}
.pua-bar > i {
  background: var(--p-ok);
  border-radius: 4px;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
}
</style>
