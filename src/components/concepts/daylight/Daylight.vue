<script lang="ts">
const currentStopIndex = 3

/** Width of the map viewport (MAP_VIEWPORT_SIZE.w). */
const viewportWidth = 368
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { useInDarkScope } from '@/modules/theme/design-systems'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { DELIVERY_TASKS, currentDriver, demoDepot, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { createMapProjection, formatTimeWindow } from '@/modules/utils/map-projection-and-time'
import type { IconLabel, MapFraming, MapPoint, StopStatus } from '@/types/daylight'

type DaylightScreen = 'today' | 'route' | 'late' | 'stop' | 'nav' | 'arrive' | 'menu'

/** A floating label pinned to a point of the map. */
interface MapTag extends MapPoint {
  cap: string
  text: string
  warn: boolean
  side: 'left' | 'right'
}

const props = defineProps<{
  screen?: DaylightScreen
}>()
const isNight = useInDarkScope()
const clockTime = computed(() =>
  props.screen === `today` ? `8:40` : props.screen === `arrive` ? `9:56` : props.screen === `late` ? `10:02` : `9:50`,
)
const showsRouteProgress = computed(() => props.screen === `route` || props.screen === `late`)
const isLate = computed(() => props.screen === `late`)
const arrivalTasks = [`scan`, `photo`, `signature`, `note`].map((taskId) =>
  DELIVERY_TASKS.find((task) => task.id === taskId),
)
const routeStarted = computed(() => props.screen !== `today`)
const stopStatuses = computed(() =>
  demoDestinations.map(
    (destination, index): StopStatus =>
      routeStarted.value && index < currentStopIndex ? `completed` : `pending`,
  ),
)
const currentStop = demoDestinations[currentStopIndex]
const mapFraming = computed<MapFraming>(() =>
  props.screen === `stop` || props.screen === `arrive`
    ? {
        focus: [demoDestinations[2], currentStop, demoDestinations[4]],
        pad: 70,
        insetTop: 90,
        insetBottom: 420,
      }
    : props.screen === `nav`
      ? {
          focus: [
            {
              x: 262,
              y: 470,
            },
            currentStop,
          ],
          pad: 90,
          insetTop: 170,
          insetBottom: 150,
        }
      : props.screen === `today`
        ? {
            pad: 40,
            insetTop: 110,
            insetBottom: 270,
          }
        : {
            pad: 40,
            insetTop: 110,
            insetBottom: 220,
          },
)
const project = computed(() => createMapProjection(mapFraming.value))
const makeTag = (point: MapPoint, cap: string, text: string, warn = false): MapTag => ({
  x: point.x,
  y: point.y,
  cap,
  text,
  warn,
  side: point.x > viewportWidth * 0.55 ? `left` : `right`,
})
const mapTags = computed(() => {
  const toScreen = project.value
  return props.screen === `today`
    ? [
        makeTag(toScreen(demoDepot), `Start`, demoDepot.street),
        makeTag(toScreen(demoDestinations[5]), `Midday · 10:21`, demoDestinations[5].street),
        makeTag(toScreen(demoDestinations[9]), `Farthest · 11:17`, demoDestinations[9].street),
      ]
    : props.screen === `route`
      ? [makeTag(toScreen(demoDestinations[6]), `Later · 10:34`, demoDestinations[6].street)]
      : props.screen === `late`
        ? [makeTag(toScreen(demoDestinations[6]), `Later · 10:46 · +12 min`, demoDestinations[6].street, true)]
        : props.screen === `nav`
          ? [makeTag(toScreen(currentStop), `5 min`, currentStop.street)]
          : []
})
const currentStopPoint = computed(() => project.value(currentStop))
const locateBottom = computed(
  () =>
    (
      {
        today: 268,
        route: 152,
        late: 152,
        stop: 452,
      } as Partial<Record<DaylightScreen, number>>
    )[props.screen] ?? 0,
)
const menuTiles: IconLabel[] = [
  {
    icon: `calendar`,
    label: `Routes`,
  },
  {
    icon: `pin`,
    label: `Places`,
  },
  {
    icon: `layers`,
    label: `Settings`,
  },
  {
    icon: `shield`,
    label: `Help`,
  },
]
</script>

<template>
  <NextScope>
    <div class="dl" :class="{ 'dl--night': isNight }">
      <MapView
        class="dl__map"
        :statuses="stopStatuses"
        :current="currentStopIndex"
        :started="routeStarted"
        :mode="screen === `nav` ? `nav` : `overview`"
        :vehicle="screen === `nav` ? { x: 262, y: 470, angle: 30 } : undefined"
        :focus="mapFraming.focus"
        :pad="mapFraming.pad"
        :inset-top="mapFraming.insetTop"
        :inset-bottom="mapFraming.insetBottom"
        dots
      />
      <div class="dl__wash" :class="{ 'dl__wash--strong': screen === `arrive` || screen === `menu` }"></div>
      <StatusBar :time="clockTime" />
      <div
        v-for="tag in mapTags"
        :key="tag.text"
        class="tag"
        :class="`tag--${tag.side}`"
        :style="{ left: `${tag.x}px`, top: `${tag.y}px` }"
      >
        <span class="tag__dot"></span>
        <span class="tag__body gl">
          <small :class="{ warn: tag.warn }">{{ tag.cap }}</small>
          <b>{{ tag.text }}</b>
        </span>
      </div>
      <header v-if="!(screen === `nav`)" class="top">
        <button class="pill gl" :class="{ 'pill--open': screen === `menu` }" type="button">
          <span class="pill__avatar" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
          <span class="pill__text">
            <b>{{ screen === `menu` ? currentDriver.name : `Thu, Nov 12` }}</b>
            <small>{{ screen === `menu` ? `Driver · Route 0001` : `Route 0001` }}</small>
          </span>
          <Icon name="chevron-down" :size="16" />
        </button>
        <button v-if="screen === `today` || showsRouteProgress" class="round gl" type="button" aria-label="Route actions">
          <Icon name="more" :size="20" />
        </button>
        <button v-else-if="screen === `menu`" class="round gl" type="button" aria-label="Close menu">
          <Icon name="close" :size="20" />
        </button>
        <button v-else class="round gl" type="button" aria-label="Search">
          <Icon name="search" :size="20" />
        </button>
      </header>
      <button
        v-if="locateBottom"
        class="round gl locate"
        type="button"
        aria-label="My location"
        :style="{ bottom: `${locateBottom}px` }"
      >
        <Icon name="locate" :size="20" />
      </button>
      <section v-if="screen === `today`" class="dock gl">
        <p class="dock__cap">Today's route</p>
        <p class="dock__big">15 destinations <span>· 17 mi · 3h 40m</span></p>
        <div class="span">
          <span>
            <b>9:00 AM</b>
            <small>Start at depot</small>
          </span>
          <i></i>
          <span class="span__end">
            <b>12:40 PM</b>
            <small>Back at depot</small>
          </span>
        </div>
        <div class="dock__row">
          <button class="ghost gl" type="button"><Icon name="list" :size="18" /> Destinations</button>
          <AppButton class="dock__go" icon="navigate">Start Route</AppButton>
        </div>
      </section>
      <template v-if="showsRouteProgress">
        <div class="call" :style="{ left: `${currentStopPoint.x}px`, top: `${currentStopPoint.y}px` }">
          <span class="call__ring"></span>
          <section class="call__card gl">
            <small v-if="isLate">Now · ETA 10:07 AM · <em class="warn">+12 min</em></small>
            <small v-else>Now · ETA {{ currentStop.eta }}</small>
            <b>{{ currentStop.street }}</b>
            <span>{{ currentStop.customer }} · {{ currentStop.window }}</span>
          </section>
        </div>
        <section class="dock dock--slim gl">
          <div class="cells">
            <i v-for="(status, index) in stopStatuses" :key="index" :class="{ on: status === `completed`, now: index === currentStopIndex }"></i>
          </div>
          <p class="finish">
            <template v-if="isLate">Finish about 12:52 PM · <em class="warn">+12 min</em></template>
            <template v-else>Finish about 12:40 PM · on plan</template>
          </p>
          <div class="dock__row">
            <span class="dock__count">
              <span><b>3</b> of 15 done</span>
            </span>
            <AppButton icon="navigate">Navigate</AppButton>
          </div>
        </section>
      </template>
      <template v-if="screen === `stop`">
        <div class="call call--still" :style="{ left: `${currentStopPoint.x}px`, top: `${currentStopPoint.y}px` }">
          <span class="call__ring"></span>
        </div>
        <section class="sheet gl">
          <div class="sheet__photo">
            <StreetView />
            <span class="sheet__step">Next destination</span>
          </div>
          <p class="sheet__cap">ETA {{ currentStop.eta }} · window {{ formatTimeWindow(currentStop.window) }} · service 5 min</p>
          <div class="sheet__head">
            <h1 class="sheet__title">{{ currentStop.street }}</h1>
            <button class="round round--sm gl" type="button" aria-label="Destination info">
              <Icon name="info" :size="20" />
            </button>
          </div>
          <p class="sheet__sub">{{ currentStop.customer }} · {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece` : ` pieces` }}</p>
          <p class="sheet__note"><Icon name="note" :size="16" /> {{ currentStop.note }}</p>
          <div class="dock__row">
            <button class="round gl" type="button" aria-label="Call">
              <Icon name="phone" :size="20" />
            </button>
            <button class="round gl" type="button" aria-label="More">
              <Icon name="more" :size="20" />
            </button>
            <AppButton class="dock__go" icon="navigate">Navigate</AppButton>
          </div>
        </section>
      </template>
      <template v-if="screen === `nav`">
        <header class="turn gl">
          <span class="turn__icon">
            <Icon name="turn-right" :size="30" />
          </span>
          <span>
            <b>0.2 mi</b>
            <small>Right onto {{ currentStop.street2 }}</small>
          </span>
        </header>
        <section class="dock dock--bar gl">
          <span class="bar__fact">
            <b>9:55</b>
            <small>arrive · 0.6 mi</small>
          </span>
          <span class="bar__fact bar__fact--ok">
            <b>On time</b>
            <small>window 10–11</small>
          </span>
          <button class="round gl" type="button" aria-label="End navigation">
            <Icon name="close" :size="20" />
          </button>
        </section>
      </template>
      <section v-if="screen === `arrive`" class="sheet sheet--tall gl">
        <p class="sheet__cap sheet__cap--ok"><Icon name="check-circle" :size="16" /> Arrived 9:55 · window opens 10:00</p>
        <h1 class="sheet__title">{{ currentStop.street }}</h1>
        <p class="sheet__sub">{{ currentStop.customer }} · {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece` : ` pieces` }}</p>
        <div class="tasks">
          <div v-for="(task, index) in arrivalTasks" :key="task.id" class="task" :class="{ 'task--part': index === 0 }">
            <span class="task__check"></span>
            <span class="task__label">
              <b>{{ task.label }}</b>
              <small>{{ index === 0 ? `2 of 3 scanned` : task.required ? `Required` : `Optional` }}</small>
            </span>
          </div>
          <div class="task">
            <span class="task__check"></span>
            <span class="task__label">
              <b>Delivery Code</b>
              <small>Not set · Optional</small>
            </span>
            <Icon name="chevron-right" :size="16" class="task__chev" />
          </div>
        </div>
        <div class="dock__row">
          <button class="ghost gl" type="button">Can't Complete</button>
          <AppButton class="dock__go" variant="secondary" disabled>4 required left</AppButton>
        </div>
      </section>
      <section v-if="screen === `menu`" class="panel gl">
        <div class="tiles">
          <button v-for="tile in menuTiles" :key="tile.label" class="tile" type="button">
            <Icon :name="tile.icon" :size="22" />
            <span>{{ tile.label }}</span>
          </button>
        </div>
        <button class="prow" type="button">
          <Icon name="route" :size="18" />
          <span>Route 0001</span>
          <small>Current</small>
        </button>
        <button class="prow" type="button">
          <Icon name="note" :size="18" />
          <span>Share Feedback</span>
        </button>
        <button class="prow" type="button">
          <Icon name="user" :size="18" />
          <span>Account and Plan</span>
        </button>
      </section>
    </div>
  </NextScope>
