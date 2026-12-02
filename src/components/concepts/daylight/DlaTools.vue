<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import { createMapProjection, formatTimeWindow } from '@/modules/utils/map-projection-and-time'
import DlaShell from '@/components/concepts/daylight/DlaShell.vue'
import type { DlaShellMap, IconLabel, MapPoint } from '@/types/daylight'

type ToolsScreen =
  | 'sheet'
  | 'report'
  | 'time'
  | 'load'
  | 'info'
  | 'infonow'
  | 'ended'
  | 'search'
  | 'none'
  | 'copy'
  | 'reopened'
  | 'reopen'
  | 'dupask'
  | 'stop'

/** A slice of the duration stack bar (`w` = width in percent, `c` = color class suffix). */
interface DurationSegment {
  k: string
  v: string
  w: number
  c: string
}

/** Load & cost progress row. */
interface LoadRow {
  k: string
  done: string
  plan: string
  pct: number
  rest: number
}

interface RouteAction extends IconLabel {
  hint?: string
  danger?: boolean
}

const props = defineProps<{
  screen?: ToolsScreen
}>()
const currentStop = demoDestinations[currentStopIndex]
const nextStop = demoDestinations[4]
const mapOptions = computed<DlaShellMap>(() => {
  const screen = props.screen
  return screen === `report`
    ? {
        insetTop: 110,
        insetBottom: 470,
        pad: 30,
      }
    : screen === `time` || screen === `load`
      ? {
          insetTop: 112,
          insetBottom: 600,
          pad: 10,
        }
      : screen === `ended` || screen === `reopen` || screen === `dupask`
        ? {
            insetTop: 120,
            insetBottom: 540,
            pad: 30,
          }
        : screen === `search`
          ? {
              insetTop: 130,
              insetBottom: 360,
              pad: 40,
            }
          : screen === `none`
            ? {
                insetTop: 130,
                insetBottom: 300,
                pad: 40,
              }
            : screen === `copy`
              ? {
                  started: false,
                  statuses: demoDestinations.map(() => `pending`),
                  insetTop: 190,
                  insetBottom: 300,
                  pad: 36,
                }
              : screen === `reopened` || screen === `stop`
                ? {
                    focus: [demoDestinations[2], currentStop, nextStop],
                    insetTop: 190,
                    insetBottom: 280,
                    pad: 70,
                  }
                : screen === `info`
                  ? {
                      focus: [currentStop, nextStop, demoDestinations[5]],
                      insetTop: 110,
                      insetBottom: 540,
                      pad: 50,
                    }
                  : screen === `infonow`
                    ? {
                        focus: [demoDestinations[2], currentStop, nextStop],
                        insetTop: 110,
                        insetBottom: 540,
                        pad: 60,
                      }
                    : {
                        insetTop: 110,
                        insetBottom: 520,
                        pad: 30,
                      }
})
const project = computed(() =>
  createMapProjection({
    pad: mapOptions.value.pad ?? 40,
    insetTop: mapOptions.value.insetTop,
    insetBottom: mapOptions.value.insetBottom,
    focus: mapOptions.value.focus,
  }),
)
const stopPoint = (index: number): MapPoint => project.value(demoDestinations[index])
/** Tags right of the 55% line of the map open to the left. */
const tagSide = (x: number) => (x > 202.4 ? `left` : `right`)
const infoStop = computed(() => (props.screen === `infonow` ? currentStop : nextStop))
const visitTimes = computed((): [label: string, time: string][] =>
  props.screen === `infonow`
    ? [
        [`Planned arrival`, `9:55 AM`],
        [`Predicted arrival`, `9:55 AM`],
        [`Planned departure`, `10:00 AM`],
        [`Predicted departure`, `10:00 AM`],
      ]
    : [
        [`Planned arrival`, `10:03 AM`],
        [`Predicted arrival`, `10:08 AM`],
        [`Planned departure`, `10:08 AM`],
        [`Predicted departure`, `10:13 AM`],
      ],
)
const reportTabs = [`General`, `Distance`, `Load & Cost`]
const activeTab = computed(() => (props.screen === `report` ? 0 : props.screen === `time` ? 1 : 2))
const generalRows: [label: string, value: string][] = [
  [`Created`, `Nov 11, 4:12 PM`],
  [`Start timezone`, `America/New_York`],
  [`Scheduled start`, `Nov 12, 9:00 AM`],
  [`Actual start`, `Nov 12, 9:02 AM`],
  [`Planned end`, `Nov 12, 12:40 PM`],
  [`Actual end`, `Predicted 12:40 PM`],
]
const statusCounts: [label: string, count: number, tone: string][] = [
  [`Pending`, 12, `pin`],
  [`Completed`, 3, `ok`],
  [`Failed`, 0, `danger`],
  [`Skipped`, 0, `mute`],
]
const plannedDuration: DurationSegment[] = [
  {
    k: `Travel`,
    v: `2h 25m`,
    w: 66,
    c: `travel`,
  },
  {
    k: `Wait`,
    v: `0h 00m`,
    w: 0,
    c: `wait`,
  },
  {
    k: `Service`,
    v: `1h 15m`,
    w: 34,
    c: `service`,
  },
  {
    k: `Breaks`,
    v: `0h 00m`,
    w: 0,
    c: `breaks`,
  },
]
const actualDuration: DurationSegment[] = [
  {
    k: `Travel`,
    v: `0h 35m`,
    w: 67,
    c: `travel`,
  },
  {
    k: `Wait`,
    v: `0h 03m`,
    w: 6,
    c: `wait`,
  },
  {
    k: `Service`,
    v: `0h 14m`,
    w: 27,
    c: `service`,
  },
  {
    k: `Breaks`,
    v: `0h 00m`,
    w: 0,
    c: `breaks`,
  },
]
const loadRows: LoadRow[] = [
  {
    k: `Pieces`,
    done: `7`,
    plan: `38`,
    pct: 18,
    rest: 82,
  },
  {
    k: `Weight`,
    done: `76 lb`,
    plan: `412 lb`,
    pct: 18,
    rest: 82,
  },
  {
    k: `Cube`,
    done: `11 ft³`,
    plan: `64 ft³`,
    pct: 17,
    rest: 83,
  },
  {
    k: `Revenue`,
    done: `$114`,
    plan: `$620`,
    pct: 18,
    rest: 82,
  },
]
const endedActions: RouteAction[] = [
  {
    icon: `copy`,
    label: `Duplicate Route`,
    hint: `Same 15 destinations as a new route`,
  },
  {
    icon: `info`,
    label: `Route Details`,
  },
  {
    icon: `search`,
    label: `Search in Route`,
  },
  {
    icon: `export`,
    label: `Export Route`,
    hint: `CSV or PDF`,
  },
  {
    icon: `plus`,
    label: `Plan New Route`,
  },
  {
    icon: `trash`,
    label: `Delete Route`,
    danger: true,
  },
]
const clockTimes: Partial<Record<ToolsScreen, string>> = {
  ended: `9:54`,
  reopen: `9:55`,
  dupask: `9:55`,
  copy: `9:55`,
  reopened: `9:56`,
}
/** Indexes of the destinations matching the search. */
const matchingStops = [1, 4, 5, 7, 14]
const sheetStops = demoDestinations.slice(currentStopIndex, 9)
/** `9:12 AM` → `9:12` */
const shortTime = (time: string) => time.replace(` AM`, ``).replace(` PM`, ``)
</script>

