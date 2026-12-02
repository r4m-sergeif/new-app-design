<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { formatTimeWindow, parseClockToMinutes } from '@/modules/utils/map-projection-and-time'
import WfoShell from '@/components/concepts/wayfinding/WfoShell.vue'
import type { WfoCellState } from '@/types/wayfinding'

interface NavigationApp {
  label: string
  hint: string
  icon: string
  on?: boolean
}

const props = defineProps<{
  screen?: string
}>()
const currentStop = demoDestinations[currentStopIndex]
const previousStop = demoDestinations[2]
const firstStop = demoDestinations[0]
const pendingStatuses = demoDestinations.map(() => `pending`)
const statuses = demoDestinations.map((_, index) => (index < currentStopIndex ? `completed` : `pending`))
const plannedCells = demoDestinations.map((): WfoCellState => 0)
const progressCells = demoDestinations.map((_, index) => +(index < currentStopIndex) as WfoCellState)
const planCells = computed<WfoCellState[]>(() =>
  props.screen === `settings` ? [2, 0, 0, 0] : props.screen === `review` ? [1, 1, 2, 0] : [1, 2, 0, 0],
)
const clockTime = computed(
  () =>
    (
      {
        empty: `8:32`,
        settings: `8:33`,
        address: `8:36`,
        dest: `8:37`,
        review: `8:52`,
        planned: `8:55`,
        day: `9:48`,
        ended: `9:53`,
        endedmore: `9:53`,
      } as Record<string, string>
    )[props.screen] ?? `9:50`,
)
const addMinutesToClock = (clock: string, minutes: number) => {
  const total = parseClockToMinutes(clock) + minutes
  return `${((Math.floor(total / 60) + 11) % 12) + 1}:${String(total % 60).padStart(2, `0`)}`
}
const lateStops = demoDestinations.slice(currentStopIndex, 6).map((destination, index) => ({
  ...destination,
  now: index === 0,
  late: addMinutesToClock(destination.eta, 12),
}))
const weekDays: [string, number][] = [
  [`S`, 8],
  [`M`, 9],
  [`T`, 10],
  [`W`, 11],
  [`T`, 12],
  [`F`, 13],
  [`S`, 14],
]
const navigationApps: NavigationApp[] = [
  {
    label: `Route4Me Navigation`,
    hint: `Recommended for routes`,
    icon: `navigate`,
    on: true,
  },
  {
    label: `Maps`,
    hint: `Opens the phone map app`,
    icon: `map`,
  },
  {
    label: `Waze`,
    hint: `Live traffic from drivers`,
    icon: `navigate`,
  },
  {
    label: `HERE WeGo`,
    hint: `Works offline`,
    icon: `map`,
  },
  {
    label: `Uber`,
    hint: `Opens in Uber`,
    icon: `locate`,
  },
  {
    label: `CoPilot GPS`,
    hint: `Truck-safe routes`,
    icon: `route`,
  },
]
</script>