</template>

<style scoped>
.dl {
  background: var(--c-map-land);
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.dl__map {
  position: absolute;
  inset: 0;
}
.dl__wash {
  pointer-events: none;
  background: linear-gradient(#ffffff8c 0%, #fff0 18% 62%, #ffffff73 100%);
  position: absolute;
  inset: 0;
}
.dl__wash--strong {
  -webkit-backdrop-filter: blur(3px);
  backdrop-filter: blur(3px);
  background: #f0f4fa73;
}
.gl {
  -webkit-backdrop-filter: blur(18px) saturate(1.5);
  backdrop-filter: blur(18px) saturate(1.5);
  background: #ffffffa8;
  border: 1px solid #ffffffbf;
  box-shadow:
    0 10px 30px #14213d1f,
    inset 0 1px #fffc;
}
.dl--night .gl {
  background: #181c24b3;
  border-color: #ffffff1a;
  box-shadow: 0 10px 30px #0006;
}
.dl--night .dl__wash {
  background: linear-gradient(#0a0c108c 0%, #0a0c1000 20% 60%, #0a0c1080 100%);
}
.dl--night .tag__dot,
.dl--night .call__ring {
  border-color: #1b1f27;
}
.dl--night .sheet__note {
  color: #ffffffbf;
}
.dl--night .call__card:after {
  background: #ffffff4d;
}
.top {
  align-items: center;
  gap: 10px;
  display: flex;
  position: absolute;
  top: 52px;
  left: 12px;
  right: 12px;
}
.pill {
  min-width: 0;
  height: 52px;
  color: var(--c-text-1);
  cursor: pointer;
  border-radius: 999px;
  flex: 1;
  align-items: center;
  gap: 10px;
  padding: 0 14px 0 6px;
  display: flex;
}
.pill--open {
  border-radius: 26px;
}
.pill__avatar {
  color: #fff;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 40px;
  height: 40px;
  font-size: 14px;
  font-weight: 700;
  display: inline-flex;
}
.pill__text {
  text-align: left;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.pill__text b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.pill__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.round {
  width: 52px;
  height: 52px;
  color: var(--c-text-1);
  cursor: pointer;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.tag {
  z-index: 1;
  pointer-events: none;
  align-items: center;
  display: flex;
  position: absolute;
}
.tag--right {
  transform: translate(-6px, -50%);
}
.tag--left {
  flex-direction: row-reverse;
  transform: translate(calc(6px - 100%), -50%);
}
.tag__dot {
  background: var(--c-pin);
  border: 3px solid #fff;
  border-radius: 50%;
  flex: none;
  width: 12px;
  height: 12px;
  box-shadow: 0 2px 6px #00000040;
}
.tag__body {
  white-space: nowrap;
  border-radius: 12px;
  flex-direction: column;
  margin: 0 8px;
  padding: 6px 10px;
  display: flex;
}
.tag__body small {
  font-size: 12px;
  line-height: 14px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.tag__body small.warn,
.call__card .warn,
.dock__count .warn {
  font-style: normal;
  font-weight: var(--fw-heavy);
  color: var(--c-danger);
}
.locate {
  z-index: 5;
  position: absolute;
  right: 12px;
}
.tag__body b {
  font-size: var(--fs-small);
  line-height: 18px;
}
.call {
  z-index: 2;
  position: absolute;
}
.top,
.dock,
.sheet,
.panel,
.turn {
  z-index: 5;
}
.call__ring {
  background: var(--c-pin);
  width: 22px;
  height: 22px;
  box-shadow: 0 0 0 10px color-mix(in srgb, var(--c-pin) 22%, transparent);
  border: 4px solid #fff;
  border-radius: 50%;
  position: absolute;
  transform: translate(-50%, -50%);
}
.call__card {
  border-radius: 18px;
  flex-direction: column;
  width: 236px;
  padding: 12px 14px;
  display: flex;
  position: absolute;
  bottom: 26px;
  left: -170px;
}
.call__card:after {
  content: '';
  background: #ffffffe6;
  width: 2px;
  height: 26px;
  position: absolute;
  bottom: -26px;
  left: 168px;
}
.call__card small {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-strong);
  color: var(--c-route);
}
.call__card b {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  font-weight: var(--fw-heavy);
}
.call__card span {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.dock,
.sheet,
.panel {
  border-radius: 28px;
  padding: 18px;
  position: absolute;
  bottom: 16px;
  left: 10px;
  right: 10px;
}
.dock__cap,
.sheet__cap {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  align-items: center;
  gap: 6px;
  margin: 0;
  display: flex;
}
.sheet__cap--ok {
  color: var(--c-success);
}
.dock__big {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 2px 0 0;
}
.dock__big span {
  font-size: var(--fs-body);
  color: var(--c-text-2);
  font-weight: 500;
}
.span {
  align-items: center;
  gap: 10px;
  margin: 14px 0 16px;
  display: flex;
}
.span > span {
  flex-direction: column;
  display: flex;
}
.span b {
  font-size: var(--fs-body);
  font-variant-numeric: tabular-nums;
  line-height: 20px;
}
.span small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.span i {
  background: linear-gradient(90deg, var(--c-route), color-mix(in srgb, var(--c-route) 30%, transparent));
  border-radius: 2px;
  flex: 1;
  height: 3px;
}
.span__end {
  text-align: right;
}
.dock__row {
  align-items: center;
  gap: 10px;
  display: flex;
}
.dock__go {
  flex: 1 1 0;
}
.dock__row .ghost {
  flex: 1 1 0;
  justify-content: center;
}
.dock__row > .dock__go,
.dock__row > .ghost {
  min-width: 0;
  padding: 0 10px;
}
.ghost {
  white-space: nowrap;
  height: var(--h-button);
  border-radius: var(--r-control);
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  cursor: pointer;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  display: inline-flex;
}
.dock--slim {
  padding: 14px 16px 16px;
}
.cells {
  grid-template-columns: repeat(15, 1fr);
  gap: 3px;
  margin-bottom: 12px;
  display: grid;
}
.cells i {
  background: #14213d1f;
  border-radius: 3px;
  height: 6px;
}
.dl--night .cells i:not(.on):not(.now) {
  background: #ffffff2e;
}
.dl--night .call__card small {
  color: #8fa8ff;
}
.cells i.on {
  background: var(--c-success);
}
.cells i.now {
  background: var(--c-pin);
}
.dock__count {
  font-size: var(--fs-body);
  flex-direction: column;
  flex: 1;
  line-height: 20px;
  display: flex;
}
.dock__count b {
  font-size: var(--fs-headline);
}
.dock__count small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.finish {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  margin: 0 0 4px;
}
.finish .warn {
  font-style: normal;
  font-weight: var(--fw-heavy);
  color: var(--c-danger);
}
.sheet__photo {
  border-radius: 20px;
  height: 116px;
  margin: -6px -6px 14px;
  position: relative;
  overflow: hidden;
}
.sheet__photo :deep(.sv) {
  position: absolute;
  inset: 0;
}
.sheet__step {
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: #fff;
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  background: #0f172980;
  border-radius: 999px;
  padding: 3px 10px;
  position: absolute;
  top: 10px;
  left: 10px;
}
.sheet__head {
  align-items: center;
  gap: 10px;
  display: flex;
}
.sheet__head .sheet__title {
  flex: 1;
  min-width: 0;
}
.round--sm {
  width: 44px;
  height: 44px;
}
.sheet__title {
  font-size: var(--fs-display);
  line-height: var(--lh-display);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 2px 0 0;
}
.sheet__sub {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--c-text-2);
  margin: 0;
}
.sheet__note {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  align-items: center;
  gap: 8px;
  margin: 10px 0 16px;
  display: flex;
}
.tasks {
  background: #ffffff9e;
  border-radius: 18px;
  flex-direction: column;
  margin: 16px 0;
  padding: 0 14px;
  display: flex;
}
.dl--night .tasks {
  background: #ffffff0f;
}
.task {
  align-items: center;
  gap: 12px;
  min-height: 56px;
  display: flex;
}
.task + .task {
  border-top: 1px solid #14213d14;
}
.dl--night .task + .task {
  border-top-color: #ffffff14;
}
.task__check {
  border: 2px solid #14213d40;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 22px;
  height: 22px;
  display: inline-flex;
}
.task--done .task__check {
  border-color: var(--c-success);
  background: var(--c-success);
  color: #fff;
}
.task__label {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.task__label b {
  font-size: var(--fs-body);
  font-weight: 500;
  line-height: 20px;
}
.task small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.task--done small {
  color: var(--c-success);
  font-weight: var(--fw-strong);
}
.task--part .task__check {
  border-color: var(--c-route);
  border-right-color: #14213d40;
}
.task--part small {
  color: var(--c-route);
  font-weight: var(--fw-strong);
}
.task__chev {
  color: var(--c-text-3);
  flex: none;
}
.turn {
  border-radius: 26px;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  display: flex;
  position: absolute;
  top: 52px;
  left: 12px;
  right: 12px;
}
.turn__icon {
  background: var(--c-route);
  color: #fff;
  border-radius: 18px;
  justify-content: center;
  align-items: center;
  width: 56px;
  height: 56px;
  display: inline-flex;
}
.turn b {
  font-size: 32px;
  line-height: 36px;
  font-weight: var(--fw-heavy);
  letter-spacing: -0.02em;
  display: block;
}
.turn small {
  font-size: var(--fs-body);
  color: var(--c-text-2);
}
.dock--bar {
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  padding: 10px 10px 10px 18px;
  display: flex;
}
.bar__fact {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.bar__fact b,
.bar__fact small {
  white-space: nowrap;
}
.bar__fact b {
  font-size: var(--fs-title);
  line-height: 22px;
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
}
.bar__fact small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 14px;
}
.bar__fact--ok b {
  color: var(--c-success);
}
.panel {
  border-radius: 26px;
  padding: 12px;
  top: 116px;
  bottom: auto;
}
.tiles {
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 8px;
  display: grid;
}
.tile {
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  cursor: pointer;
  background: #ffffffb3;
  border: none;
  border-radius: 18px;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 0 12px;
  display: flex;
}
.tile :deep(svg) {
  color: var(--c-primary);
}
.prow {
  text-align: left;
  width: 100%;
  min-height: 50px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 14px;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  display: flex;
}
.prow + .prow {
  border-top: 1px solid #14213d14;
}
.prow span {
  min-width: 0;
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  font-weight: 500;
  overflow: hidden;
}
.prow small {
  background: var(--c-success-soft);
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-success);
  border-radius: 999px;
  padding: 2px 8px;
}
</style>