<template>
  <DlaShell :time="clockTimes[screen] ?? `9:50`" :map="mapOptions" :wash="screen === `none` ? `strong` : `soft`">
    <template v-if="screen === `report` || screen === `time` || screen === `load`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Route details</b>
          <small>Route 0001 · Thu, Nov 12</small>
        </span>
      </header>
      <div
        v-if="screen === `report`"
        class="dla-tag dla-tag--right"
        :style="{ left: `${project(demoDepot).x}px`, top: `${project(demoDepot).y}px` }"
      >
        <span class="dla-tag__dot dla-tag__dot--route"></span>
        <span class="dla-tag__body dla-gl">
          <small>Started</small>
          <b>9:02 AM</b>
        </span>
      </div>
      <div
        v-if="screen === `report`"
        class="dla-tag"
        :class="`dla-tag--${tagSide(stopPoint(currentStopIndex).x)}`"
        :style="{ left: `${stopPoint(currentStopIndex).x}px`, top: `${stopPoint(currentStopIndex).y}px` }"
      >
        <span class="dla-tag__dot"></span>
        <span class="dla-tag__body dla-gl">
          <small>Now</small>
          <b>{{ currentStop.street }}</b>
        </span>
      </div>
      <section class="dla-card dla-gl" :class="screen === `report` ? `dla-card--bottom` : `report`">
        <div class="dla-seg tabs">
          <span v-for="(tab, index) in reportTabs" :key="tab" :class="{ on: index === activeTab }">{{ tab }}</span>
        </div>
        <template v-if="screen === `report`">
          <div class="status">
            <span class="dla-chip">In progress</span>
            <span class="dla-cap">15 destinations · 17 mi · 3h 40m</span>
          </div>
          <div class="kvs">
            <div v-for="[label, value] in generalRows" :key="label" class="dla-kv">
              <span>{{ label }}</span>
              <b>{{ value }}</b>
            </div>
          </div>
          <p class="dla-cap dla-cap--sec">Destinations · 15</p>
          <div class="counts">
            <span v-for="[label, count, tone] in statusCounts" :key="label" :class="`counts--${tone}`">
              <b>{{ count }}</b>
              <small>{{ label }}</small>
            </span>
          </div>
        </template>
        <template v-if="screen === `time`">
          <p class="dla-cap dla-cap--sec">Distance</p>
          <div class="big">
            <b>6.2 mi</b>
            <span>of 17 mi planned</span>
          </div>
          <div class="meter">
            <i :style="{ width: `36%` }"></i>
          </div>
          <div class="dla-stats src">
            <span>
              <b>6.2 mi</b>
              <small>Mobile app</small>
            </span>
            <span>
              <b>6.1 mi</b>
              <small>Telematics</small>
            </span>
            <span>
              <b>6.2 mi</b>
              <small>Merged</small>
            </span>
          </div>
          <p class="dla-cap dla-cap--sec">Duration</p>
          <div class="dur">
            <div class="dur__head">
              <span>Planned total</span>
              <b>3h 40m</b>
            </div>
            <div class="stack">
              <i v-for="segment in plannedDuration" :key="segment.k" :class="`s--${segment.c}`" :style="{ width: `${segment.w}%` }"></i>
            </div>
            <div class="legend">
              <span v-for="segment in plannedDuration" :key="segment.k"><i :class="`s--${segment.c}`"></i>{{ segment.k }} <b>{{ segment.v }}</b></span>
            </div>
          </div>
          <div class="dur">
            <div class="dur__head">
              <span>Actual total</span>
              <b>0h 52m</b>
            </div>
            <div class="stack stack--part">
              <i v-for="segment in actualDuration" :key="segment.k" :class="`s--${segment.c}`" :style="{ width: `${segment.w * 0.24}%` }"></i>
            </div>
            <div class="legend">
              <span v-for="segment in actualDuration" :key="segment.k"><i :class="`s--${segment.c}`"></i>{{ segment.k }} <b>{{ segment.v }}</b></span>
            </div>
          </div>
          <div class="dla-kv">
            <span>Actual, user actioned</span>
            <b>0h 50m</b>
          </div>
        </template>
        <template v-if="screen === `load`">
          <div v-for="row in loadRows" :key="row.k" class="ld">
            <div class="ld__head">
              <b>{{ row.k }}</b>
              <span><b>{{ row.done }}</b> of {{ row.plan }}</span>
            </div>
            <div class="meter">
              <i :style="{ width: `${row.pct}%` }"></i>
            </div>
            <div class="ld__foot">
              <span>{{ row.pct }}% completed</span>
              <span>{{ row.rest }}% remaining at end</span>
            </div>
          </div>
          <div class="dla-kv cost">
            <span>Route cost</span>
            <b>$148</b>
          </div>
        </template>
      </section>
    </template>
    <template v-if="screen === `ended`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Route 0001</b>
          <small>Ended early · 9:52 AM</small>
        </span>
      </header>
      <div
        class="dla-tag"
        :class="`dla-tag--${tagSide(stopPoint(2).x)}`"
        :style="{ left: `${stopPoint(2).x}px`, top: `${stopPoint(2).y}px` }"
      >
        <span class="dla-tag__dot dla-tag__dot--ok"></span>
        <span class="dla-tag__body dla-gl">
          <small>Last delivered · 9:41</small>
          <b>{{ demoDestinations[2].street }}</b>
        </span>
      </div>
      <section class="dla-card dla-card--bottom dla-gl">
        <div class="head">
          <span class="head__text">
            <span class="dla-cap">Route actions</span>
            <b class="dla-h2">3 of 15 delivered</b>
          </span>
          <button class="dla-round dla-gl" type="button" aria-label="Close">
            <Icon name="close" :size="20" />
          </button>
        </div>
        <div class="dla-group gap">
          <button class="dla-item reopen" type="button">
            <Icon name="refresh" :size="20" />
            <span class="dla-item__text">
              <b>Reopen Route</b>
              <small>12 destinations stay Pending</small>
            </span>
            <Icon name="chevron-right" :size="16" class="dla-item__chev" />
          </button>
          <button v-for="action in endedActions" :key="action.label" class="dla-item" :class="{ danger: action.danger }" type="button">
            <Icon :name="action.icon" :size="20" />
            <span class="dla-item__text">
              <b>{{ action.label }}</b>
              <small v-if="action.hint">{{ action.hint }}</small>
            </span>
            <Icon name="chevron-right" :size="16" class="dla-item__chev" />
          </button>
        </div>
      </section>
    </template>
    <template v-if="screen === `reopen` || screen === `dupask`">
      <header class="dla-top">
        <span class="dla-title dla-gl">
          <b>Route 0001</b>
          <small>Ended early · 9:52 AM</small>
        </span>
      </header>
      <div class="scrim"></div>
    </template>
    <section v-if="screen === `dupask`" class="dla-card dialog dla-gl">
      <p class="dla-cap"><Icon name="copy" :size="16" /> Duplicate route</p>
      <h1 class="dla-h2">Duplicate Route 0001?</h1>
      <p class="dla-sub">A copy with the same 15 destinations opens as a new route, not started. Route 0001 stays ended (3 completed, 12 pending).</p>
      <div class="dla-row">
        <button class="dla-ghost dla-gl dla-grow" type="button">No</button>
        <AppButton class="dla-grow" icon="copy">Duplicate</AppButton>
      </div>
    </section>
    <section v-if="screen === `reopen`" class="dla-card dialog dla-gl">
      <p class="dla-cap"><Icon name="refresh" :size="16" /> Reopen route</p>
      <h1 class="dla-h2">Resume route now?</h1>
      <p class="warn"><Icon name="alert-circle" :size="18" /> ETA texts start again for 12 customers</p>
      <p class="dla-sub">The 12 pending destinations come back. Navigation picks up at {{ currentStop.street }}.</p>
      <div class="dla-row">
        <button class="dla-ghost dla-gl dla-grow" type="button">Not Now</button>
        <AppButton class="dla-grow" icon="refresh">Resume</AppButton>
      </div>
    </section>
    <template v-if="screen === `search` || screen === `none`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="q dla-gl">
          <Icon name="search" :size="18" />
          <span class="q__text">{{ screen === `search` ? `Ave` : `azzzq` }}<i class="dla-caret"></i></span>
          <button class="q__clear" type="button" aria-label="Clear query">
            <Icon name="close" :size="16" />
          </button>
        </span>
      </header>
      <p class="scope dla-gl">In Route 0001 · 15 destinations</p>
      <template v-if="screen === `search`">
        <div
          v-for="index in [1, 4, 7]"
          :key="index"
          class="dla-tag"
          :class="`dla-tag--${tagSide(stopPoint(index).x)}`"
          :style="{ left: `${stopPoint(index).x}px`, top: `${stopPoint(index).y}px` }"
        >
          <span class="dla-tag__dot dla-tag__dot--route" :class="{ 'dla-tag__dot--ok': index < currentStopIndex }"></span>
          <span class="dla-tag__body dla-gl">
            <small>{{ demoDestinations[index].eta }}</small>
            <b>{{ demoDestinations[index].street }}</b>
          </span>
        </div>
        <section class="dla-card dla-card--bottom dla-gl">
          <p class="dla-cap">5 destinations match</p>
          <div class="res">
            <div v-for="index in matchingStops" :key="index" class="res__row">
              <span class="res__time" :class="{ 'res__time--done': index < currentStopIndex }">{{ index < currentStopIndex ? `Done` : shortTime(demoDestinations[index].eta) }}</span>
              <span class="dla-item__text">
                <b>{{ demoDestinations[index].street.replace(/ Ave$/, ``) }} <mark>Ave</mark></b>
                <small>{{ demoDestinations[index].customer }}</small>
              </span>
              <Icon name="chevron-right" :size="16" class="dla-item__chev" />
            </div>
          </div>
        </section>
      </template>
      <section v-else class="dla-card dla-card--bottom dla-gl empty">
        <span class="empty__icon">
          <Icon name="search" :size="26" />
        </span>
        <h1 class="dla-h2">No destinations match “azzzq”</h1>
        <p class="dla-sub">Try another alias, address, order number, contact or other destination details.</p>
        <button class="dla-ghost dla-gl empty__btn" type="button"><Icon name="close" :size="18" /> Clear Search</button>
      </section>
    </template>
    <template v-if="screen === `copy`">
      <div class="dla-toast dla-toast--top dla-gl">
        <Icon name="check-circle" :size="18" />
        <span><b>Route copied</b> · 15 destinations</span>
        <button type="button">Undo</button>
      </div>
      <div class="dla-tag dla-tag--right" :style="{ left: `${project(demoDepot).x}px`, top: `${project(demoDepot).y}px` }">
        <span class="dla-tag__dot dla-tag__dot--route"></span>
        <span class="dla-tag__body dla-gl">
          <small>Start</small>
          <b>{{ demoDepot.street }}</b>
        </span>
      </div>
      <section class="dla-card dla-card--bottom dla-gl">
        <p class="dla-cap">Not started · copy of Route 0001</p>
        <h1 class="dla-h1">Route 0001 Copy</h1>
        <p class="dla-sub">Route 0001 stays ended (3 completed, 12 pending)</p>
        <div class="dla-row">
          <button class="dla-ghost dla-gl dla-grow" type="button"><Icon name="edit" :size="18" /> Edit</button>
          <AppButton class="dla-grow" icon="navigate">Start Route</AppButton>
        </div>
      </section>
    </template>
    <template v-if="screen === `reopened` || screen === `stop`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Route 0001</b>
          <small>3 of 15 done · back {{ screen === `stop` ? `12:40` : `12:52` }} PM</small>
        </span>
        <button class="dla-round dla-gl" type="button" aria-label="Street view">
          <Icon name="image" :size="20" />
        </button>
      </header>
      <div v-if="screen === `reopened`" class="dla-toast dla-gl">
        <Icon name="check-circle" :size="18" />
        <span><b>Reopened</b> · 12 destinations left</span>
        <button type="button">Undo</button>
      </div>
      <span class="dla-ring" :style="{ left: `${stopPoint(currentStopIndex).x}px`, top: `${stopPoint(currentStopIndex).y}px` }"></span>
      <section class="dla-card dla-card--bottom dla-gl">
        <p v-if="screen === `stop`" class="dla-cap">Next · ETA {{ currentStop.eta }} · service 5 min · <span class="ok">on time</span></p>
        <p v-else class="dla-cap">Next · ETA 10:07 AM <span class="late">+12 min</span> · service 5 min</p>
        <h1 class="dla-h1">{{ currentStop.street }}</h1>
        <p class="dla-sub">{{ currentStop.customer }} · {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece · ` : ` pieces · ` }}{{ currentStop.window }}</p>
        <div class="dla-row">
          <button class="dla-round dla-gl" type="button" aria-label="Destination info">
            <Icon name="info" :size="20" />
          </button>
          <button class="dla-round dla-gl" type="button" aria-label="More options">
            <Icon name="more" :size="20" />
          </button>
          <AppButton class="dla-grow" icon="navigate">Navigate</AppButton>
        </div>
      </section>
    </template>
    <template v-if="screen === `info` || screen === `infonow`">
      <span class="dla-ring" :style="{ left: `${stopPoint(currentStopIndex).x}px`, top: `${stopPoint(currentStopIndex).y}px` }"></span>
      <span
        v-if="screen === `info`"
        class="dla-ring dla-ring--route"
        :style="{ left: `${stopPoint(4).x}px`, top: `${stopPoint(4).y}px` }"
      ></span>
      <div
        v-if="screen === `info`"
        class="dla-tag"
        :class="`dla-tag--${tagSide(stopPoint(currentStopIndex).x)}`"
        :style="{ left: `${stopPoint(currentStopIndex).x}px`, top: `${stopPoint(currentStopIndex).y}px` }"
      >
        <span class="dla-tag__body dla-gl">
          <small>Now · ETA {{ currentStop.eta }}</small>
          <b>{{ currentStop.street }}</b>
        </span>
      </div>
      <section class="dla-card dla-card--bottom dla-gl">
        <div class="head">
          <span class="head__text">
            <span v-if="screen === `info`" class="dla-cap dla-cap--route">Later · ETA {{ infoStop.eta }}</span>
            <span v-else class="dla-cap">Now · ETA {{ infoStop.eta }}</span>
            <b class="dla-h2">{{ infoStop.street }}</b>
          </span>
          <button class="dla-round dla-gl" type="button" aria-label="More options">
            <Icon name="more" :size="20" />
          </button>
          <button class="dla-round dla-gl" type="button" aria-label="Close">
            <Icon name="close" :size="20" />
          </button>
        </div>
        <p class="dla-sub">{{ infoStop.customer }} · window {{ formatTimeWindow(infoStop.window) }}</p>
        <p class="dla-cap dla-cap--sec">Order #{{ infoStop.orderId }} · Delivery</p>
        <div class="dla-stats two">
          <span>
            <b>{{ infoStop.pieces }}</b>
            <small>Pieces</small>
          </span>
          <span>
            <b>0h 05m</b>
            <small>Service time</small>
          </span>
        </div>
        <p class="dla-cap dla-cap--sec">Visit</p>
        <div class="dla-stats two">
          <span v-for="[label, time] in visitTimes" :key="label">
            <b>{{ time }}</b>
            <small>{{ label }}</small>
          </span>
        </div>
        <div v-if="screen === `info`" class="dla-row">
          <button class="dla-ghost dla-gl dla-grow" type="button"><Icon name="navigate" :size="18" /> Navigate</button>
          <AppButton class="dla-grow">Current Destination</AppButton>
        </div>
        <div v-else class="dla-row">
          <button class="dla-round dla-gl" type="button" aria-label="Add note">
            <Icon name="note" :size="20" />
          </button>
          <button class="dla-round dla-gl" type="button" aria-label="Call">
            <Icon name="phone" :size="20" />
          </button>
          <AppButton class="dla-grow" icon="navigate">Navigate</AppButton>
        </div>
      </section>
    </template>
    <template v-if="screen === `sheet`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back to map">
          <Icon name="map" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Route 0001</b>
          <small>3 of 15 done</small>
        </span>
        <button class="dla-round dla-gl" type="button" aria-label="Route details">
          <Icon name="info" :size="20" />
        </button>
        <button class="dla-round dla-gl" type="button" aria-label="Route actions">
          <Icon name="more" :size="20" />
        </button>
      </header>
      <section class="dla-card sheet dla-gl">
        <span class="dla-grab"></span>
        <div class="sh sh--start">
          <span class="sh__time">
            <Icon name="home" :size="18" />
          </span>
          <span class="dla-item__text">
            <b>{{ demoDepot.street }}</b>
            <small>Start · 9:00 AM · 3 delivered</small>
          </span>
        </div>
        <div v-for="(stop, index) in sheetStops" :key="stop.id" class="sh" :class="{ 'sh--now': index === 0 }">
          <span class="sh__time">{{ shortTime(stop.eta) }}</span>
          <span class="dla-item__text">
            <b>{{ stop.street }}</b>
            <small>{{ stop.customer }} · {{ formatTimeWindow(stop.window) }}</small>
          </span>
          <button class="sh__btn" type="button" aria-label="Destination options">
            <Icon name="more" :size="18" />
          </button>
        </div>
        <div class="sheet__foot">
          <span class="foot__text">
            <b>12 of 15 to go</b>
            <small>Finish 12:40 PM · on plan</small>
          </span>
          <AppButton icon="navigate">Navigate</AppButton>
        </div>
      </section>
    </template>
  </DlaShell>
</template>

<style scoped>
.tabs {
  margin-bottom: 12px;
}
.report {
  top: 244px;
  bottom: 16px;
}
.status {
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
  display: flex;
}
.counts {
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  display: grid;
}
.counts span {
  border-left: 1px solid #14213d1a;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  padding: 2px 10px;
  display: flex;
}
.counts span:first-child {
  border-left: none;
  padding-left: 0;
}
.dla--night .counts span {
  border-left-color: #ffffff1f;
}
.counts b {
  font-size: var(--fs-title);
  line-height: 24px;
  font-weight: var(--fw-heavy);
}
.counts small {
  color: var(--c-text-2);
  font-size: 12px;
}
.counts--pin b {
  color: var(--c-pin);
}
.counts--ok b {
  color: var(--c-success);
}
.counts--danger b,
.counts--mute b {
  color: var(--c-text-3);
}
.big {
  align-items: baseline;
  gap: 8px;
  display: flex;
}
.big b {
  font-size: var(--fs-headline);
  line-height: 30px;
  font-weight: var(--fw-heavy);
}
.big span {
  font-size: var(--fs-small);
  color: var(--c-text-2);
}
.meter {
  background: #14213d1a;
  border-radius: 4px;
  height: 8px;
  margin: 8px 0;
  overflow: hidden;
}
.dla--night .meter {
  background: #ffffff1f;
}
.meter i {
  background: var(--c-route);
  border-radius: 4px;
  height: 100%;
  display: block;
}
.src {
  margin-top: 4px;
}
.src b {
  font-size: var(--fs-body);
}
.dur {
  margin-bottom: 12px;
}
.dur__head {
  font-size: var(--fs-small);
  justify-content: space-between;
  display: flex;
}
.dur__head span {
  color: var(--c-text-2);
}
.stack {
  background: #14213d14;
  border-radius: 5px;
  gap: 2px;
  height: 10px;
  margin: 6px 0;
  display: flex;
  overflow: hidden;
}
.dla--night .stack {
  background: #ffffff1a;
}
.stack i {
  height: 100%;
  display: block;
}
.s--travel {
  background: var(--c-route);
}
.s--wait {
  background: var(--c-pin);
}
.s--service {
  background: var(--c-success);
}
.s--breaks {
  background: var(--c-primary);
}
.legend {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  grid-template-columns: 1fr 1fr;
  gap: 2px 12px;
  line-height: 18px;
  display: grid;
}
.legend span {
  align-items: center;
  gap: 6px;
  display: flex;
}
.legend i {
  border-radius: 2px;
  flex: none;
  width: 8px;
  height: 8px;
  display: inline-block;
}
.legend b {
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
  margin-left: auto;
}
.ld + .ld {
  margin-top: 12px;
}
.ld__head {
  font-size: var(--fs-small);
  justify-content: space-between;
  align-items: baseline;
  display: flex;
}
.ld__head span {
  color: var(--c-text-2);
}
.ld__head span b {
  color: var(--c-text-1);
}
.ld .meter {
  margin: 6px 0 4px;
}
.ld .meter i {
  background: var(--c-success);
}
.ld__foot {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  justify-content: space-between;
  display: flex;
}
.cost {
  border-top: 1px solid #14213d12;
  margin-top: 12px;
}
.head {
  align-items: flex-start;
  gap: 10px;
  display: flex;
}
.head__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.gap {
  margin-top: 12px;
}
.reopen > svg:first-child {
  color: var(--c-success);
}
.q {
  border-radius: 999px;
  flex: 1;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 4px 0 16px;
  display: flex;
}
.q > svg {
  color: var(--c-text-3);
  flex: none;
}
.q__text {
  font-size: var(--fs-body);
  flex: 1;
  font-weight: 600;
}
.q__clear {
  width: 44px;
  height: 44px;
  color: var(--c-text-1);
  cursor: pointer;
  background: #14213d14;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.scope {
  z-index: 5;
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  border-radius: 999px;
  margin: 0;
  padding: 6px 12px;
  position: absolute;
  top: 116px;
  left: 72px;
}
.res {
  margin-top: 6px;
}
.res__row {
  align-items: center;
  gap: 12px;
  min-height: 54px;
  display: flex;
}
.res__row + .res__row {
  border-top: 1px solid #14213d12;
}
.res__time {
  width: 44px;
  font-size: var(--fs-small);
  font-weight: var(--fw-heavy);
  text-align: center;
  color: var(--c-route);
  font-variant-numeric: tabular-nums;
  flex: none;
}
.res__time--done {
  font-size: var(--fs-caption);
  color: var(--c-success);
}
.res mark {
  font-weight: var(--fw-heavy);
  color: var(--c-route);
  background: 0 0;
}
.res small {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.res b {
  font-size: var(--fs-body);
  font-weight: 500;
  line-height: 22px;
}
.empty {
  text-align: center;
}
.empty__icon {
  width: 56px;
  height: 56px;
  color: var(--c-text-2);
  background: #14213d12;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
  display: inline-flex;
}
.empty__btn {
  margin-top: 16px;
}
.dla-toast--top {
  top: 56px;
}
.late {
  color: var(--c-danger);
}
.ok {
  color: var(--c-success);
}
.two {
  grid-template-columns: 1fr 1fr;
}
.sheet {
  flex-direction: column;
  padding: 16px 12px 12px;
  display: flex;
  top: 300px;
  bottom: 16px;
}
.sh {
  border-radius: 16px;
  align-items: center;
  gap: 8px;
  min-height: 56px;
  padding: 0 2px 0 4px;
  display: flex;
}
.sh + .sh {
  border-top: 1px solid #14213d12;
}
.sh--start {
  color: var(--c-text-2);
}
.sh--now {
  box-shadow: inset 0 0 0 2px var(--c-pin);
  background: #ffffffbf;
}
.dla--night .sh--now {
  background: #ffffff14;
}
.dla--night .sh + .sh,
.dla--night .res__row + .res__row {
  border-top-color: #ffffff14;
}
.sh__time {
  width: 40px;
  font-size: var(--fs-small);
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
  flex: none;
  justify-content: center;
  display: inline-flex;
}
.sh .dla-item__text b {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
  overflow: hidden;
}
.sh .dla-item__text small {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.sh__btn {
  width: 44px;
  height: 44px;
  color: var(--c-text-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.foot__text {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.foot__text b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.foot__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.scrim {
  z-index: 4;
  background: #0f172961;
  position: absolute;
  inset: 0;
}
.dialog {
  padding: 22px 20px 18px;
  top: 50%;
  left: 24px;
  right: 24px;
  transform: translateY(-50%);
}
.dialog .dla-sub {
  margin-top: 8px;
}
.dialog .dla-row {
  margin-top: 20px;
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
.warn svg {
  flex: none;
  margin-top: 1px;
}
.danger,
.danger :deep(svg) {
  color: var(--c-danger);
}
.sheet__foot {
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding: 10px 4px 0;
  display: flex;
}
</style>

<style>
.dlo {
  background: var(--c-map-land);
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.dlo .map__num {
  display: none;
}
.dlo--cam {
  color: #fff;
  background: #15181d;
}
.dlo--cam .gl:not(.gl--dark) {
  color: var(--c-text-1);
}
.dlo__map {
  position: absolute;
  inset: 0;
}
.dlo__wash {
  pointer-events: none;
  background: linear-gradient(#ffffff8c 0%, #fff0 18% 62%, #ffffff73 100%);
  position: absolute;
  inset: 0;
}
.dlo__wash--strong {
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
  background: #f0f4fa80;
}
.dlo__scrim {
  z-index: 6;
  background: #0f172961;
  position: absolute;
  inset: 0;
}
.dlo .status {
  z-index: 8;
  position: relative;
}
.dlo .gl {
  -webkit-backdrop-filter: blur(18px) saturate(1.5);
  backdrop-filter: blur(18px) saturate(1.5);
  background: #ffffffad;
  border: 1px solid #ffffffbf;
  box-shadow:
    0 10px 30px #14213d1f,
    inset 0 1px #fffc;
}
.dlo .gl--solid {
  background: #ffffffdb;
}
.dlo .gl--dark {
  color: #fff;
  background: #14181f94;
  border-color: #ffffff24;
  box-shadow: 0 10px 30px #0000004d;
}
.dlo--night .gl:not(.gl--dark) {
  background: #181c24b3;
  border-color: #ffffff1a;
  box-shadow: 0 10px 30px #0006;
}
.dlo--night .dlo__wash {
  background: linear-gradient(#0a0c108c 0%, #0a0c1000 20% 60%, #0a0c1080 100%);
}
.dlo .top {
  z-index: 5;
  align-items: center;
  gap: 8px;
  display: flex;
  position: absolute;
  top: 52px;
  left: 12px;
  right: 12px;
}
.dlo .round {
  width: 52px;
  height: 52px;
  color: inherit;
  cursor: pointer;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
  position: relative;
}
.dlo .round--sm {
  width: 44px;
  height: 44px;
}
.dlo .round--off:after {
  content: '';
  background: currentColor;
  border-radius: 2px;
  width: 26px;
  height: 2.5px;
  position: absolute;
  transform: rotate(-45deg);
  box-shadow: 0 0 0 1.5px #ffffffe6;
}
.dlo .title {
  text-align: left;
  border-radius: 999px;
  flex-direction: column;
  flex: 1;
  justify-content: center;
  min-width: 0;
  height: 52px;
  padding: 0 18px;
  display: flex;
}
.dlo .title b {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 20px;
  overflow: hidden;
}
.dlo .title small {
  font-size: var(--fs-caption);
  opacity: 0.75;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 16px;
  overflow: hidden;
}
.dlo .pill {
  min-width: 0;
  height: 52px;
  color: var(--c-text-1);
  border-radius: 999px;
  flex: 1;
  align-items: center;
  gap: 10px;
  padding: 0 14px 0 6px;
  display: flex;
}
.dlo .pill__avatar {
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
.dlo .pill__text {
  text-align: left;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.dlo .pill__text b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.dlo .pill__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.dlo .card {
  z-index: 5;
  border-radius: 28px;
  padding: 18px;
  position: absolute;
  bottom: 16px;
  left: 10px;
  right: 10px;
}
.dlo .card--flex {
  flex-direction: column;
  display: flex;
}
.dlo .grab {
  background: #14213d33;
  border-radius: 3px;
  flex: none;
  width: 40px;
  height: 5px;
  margin: -6px auto 12px;
  display: block;
}
.dlo .head {
  align-items: flex-start;
  gap: 12px;
  display: flex;
}
.dlo .head > div {
  flex: 1;
  min-width: 0;
}
.dlo .cap {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  align-items: center;
  gap: 6px;
  margin: 0;
  display: flex;
}
.dlo .gl--dark .cap {
  color: #ffffffbf;
}
.dlo .cap--ok {
  color: var(--c-success);
}
.dlo .cap--danger {
  color: var(--c-danger);
}
.dlo .cap--route {
  color: var(--c-route);
}
.dlo .h1 {
  font-size: var(--fs-display);
  line-height: var(--lh-display);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 4px 0 0;
}
.dlo .h2 {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 2px 0 0;
}
.dlo .sub {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--c-text-2);
  margin: 2px 0 0;
}
.dlo .gl--dark .sub {
  color: #ffffffbf;
}
.dlo .label {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  margin: 16px 0 8px;
}
.dlo .row {
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  display: flex;
}
.dlo .ghost {
  height: var(--h-button);
  border-radius: var(--r-control);
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: inherit;
  white-space: nowrap;
  cursor: pointer;
  flex: none;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  display: inline-flex;
}
.dlo .grow {
  flex: 1 1 0;
  min-width: 0;
}
.dlo .row > .grow {
  padding: 0 10px;
}
.dlo .tag {
  z-index: 2;
  pointer-events: none;
  align-items: center;
  display: flex;
  position: absolute;
}
.dlo .tag--right {
  transform: translate(-6px, -50%);
}
.dlo .tag--left {
  flex-direction: row-reverse;
  transform: translate(calc(6px - 100%), -50%);
}
.dlo .tag__dot {
  background: var(--c-pin);
  border: 3px solid #fff;
  border-radius: 50%;
  flex: none;
  width: 12px;
  height: 12px;
  box-shadow: 0 2px 6px #00000040;
}
.dlo .tag__dot--route {
  background: var(--c-route);
}
.dlo .tag__dot--navy {
  background: var(--c-primary);
}
.dlo .tag__dot--ok {
  background: var(--c-success);
}
.dlo .tag__body {
  white-space: nowrap;
  border-radius: 12px;
  flex-direction: column;
  margin: 0 8px;
  padding: 6px 10px;
  display: flex;
}
.dlo .tag__body small {
  font-size: 12px;
  line-height: 14px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.dlo .tag__body b {
  font-size: var(--fs-small);
  line-height: 18px;
}
.dlo .ring {
  z-index: 2;
  background: var(--c-pin);
  width: 22px;
  height: 22px;
  box-shadow: 0 0 0 10px color-mix(in srgb, var(--c-pin) 22%, transparent);
  border: 4px solid #fff;
  border-radius: 50%;
  position: absolute;
  transform: translate(-50%, -50%);
}
.dlo .ring--route {
  background: var(--c-route);
  box-shadow: 0 0 0 10px color-mix(in srgb, var(--c-route) 22%, transparent);
}
.dlo .rows {
  background: #ffffff8c;
  border-radius: 18px;
  overflow: hidden;
}
.dlo .srow {
  text-align: left;
  width: 100%;
  min-height: 52px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 12px;
  padding: 6px 14px;
  display: flex;
}
.dlo .srow + .srow {
  border-top: 1px solid #14213d12;
}
.dlo .srow > .icon:first-child {
  color: var(--c-primary);
  flex: none;
}
.dlo .srow__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.dlo .srow__text b {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
  line-height: 20px;
  overflow: hidden;
}
.dlo .srow__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 16px;
  overflow: hidden;
}
.dlo .srow__val {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  white-space: nowrap;
  flex: none;
}
.dlo .srow__chev {
  color: var(--c-text-3);
  flex: none;
}
.dlo .srow--danger,
.dlo .srow--danger > .icon:first-child {
  color: var(--c-danger);
}
.dlo .srow--on {
  box-shadow: inset 0 0 0 2px var(--c-primary);
  background: #fffc;
  border-radius: 16px;
}
.dlo .radio {
  border: 2px solid #14213d40;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 22px;
  height: 22px;
  display: inline-flex;
}
.dlo .radio--on {
  border-color: var(--c-primary);
  background: var(--c-primary);
  box-shadow: inset 0 0 0 4px #fff;
}
.dlo .sw {
  background: #14213d2e;
  border-radius: 999px;
  flex: none;
  width: 50px;
  height: 30px;
  position: relative;
}
.dlo .sw:after {
  content: '';
  background: #fff;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  position: absolute;
  top: 3px;
  left: 3px;
  box-shadow: 0 1px 3px #00000040;
}
.dlo .sw--on {
  background: var(--c-action);
}
.dlo .sw--on:after {
  left: 23px;
}
.dlo .chips {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  display: grid;
}
.dlo .chip {
  height: 44px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  white-space: nowrap;
  cursor: pointer;
  background: #ffffffb3;
  border: 1px solid #14213d24;
  border-radius: 999px;
  justify-content: center;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  display: inline-flex;
}
.dlo .chip--on {
  border-color: var(--c-primary);
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.dlo .seg {
  background: #14213d12;
  border-radius: 999px;
  gap: 4px;
  padding: 3px;
  display: flex;
}
.dlo .seg span {
  height: 40px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  white-space: nowrap;
  border-radius: 999px;
  flex: 1;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.dlo .seg .seg__on {
  color: var(--c-text-1);
  background: #ffffffeb;
  box-shadow: 0 1px 3px #0000001a;
}
.dlo .field {
  background: #ffffffe0;
  border-radius: 18px;
  align-items: center;
  gap: 10px;
  min-height: 52px;
  padding: 6px 14px;
  display: flex;
  box-shadow: inset 0 0 0 1px #14213d14;
}
.dlo .field + .field {
  margin-top: 8px;
}
.dlo .field > .icon {
  color: var(--c-text-3);
  flex: none;
}
.dlo .field__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.dlo .field__text small {
  font-size: 12px;
  line-height: 14px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.dlo .field__text span {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 20px;
  overflow: hidden;
}
.dlo .field__text .ph {
  color: var(--c-text-3);
}
.dlo .field--focus {
  box-shadow: inset 0 0 0 2px var(--c-primary);
}
.dlo .caret {
  vertical-align: middle;
  background: var(--c-primary);
  width: 2px;
  height: 20px;
  margin-left: 1px;
  display: inline-block;
}
.dlo .facts {
  grid-template-columns: repeat(3, 1fr);
  display: grid;
}
.dlo .facts--2 {
  grid-template-columns: repeat(2, 1fr);
}
.dlo .facts span {
  border-left: 1px solid #14213d1a;
  flex-direction: column;
  min-width: 0;
  padding: 2px 12px;
  display: flex;
}
.dlo .facts span:first-child {
  border-left: none;
  padding-left: 0;
}
.dlo--night .facts span {
  border-left-color: #ffffff1f;
}
.dlo .facts small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.dlo .facts b {
  font-size: var(--fs-title);
  line-height: 24px;
  font-weight: var(--fw-heavy);
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.dlo .facts--sm b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.dlo .facts .facts--danger b {
  color: var(--c-danger);
}
.dlo .facts .facts--ok b {
  color: var(--c-success);
}
.dlo .toast {
  z-index: 5;
  min-height: 48px;
  font-size: var(--fs-small);
  border-radius: 999px;
  align-items: center;
  gap: 10px;
  padding: 0 8px 0 16px;
  display: flex;
  position: absolute;
  left: 12px;
  right: 12px;
}
.dlo .toast > span {
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.dlo .stop {
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 0 6px;
  display: flex;
}
.dlo .stop + .stop {
  border-top: 1px solid #14213d12;
}
.dlo .stop__time {
  width: 40px;
  font-size: var(--fs-small);
  font-weight: var(--fw-heavy);
  text-align: center;
  font-variant-numeric: tabular-nums;
  flex: none;
}
.dlo .stop__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.dlo .stop__text b {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 20px;
  overflow: hidden;
}
.dlo .stop__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 16px;
  overflow: hidden;
}
.dlo .icon-btn {
  width: 44px;
  height: 44px;
  color: var(--c-text-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.dlo .dialog {
  z-index: 7;
  border-radius: 28px;
  padding: 22px 20px 18px;
  position: absolute;
  top: 50%;
  left: 24px;
  right: 24px;
  transform: translateY(-50%);
}
.dlo .cells {
  grid-template-columns: repeat(15, 1fr);
  gap: 3px;
  display: grid;
}
.dlo .cells i {
  background: #14213d1f;
  border-radius: 3px;
  height: 6px;
}
.dlo .cells i.on {
  background: var(--c-success);
}
.dlo .cells i.now {
  background: var(--c-pin);
}
.dlo .spin {
  box-sizing: border-box;
  border: 3px solid #14213d26;
  border-top-color: var(--c-route);
  border-radius: 50%;
  flex: none;
  width: 22px;
  height: 22px;
}
.dlo .badge {
  background: var(--c-primary-soft);
  height: 22px;
  font-size: 12px;
  font-weight: var(--fw-heavy);
  color: var(--c-primary);
  white-space: nowrap;
  border-radius: 999px;
  align-items: center;
  padding: 0 8px;
  display: inline-flex;
}
.dlo .badge--pin {
  background: var(--c-pin);
  color: #fff;
}
.dlo .badge--ok {
  background: var(--c-success-soft);
  color: var(--c-success);
}
.dlo .badge--muted {
  color: var(--c-text-2);
  background: #14213d14;
}
</style>