<template>
  <WfoShell v-if="screen === `empty`" :time="clockTime" crumb="Thursday, Nov 12" :back="false" cells="none" menu>
    <template #right>
      <button class="wfo-top__btn" type="button" aria-label="Search routes">
        <Icon name="search" :size="22" />
      </button>
    </template>
    <template #default>
      <div class="wfo-week">
        <button v-for="[weekday, date] in weekDays" :key="date" type="button" :class="{ on: date === 12 }">
          <span>{{ weekday }}</span>
          <b>{{ date }}</b>
          <i></i>
        </button>
      </div>
      <section class="wfo-body">
        <p class="wfo-kicker">November 2026 · no routes today</p>
        <h1 class="wfo-verb">Nothing<br />planned.</h1>
        <p class="wfo-sub">Routes were not scheduled or have expired and were removed.</p>
      </section>
      <div class="wfo-strip wr-empty">
        <MapView class="wfo-strip__map" :statuses="pendingStatuses" bare />
        <span class="wr-empty__icon">
          <Icon name="calendar" :size="28" />
        </span>
      </div>
      <footer class="wfo-foot">
        <button class="wfo-go wfo-go--wide" type="button"><Icon name="plus" :size="20" :stroke="2.6" /> Plan new route</button>
      </footer>
    </template>
  </WfoShell>
  <WfoShell v-else-if="screen === `settings`" :time="clockTime" crumb="New route" :cells="planCells">
    <section class="wfo-body">
      <p class="wfo-kicker">Plan a route</p>
      <h1 class="wfo-verb wfo-verb--mid">Set up<br />the route.</h1>
      <div class="wr-fields">
        <div class="wfo-field">
          <span class="wfo-field__t"><small>Route name</small>Route 0001</span>
          <Icon name="edit" :size="18" />
        </div>
        <div class="wr-two">
          <button class="wfo-field" type="button">
            <Icon name="calendar" :size="18" />
            <span class="wfo-field__t"><small>Start date</small>Thu, Nov 12</span>
          </button>
          <button class="wfo-field" type="button">
            <Icon name="clock" :size="18" />
            <span class="wfo-field__t"><small>Start time</small>9:00 AM</span>
          </button>
        </div>
      </div>
      <div class="wfo-rows wr-gap">
        <div class="wfo-row">
          <Icon name="route" :size="22" />
          <span class="wfo-row__t">Optimize the order<small>Reorder destinations for the shortest drive</small></span>
          <span class="wfo-toggle on"></span>
        </div>
        <button class="wfo-row" type="button">
          <Icon name="flag" :size="22" />
          <span class="wfo-row__t">Route end<small>End anywhere</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <div class="wfo-row">
          <Icon name="layers" :size="22" />
          <span class="wfo-row__t">Split into several routes<small>May divide it into smaller routes</small></span>
          <span class="wfo-toggle"></span>
        </div>
      </div>
    </section>
    <footer class="wfo-foot">
      <button class="wfo-go wfo-go--wide" type="button">Continue <Icon name="chevron-right" :size="20" :stroke="2.6" /></button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `address`" :time="clockTime" crumb="New route" :cells="planCells">
    <section class="wfo-body">
      <p class="wfo-kicker">Route 0001 · no destinations yet</p>
      <h1 class="wfo-verb wfo-verb--mid">Add a destination.</h1>
      <div class="wfo-field wfo-field--focus wr-gap">
        <Icon name="search" :size="20" />
        <span class="wfo-field__t">
          <span>350 5th Ave<i class="wfo-caret"></i></span>
        </span>
        <button class="wfo-field__btn" type="button" aria-label="Say the address">
          <Icon name="mic" :size="20" />
        </button>
        <button class="wfo-field__btn" type="button" aria-label="Scan the address">
          <Icon name="camera" :size="20" />
        </button>
      </div>
      <div class="wfo-rows wr-gap">
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="pin" :size="20" />
          </span>
          <span class="wfo-row__t">Empire State Building<small>350 5th Ave, New York, NY 10118</small></span>
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="pin" :size="20" />
          </span>
          <span class="wfo-row__t">350 5th Ave<small>Brooklyn, NY 11215</small></span>
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="locate" :size="20" />
          </span>
          <span class="wfo-row__t">Current location<small>W 33rd St, New York</small></span>
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="export" :size="20" />
          </span>
          <span class="wfo-row__t">Import addresses<small>CSV, XLS, Drive, Dropbox</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
      </div>
    </section>
    <div class="wfo-strip">
      <MapView class="wfo-strip__map" :statuses="pendingStatuses" bare />
      <span class="wfo-strip__tag">Long-press the map to drop a destination</span>
    </div>
  </WfoShell>
  <WfoShell v-else-if="screen === `dest`" :time="clockTime" crumb="New route" :cells="planCells">
    <template #right>
      <button class="wfo-top__btn" type="button" aria-label="Destination actions">
        <Icon name="more" :size="24" />
      </button>
    </template>
    <template #default>
      <section class="wfo-body">
        <p class="wfo-kicker">Destination added · Delivery</p>
        <h1 class="wfo-addr">{{ firstStop.street }}</h1>
        <p class="wfo-sub">{{ firstStop.city }}</p>
      </section>
      <div class="wfo-strip">
        <MapView class="wfo-strip__map" :statuses="pendingStatuses" :focus="[demoDepot, firstStop]" :pad="40" dots />
      </div>
      <section class="wfo-body wfo-body--tight">
        <div class="wfo-rows">
          <button class="wfo-row" type="button">
            <Icon name="home" :size="20" />
            <span class="wfo-row__t">Address 2</span>
            <span class="wr-add"><Icon name="plus" :size="16" :stroke="2.6" />Add</span>
          </button>
          <button class="wfo-row" type="button">
            <Icon name="note" :size="20" />
            <span class="wfo-row__t">Alias</span>
            <span class="wr-add"><Icon name="plus" :size="16" :stroke="2.6" />Add</span>
          </button>
          <button class="wfo-row" type="button">
            <Icon name="phone" :size="20" />
            <span class="wfo-row__t">Phone number</span>
            <span class="wr-add"><Icon name="plus" :size="16" :stroke="2.6" />Add</span>
          </button>
          <button class="wfo-row" type="button">
            <Icon name="box" :size="20" />
            <span class="wfo-row__t">Service category</span>
            <span class="wfo-row__v">Delivery</span>
            <Icon class="wfo-row__end" name="chevron-down" :size="18" />
          </button>
          <button class="wfo-row" type="button">
            <Icon name="timer" :size="20" />
            <span class="wfo-row__t">Service time</span>
            <span class="wfo-row__v">5 min</span>
            <Icon class="wfo-row__end" name="chevron-right" :size="18" />
          </button>
        </div>
      </section>
      <footer class="wfo-foot wfo-foot--row">
        <button class="wfo-ghost" type="button">Go to route</button>
        <button class="wfo-go" type="button"><Icon name="plus" :size="20" :stroke="2.6" /> Next destination</button>
      </footer>
    </template>
  </WfoShell>
  <WfoShell v-else-if="screen === `review`" :time="clockTime" crumb="New route" :cells="planCells">
    <template #right>
      <button class="wfo-top__btn" type="button" aria-label="Search destinations">
        <Icon name="search" :size="22" />
      </button>
    </template>
    <template #default>
      <section class="wfo-body">
        <p class="wfo-kicker">Route 0001 · starts 9:00 AM · not optimized</p>
        <h1 class="wfo-verb wfo-verb--mid">Review<br />15 destinations.</h1>
      </section>
      <section class="wfo-body wfo-body--tight wfo-grow">
        <div class="wfo-path">
          <div class="wfo-path__stop home">
            <span class="wfo-path__t">Start · depot<small>{{ demoDepot.street }}, {{ demoDepot.city }}</small></span>
          </div>
          <button v-for="destination in demoDestinations.slice(0, 8)" :key="destination.id" class="wfo-path__stop" type="button">
            <span class="wfo-path__t">{{ destination.street }}<small>{{ destination.customer }}</small></span>
            <span class="wfo-chip">Delivery</span>
            <span class="wfo-path__more">
              <Icon name="more" :size="20" />
            </span>
          </button>
        </div>
      </section>
      <footer class="wfo-foot">
        <div class="wfo-slide">
          <span class="wfo-slide__knob">
            <Icon name="route" :size="26" :stroke="2.4" />
          </span>
          <span class="wfo-slide__label">Slide to plan<small>Finds the fastest order</small></span>
          <button class="wfo-slide__tap" type="button">Tap</button>
        </div>
      </footer>
    </template>
  </WfoShell>
  <WfoShell v-else-if="screen === `planned`" :time="clockTime" crumb="Route 0001" :cells="plannedCells" menu>
    <section class="wfo-body">
      <p class="wfo-kicker">Planned · Thursday, 9:00 AM start</p>
      <h1 class="wfo-verb">Ready<br />to go.</h1>
      <dl class="wfo-facts">
        <div>
          <dt>Duration</dt>
          <dd>3h 40m</dd>
        </div>
        <div>
          <dt>Distance</dt>
          <dd>17 mi</dd>
        </div>
        <div>
          <dt>Destinations</dt>
          <dd>15</dd>
        </div>
      </dl>
    </section>
    <div class="wfo-strip wr-tall">
      <MapView class="wfo-strip__map" :statuses="pendingStatuses" :pad="24" dots />
      <div class="wfo-strip__btns">
        <button class="wfo-round wfo-round--float" type="button" aria-label="Show my location">
          <Icon name="locate" :size="20" />
        </button>
      </div>
      <span class="wfo-strip__tag">First: {{ firstStop.street }} · {{ formatTimeWindow(firstStop.window) }}</span>
    </div>
    <section class="wfo-body wfo-body--tight">
      <div class="wfo-links">
        <button class="wfo-link" type="button"><Icon name="list" :size="20" /> All destinations</button>
        <button class="wfo-link" type="button"><Icon name="info" :size="20" /> Details</button>
        <button class="wfo-link wfo-link--end" type="button"><Icon name="more" :size="20" /> More</button>
      </div>
    </section>
    <footer class="wfo-foot">
      <div class="wfo-slide">
        <span class="wfo-slide__knob">
          <Icon name="chevron-right" :size="28" :stroke="3" />
        </span>
        <span class="wfo-slide__label">Slide to start</span>
        <button class="wfo-slide__tap" type="button">Tap</button>
      </div>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `day`" :time="clockTime" crumb="Thursday, Nov 12" :back="false" cells="none" menu>
    <template #right>
      <button class="wfo-top__btn" type="button" aria-label="Search routes">
        <Icon name="search" :size="22" />
      </button>
    </template>
    <template #default>
      <div class="wfo-week">
        <button v-for="[weekday, date] in weekDays" :key="date" type="button" :class="{ on: date === 12 }">
          <span>{{ weekday }}</span>
          <b>{{ date }}</b>
          <i :class="{ has: date === 12 || date === 13 }"></i>
        </button>
      </div>
      <section class="wfo-body">
        <p class="wfo-kicker">November 2026 · 1 route today</p>
        <h1 class="wfo-verb wfo-verb--mid">Pick up where<br />you left off.</h1>
        <article class="wr-card">
          <div class="wr-card__top">
            <span class="wfo-chip wfo-chip--now">Current</span>
            <span class="wr-card__exp">Expires in 7 days</span>
            <button class="wfo-round wfo-round--glass" type="button" aria-label="Route details">
              <Icon name="info" :size="20" />
            </button>
            <button class="wfo-round wfo-round--glass" type="button" aria-label="Route actions">
              <Icon name="more" :size="20" />
            </button>
          </div>
          <span class="wr-card__v">Route 0001</span>
          <span class="wr-card__m">Planned start 9:00 AM · 3 of 15 done</span>
          <div class="wr-card__cells">
            <i v-for="cell in 15" :key="cell" :class="{ on: cell <= 3 }"></i>
          </div>
          <dl class="wr-card__facts">
            <div>
              <dt>Duration</dt>
              <dd>3h 40m</dd>
            </div>
            <div>
              <dt>Distance</dt>
              <dd>17 mi</dd>
            </div>
            <div>
              <dt>Destinations</dt>
              <dd>15</dd>
            </div>
          </dl>
        </article>
        <button class="wfo-note wfo-note--info wr-sub" type="button">
          <Icon name="star" :size="18" />
          <span>Plan ends in 7 days · Subscribe</span>
          <Icon name="chevron-right" :size="18" />
        </button>
      </section>
      <footer class="wfo-foot wfo-foot--stack">
        <button class="wfo-link wr-center" type="button"><Icon name="plus" :size="20" /> Plan new route</button>
        <div class="wfo-slide">
          <span class="wfo-slide__knob">
            <Icon name="chevron-right" :size="28" :stroke="3" />
          </span>
          <span class="wfo-slide__label">Slide to resume</span>
          <button class="wfo-slide__tap" type="button">Tap</button>
        </div>
      </footer>
    </template>
  </WfoShell>
  <WfoShell v-else-if="screen === `route`" :time="clockTime" crumb="Route 0001" menu>
    <section class="wfo-body">
      <p class="wfo-kicker">Finish about 12:40 PM · on plan</p>
      <h1 class="wfo-verb">Keep<br />going.</h1>
      <dl class="wfo-facts">
        <div>
          <dt>Done</dt>
          <dd>3</dd>
        </div>
        <div>
          <dt>Left</dt>
          <dd>12</dd>
        </div>
        <div>
          <dt>Back by</dt>
          <dd>12:40</dd>
        </div>
      </dl>
    </section>
    <div class="wfo-strip wr-tall">
      <MapView class="wfo-strip__map" :statuses="statuses" :current="currentStopIndex" started :pad="24" dots />
      <div class="wfo-strip__btns">
        <button class="wfo-round wfo-round--float" type="button" aria-label="Show my location">
          <Icon name="locate" :size="20" />
        </button>
      </div>
      <span class="wfo-strip__tag">Now: {{ currentStop.street }}</span>
    </div>
    <section class="wfo-body wfo-body--tight">
      <div class="wfo-links">
        <button class="wfo-link" type="button"><Icon name="list" :size="20" /> All destinations</button>
        <button class="wfo-link" type="button"><Icon name="info" :size="20" /> Details</button>
        <button class="wfo-link wfo-link--end" type="button"><Icon name="more" :size="20" /> More</button>
      </div>
    </section>
    <footer class="wfo-foot">
      <div class="wfo-slide">
        <span class="wfo-slide__knob">
          <Icon name="navigate" :size="24" :stroke="2.4" />
        </span>
        <span class="wfo-slide__label">Slide to navigate<small>to {{ currentStop.street }} · ETA 9:55</small></span>
        <button class="wfo-slide__tap" type="button">Tap</button>
      </div>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `late`" :time="clockTime" crumb="Route 0001" menu>
    <section class="wfo-body">
      <p class="wfo-kicker wfo-bad">Finish about 12:52 PM · +12 min</p>
      <h1 class="wfo-verb">Running<br />late.</h1>
      <dl class="wfo-facts">
        <div>
          <dt>Done</dt>
          <dd>3</dd>
        </div>
        <div>
          <dt>Left</dt>
          <dd>12</dd>
        </div>
        <div>
          <dt>Back by</dt>
          <dd class="wfo-bad">12:52</dd>
        </div>
      </dl>
    </section>
    <section class="wfo-body wfo-body--tight">
      <div class="wfo-path">
        <button v-for="stop in lateStops" :key="stop.id" class="wfo-path__stop" :class="{ now: stop.now }" type="button">
          <span class="wfo-path__t">{{ stop.street }}<small>{{ stop.now ? `Now · ` : `` }}planned {{ stop.eta }}</small></span>
          <span class="wr-eta">
            <b>{{ stop.late }}</b>
            <span class="wfo-chip wfo-chip--late">+12 min</span>
          </span>
        </button>
      </div>
    </section>
    <section class="wfo-body wfo-body--tight">
      <div class="wfo-links">
        <button class="wfo-link" type="button"><Icon name="list" :size="20" /> All destinations</button>
        <button class="wfo-link" type="button"><Icon name="info" :size="20" /> Details</button>
        <button class="wfo-link wfo-link--end" type="button"><Icon name="more" :size="20" /> More</button>
      </div>
    </section>
    <footer class="wfo-foot">
      <div class="wfo-slide">
        <span class="wfo-slide__knob">
          <Icon name="navigate" :size="24" :stroke="2.4" />
        </span>
        <span class="wfo-slide__label">Slide to navigate<small>to {{ currentStop.street }} · {{ lateStops[0].late }}</small></span>
        <button class="wfo-slide__tap" type="button">Tap</button>
      </div>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `stop`" :time="clockTime" :crumb="currentStop.street">
    <template #right>
      <button class="wfo-top__btn" type="button" aria-label="Destination actions">
        <Icon name="more" :size="24" />
      </button>
    </template>
    <template #default>
      <section class="wfo-body">
        <p class="wfo-kicker">ETA 9:55 · 5 min early · window {{ formatTimeWindow(currentStop.window) }}</p>
        <p class="wfo-verb-s">Drive to</p>
        <h1 class="wfo-addr">{{ currentStop.street }}</h1>
        <p class="wfo-sub">{{ currentStop.city }} · {{ currentStop.customer }}</p>
        <dl class="wfo-facts">
          <div>
            <dt>ETA</dt>
            <dd>9:55</dd>
          </div>
          <div>
            <dt>Service</dt>
            <dd>5 <small>min</small></dd>
          </div>
          <div>
            <dt>Pieces</dt>
            <dd>{{ currentStop.pieces }}</dd>
          </div>
        </dl>
      </section>
      <div class="wfo-strip wr-tall">
        <StreetView />
        <div class="wr-seg">
          <button class="on" type="button"><Icon name="image" :size="16" /> Street</button>
          <button type="button"><Icon name="map" :size="16" /> Map</button>
        </div>
      </div>
      <section class="wfo-body wfo-body--tight">
        <div class="wfo-links">
          <button class="wfo-link" type="button"><Icon name="info" :size="20" /> Destination info</button>
          <button class="wfo-link" type="button"><Icon name="phone" :size="20" /> Call</button>
          <button class="wfo-link wfo-link--end" type="button"><Icon name="more" :size="20" /> More</button>
        </div>
      </section>
      <footer class="wfo-foot">
        <div class="wfo-slide">
          <span class="wfo-slide__knob">
            <Icon name="navigate" :size="24" :stroke="2.4" />
          </span>
          <span class="wfo-slide__label">Slide to navigate</span>
          <button class="wfo-slide__tap" type="button">Tap</button>
        </div>
      </footer>
    </template>
  </WfoShell>
  <WfoShell v-else-if="screen === `picker`" :time="clockTime" :crumb="currentStop.street">
    <section class="wfo-body">
      <p class="wfo-kicker">Drive to {{ currentStop.street }} · 0.6 mi</p>
      <h1 class="wfo-verb wfo-verb--mid">Navigate with…</h1>
      <div class="wfo-rows wr-gap">
        <button v-for="app in navigationApps" :key="app.label" class="wfo-row" type="button">
          <span class="wfo-ico" :class="{ 'wfo-ico--go': `on` in app }">
            <Icon :name="app.icon" :size="20" />
          </span>
          <span class="wfo-row__t">{{ app.label }}<small>{{ app.hint }}</small></span>
          <span class="wr-radio" :class="{ on: `on` in app }">
            <Icon v-if="`on` in app" name="check" :size="14" :stroke="3" />
          </span>
        </button>
      </div>
      <div class="wfo-row wr-remember">
        <span class="wfo-row__t">Remember my choice<small>Skip this step next time</small></span>
        <span class="wfo-toggle"></span>
      </div>
    </section>
    <footer class="wfo-foot">
      <div class="wfo-slide">
        <span class="wfo-slide__knob">
          <Icon name="navigate" :size="24" :stroke="2.4" />
        </span>
        <span class="wfo-slide__label">Slide to drive</span>
        <button class="wfo-slide__tap" type="button">Tap</button>
      </div>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `actions`" :time="clockTime" crumb="Route 0001">
    <div class="wfo-levels">
      <button class="wfo-lvl wfo-lvl--far" type="button">
        <span class="wfo-lvl__k">Day</span>
        <span class="wfo-lvl__v">Thursday, Nov 12</span>
      </button>
      <button class="wfo-lvl wfo-lvl--here" type="button">
        <span class="wfo-lvl__k">Route</span>
        <span class="wfo-lvl__v">Route 0001</span>
        <span class="wfo-lvl__m">3 of 15 done · finish about 12:40 PM · on plan</span>
      </button>
    </div>
    <section class="wfo-body wfo-body--tight">
      <div class="wfo-rows">
        <button class="wfo-row" type="button">
          <Icon name="search" :size="22" />
          <span class="wfo-row__t">Search in route<small>Find a destination by address or name</small></span>
        </button>
        <button class="wfo-row" type="button">
          <Icon name="refresh" :size="22" />
          <span class="wfo-row__t">Refresh route<small>Get the latest from dispatch</small></span>
        </button>
        <button class="wfo-row" type="button">
          <Icon name="edit" :size="22" />
          <span class="wfo-row__t">Edit route<small>Add, remove or reorder destinations</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row" type="button">
          <Icon name="copy" :size="22" />
          <span class="wfo-row__t">Duplicate route</span>
        </button>
        <button class="wfo-row" type="button">
          <Icon name="export" :size="22" />
          <span class="wfo-row__t">Export route<small>CSV or PDF</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row" type="button">
          <Icon name="plus" :size="22" />
          <span class="wfo-row__t">Plan new route</span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row wfo-row--danger" type="button">
          <Icon name="flag" :size="22" />
          <span class="wfo-row__t">Finish route<small>12 destinations still pending</small></span>
        </button>
      </div>
    </section>
  </WfoShell>
  <WfoShell v-else-if="screen === `stopactions`" :time="clockTime" :crumb="currentStop.street">
    <div class="wfo-levels">
      <button class="wfo-lvl wfo-lvl--far" type="button">
        <span class="wfo-lvl__k">Day</span>
        <span class="wfo-lvl__v">Thursday, Nov 12</span>
      </button>
      <button class="wfo-lvl wfo-lvl--near" type="button">
        <span class="wfo-lvl__k">Route</span>
        <span class="wfo-lvl__v">Route 0001</span>
      </button>
      <button class="wfo-lvl wfo-lvl--here" type="button">
        <span class="wfo-lvl__k">Next destination</span>
        <span class="wfo-lvl__v">{{ currentStop.street }}</span>
        <span class="wfo-lvl__m">{{ currentStop.customer }} · ETA 9:55 · {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece` : ` pieces` }}</span>
      </button>
    </div>
    <section class="wfo-body wfo-body--tight">
      <div class="wfo-rows">
        <button class="wfo-row" type="button">
          <Icon name="navigate" :size="22" />
          <span class="wfo-row__t">Navigate<small>0.6 mi · 5 min</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row" type="button">
          <Icon name="flag" :size="22" />
          <span class="wfo-row__t">I've arrived<small>Open the tasks for this destination</small></span>
        </button>
        <button class="wfo-row" type="button">
          <Icon name="share" :size="22" />
          <span class="wfo-row__t">Share ETA<small>Text the arrival time to {{ currentStop.customer }}</small></span>
        </button>
        <button class="wfo-row" type="button">
          <Icon name="note" :size="22" />
          <span class="wfo-row__t">Add note<small>Visible to dispatch and reports</small></span>
        </button>
        <button class="wfo-row" type="button">
          <Icon name="scan" :size="22" />
          <span class="wfo-row__t">Scan label code<small>Match a package to this destination</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
      </div>
    </section>
  </WfoShell>
  <WfoShell v-else-if="screen === `finish`" :time="clockTime" crumb="Route 0001">
    <section class="wfo-body">
      <p class="wfo-kicker">3 of 15 done · 12 pending</p>
      <h1 class="wfo-verb">Finish<br />the route?</h1>
      <dl class="wfo-facts">
        <div>
          <dt>Delivered</dt>
          <dd>3</dd>
        </div>
        <div>
          <dt>Pending</dt>
          <dd>12</dd>
        </div>
        <div>
          <dt>Planned end</dt>
          <dd>12:40</dd>
        </div>
      </dl>
      <p class="wfo-note wfo-note--bad"><Icon name="alert" :size="18" /> The 12 destinations left stay pending. You can reopen the route later today and pick up where you stopped.</p>
    </section>
    <section class="wfo-body wfo-body--tight wfo-grow">
      <div class="wfo-path">
        <div class="wfo-path__stop done">
          <span class="wfo-path__t">{{ previousStop.street }}<small>Delivered 9:41 AM</small></span>
        </div>
        <div class="wfo-path__stop now">
          <span class="wfo-path__t">{{ currentStop.street }}<small>Next · pending</small></span>
        </div>
        <div v-for="destination in demoDestinations.slice(4, 7)" :key="destination.id" class="wfo-path__stop">
          <span class="wfo-path__t">{{ destination.street }}<small>Pending</small></span>
        </div>
      </div>
    </section>
    <footer class="wfo-foot wfo-foot--stack">
      <button class="wfo-ghost wfo-go--wide" type="button">Keep driving</button>
      <button class="wfo-go wfo-danger wfo-go--wide" type="button"><Icon name="flag" :size="20" :stroke="2.4" /> Finish route</button>
    </footer>
  </WfoShell>
  <WfoShell v-else :time="clockTime" crumb="Route 0001" :cells="progressCells" menu>
    <template #default>
      <section class="wfo-body">
        <p class="wfo-kicker"><span class="wfo-chip wfo-chip--navy">Route ended</span> Finished 9:52 AM · early</p>
        <h1 class="wfo-verb">Route<br />finished.</h1>
        <dl class="wfo-facts">
          <div>
            <dt>Delivered</dt>
            <dd>3</dd>
          </div>
          <div>
            <dt>Pending</dt>
            <dd>12</dd>
          </div>
          <div>
            <dt>Driven</dt>
            <dd>4.2 <small>mi</small></dd>
          </div>
        </dl>
      </section>
      <div class="wfo-strip">
        <MapView class="wfo-strip__map" :statuses="statuses" :current="-1" started :pad="20" dots />
      </div>
      <section class="wfo-body wfo-body--tight">
        <div class="wfo-rows">
          <button class="wfo-row" type="button">
            <Icon name="info" :size="22" />
            <span class="wfo-row__t">Route details<small>Distance, time, utilization, cost</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
          <button class="wfo-row" type="button">
            <Icon name="list" :size="22" />
            <span class="wfo-row__t">All destinations<small>3 delivered · 12 pending · notes</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
          <button class="wfo-row" type="button">
            <Icon name="more" :size="22" />
            <span class="wfo-row__t">More<small>Search, duplicate, export or reopen</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
        </div>
      </section>
      <footer class="wfo-foot">
        <button class="wfo-go wfo-go--wide" type="button">Back to My Routes</button>
      </footer>
    </template>
    <template v-if="screen === `endedmore`" #over>
      <div class="wfo-scrim"></div>
      <section class="wfo-sheet">
        <span class="wfo-sheet__grab"></span>
        <p class="wfo-kicker">Route 0001 · ended 9:52 AM</p>
        <h2 class="wfo-verb wfo-verb--mid">Route actions.</h2>
        <div class="wfo-rows wr-gap">
          <button class="wfo-row" type="button">
            <Icon name="search" :size="22" />
            <span class="wfo-row__t">Search in route<small>Find a destination by address or name</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
          <button class="wfo-row" type="button">
            <Icon name="copy" :size="22" />
            <span class="wfo-row__t">Duplicate route<small>Same 15 destinations as a new route</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
          <button class="wfo-row" type="button">
            <Icon name="export" :size="22" />
            <span class="wfo-row__t">Export route<small>CSV or PDF</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
          <button class="wfo-row" type="button">
            <Icon name="plus" :size="22" />
            <span class="wfo-row__t">Plan new route</span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
          <button class="wfo-row wfo-row--danger" type="button">
            <Icon name="refresh" :size="22" />
            <span class="wfo-row__t">Reopen route<small>12 pending destinations come back</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
        </div>
      </section>
    </template>
  </WfoShell>
</template>

<style scoped>
.wr-gap {
  margin-top: 16px;
}
.wr-eta {
  font-variant-numeric: tabular-nums;
  flex-direction: column;
  flex: none;
  align-items: flex-end;
  gap: 2px;
  font-size: 15px;
  display: flex;
}
.wr-fields {
  flex-direction: column;
  gap: 8px;
  margin-top: 24px;
  display: flex;
}
.wr-two {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  display: grid;
}
.wr-two .wfo-field {
  text-align: left;
  cursor: pointer;
  border: none;
}
.wr-tall {
  height: 180px;
}
.wr-empty {
  height: 220px;
}
.wr-nowrap {
  white-space: nowrap;
}
.wr-two .wfo-field {
  gap: 8px;
  padding: 8px 12px;
}
.wr-two .wfo-field__t {
  white-space: nowrap;
}
.wr-empty__icon {
  background: var(--w-paper);
  width: 64px;
  height: 64px;
  color: var(--w-ink-3);
  border-radius: 20px;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: absolute;
  top: calc(50% - 32px);
  left: calc(50% - 32px);
  box-shadow: 0 4px 14px #1e2b481f;
}
.wr-add {
  color: var(--w-navy);
  align-items: center;
  gap: 4px;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
}
.wr-card {
  background: var(--w-ink);
  color: #fff;
  border-radius: 20px;
  flex-direction: column;
  gap: 4px;
  margin-top: 16px;
  padding: 16px 20px 20px;
  display: flex;
}
.wr-card__top {
  align-items: center;
  gap: 8px;
  display: flex;
}
.wr-card__exp {
  color: #ffffffb3;
  flex: 1;
  font-size: 13px;
  font-weight: 600;
}
.wr-card__top .wfo-round {
  width: 44px;
  height: 44px;
}
.wr-card__v {
  margin-top: 4px;
  font-size: 28px;
  font-weight: 800;
  line-height: 34px;
}
.wr-card__m {
  color: #ffffffbf;
  font-size: 13px;
  line-height: 20px;
}
.wr-card__cells {
  grid-template-columns: repeat(15, 1fr);
  gap: 4px;
  margin-top: 8px;
  display: grid;
}
.wr-card__cells i {
  background: #ffffff2e;
  border-radius: 3px;
  height: 6px;
}
.wr-card__cells i.on {
  background: var(--w-go);
}
.wr-card__facts {
  grid-template-columns: repeat(3, 1fr);
  margin: 12px 0 0;
  display: grid;
}
.wr-card__facts dt {
  color: #ffffffa6;
  font-size: 12px;
  font-weight: 600;
}
.wr-card__facts dd {
  margin: 2px 0 0;
  font-size: 17px;
  font-weight: 800;
}
.wr-sub {
  text-align: left;
  width: 100%;
  min-height: 56px;
  color: var(--w-ink);
  cursor: pointer;
  border: none;
  align-items: center;
}
.wr-sub span {
  flex: 1;
}
.wr-center {
  align-self: center;
  margin: 0;
}
.wr-seg {
  background: #1e2b48cc;
  border-radius: 26px;
  padding: 4px;
  display: flex;
  position: absolute;
  top: 8px;
  right: 8px;
}
.wr-seg button {
  color: #fff;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 22px;
  align-items: center;
  gap: 6px;
  height: 44px;
  padding: 0 12px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
}
.wr-seg button.on {
  color: var(--w-ink);
  background: #fff;
}
.wr-radio {
  border: 2px solid var(--w-line);
  width: 24px;
  height: 24px;
  color: var(--w-go-ink);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wr-radio.on {
  border-color: var(--w-go);
  background: var(--w-go);
}
.wr-remember {
  background: var(--w-paper-2);
  border-bottom: none;
  border-radius: 16px;
  margin-top: 8px;
  padding: 8px 16px;
}
</style>
