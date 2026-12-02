<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { useInDarkScope } from '@/modules/theme/design-systems'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { FAILURE_REASONS, currentDriver, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { createMapProjection, formatTimeWindow } from '@/modules/utils/map-projection-and-time'
import type { IconLabel, MapFraming, StopStatus } from '@/types/daylight'

type FlowScreen =
  | 'stops'
  | 'photo'
  | 'signature'
  | 'scan'
  | 'scan-missing'
  | 'fail'
  | 'next'
  | 'summary'
  | 'plan'
  | 'plan-list'
  | 'settings'

interface SettingsRow extends IconLabel {
  value?: string
}

const props = defineProps<{
  screen?: FlowScreen
}>()
const isNight = useInDarkScope()
const currentStop = demoDestinations[currentStopIndex]
const nextStop = demoDestinations[4]
const stopStatuses = computed((): StopStatus[] =>
  props.screen === `summary`
    ? demoDestinations.map((destination, index) => (index === 9 ? `failed` : `completed`))
    : props.screen === `next`
      ? demoDestinations.map((destination, index) => (index <= currentStopIndex ? `completed` : `pending`))
      : props.screen === `plan` || props.screen === `plan-list`
        ? demoDestinations.map(() => `pending`)
        : demoDestinations.map((destination, index) => (index < currentStopIndex ? `completed` : `pending`)),
)
const clockTime = computed(
  () =>
    ({
      stops: `9:50`,
      photo: `9:57`,
      signature: `9:58`,
      scan: `9:56`,
      'scan-missing': `9:57`,
      fail: `9:56`,
      next: `9:59`,
      summary: `12:52`,
      plan: `7:45`,
      'plan-list': `7:48`,
      settings: `9:50`,
    })[props.screen],
)
const isScan = computed(() => props.screen === `scan` || props.screen === `scan-missing`)
const isCamera = computed(() => props.screen === `photo` || isScan.value)
const mapFraming = computed<MapFraming>(() =>
  props.screen === `stops`
    ? {
        pad: 34,
        insetTop: 100,
        insetBottom: 470,
      }
    : props.screen === `next`
      ? {
          focus: [currentStop, nextStop, demoDestinations[5]],
          pad: 80,
          insetTop: 110,
          insetBottom: 300,
        }
      : props.screen === `summary`
        ? {
            pad: 40,
            insetTop: 100,
            insetBottom: 380,
          }
        : props.screen === `plan`
          ? {
              focus: [demoDestinations[0], demoDestinations[1], demoDestinations[4]],
              pad: 70,
              insetTop: 320,
              insetBottom: 120,
            }
          : props.screen === `plan-list`
            ? {
                pad: 34,
                insetTop: 100,
                insetBottom: 480,
              }
            : {
                focus: [demoDestinations[2], currentStop, nextStop],
                pad: 70,
                insetTop: 100,
                insetBottom: 300,
              },
)
const project = computed(() => createMapProjection(mapFraming.value))
const stopPoint = (index: number) => project.value(demoDestinations[index])
const upcomingStops = demoDestinations.slice(currentStopIndex, 9)
const failureReasons = FAILURE_REASONS.map((reason) => reason.replace(`Recipient `, ``))
const missingReasons = [`Not in vehicle`, `Label damaged`, `Customer refused`, `Other`]
const plannedStops = demoDestinations.slice(0, 4)
const settingsRows: SettingsRow[] = [
  {
    icon: `navigate`,
    label: `Navigation`,
    value: `Route4Me`,
  },
  {
    icon: `route`,
    label: `Route Defaults`,
    value: `5 min destinations`,
  },
  {
    icon: `shield`,
    label: `Help`,
  },
  {
    icon: `note`,
    label: `Share Feedback`,
  },
]
</script>

<template>
  <NextScope>
    <div class="dx" :class="{ 'dx--cam': isCamera, 'dx--night': isNight }">
      <template v-if="!isCamera">
        <MapView
          class="dx__map"
          :statuses="stopStatuses"
          :current="currentStopIndex"
          :started="screen !== `plan` && screen !== `plan-list`"
          :focus="mapFraming.focus"
          :pad="mapFraming.pad"
          :inset-top="mapFraming.insetTop"
          :inset-bottom="mapFraming.insetBottom"
          :bare="screen === `plan`"
          dots
        />
        <div
          class="dx__wash"
          :class="{ 'dx__wash--strong': screen === `signature` || screen === `fail` || screen === `settings` }"
        ></div>
      </template>
      <StatusBar :dark="isCamera" :time="clockTime" />
      <template v-if="screen === `stops`">
        <header class="top">
          <button class="round gl" type="button" aria-label="Back to map">
            <Icon name="chevron-down" :size="20" />
          </button>
          <span class="title gl">
            <b>15 destinations</b>
            <small>3 done · finish 12:40 PM</small>
          </span>
          <button class="round gl" type="button" aria-label="Search">
            <Icon name="search" :size="20" />
          </button>
        </header>
        <section class="sheet sheet--stops gl">
          <span class="grab"></span>
          <div class="seg">
            <span class="seg__on">Upcoming 12</span>
            <span>Done 3</span>
            <span>All</span>
          </div>
          <div class="list">
            <div v-for="(stop, index) in upcomingStops" :key="stop.id" class="stop" :class="{ 'stop--now': index === 0 }">
              <span class="stop__time">{{ stop.eta.replace(` AM`, ``).replace(` PM`, ``) }}</span>
              <span class="stop__text">
                <b>{{ stop.street }}</b>
                <small>{{ stop.customer }} · {{ formatTimeWindow(stop.window) }}</small>
              </span>
              <span v-if="index === 0" class="stop__now">Now</span>
              <Icon v-else name="chevron-right" :size="16" class="stop__chev" />
            </div>
          </div>
          <div class="stops__foot">
            <span class="stops__foot-text">
              <b>{{ currentStop.street }}</b>
              <small>Now · ETA {{ currentStop.eta }}</small>
            </span>
            <AppButton icon="navigate">Navigate</AppButton>
          </div>
        </section>
      </template>
      <template v-if="screen === `photo`">
        <div class="scene">
          <div class="door"></div>
          <div class="box box--a"></div>
          <div class="box box--b"></div>
          <div class="box box--c"></div>
          <span class="detect">3 packages in frame</span>
        </div>
        <header class="top top--cam">
          <button class="round gl gl--dark" type="button" aria-label="Close">
            <Icon name="close" :size="20" />
          </button>
          <span class="title gl gl--dark">
            <b>Delivery photo</b>
            <small>Required · 200 E 61st St</small>
          </span>
          <button class="round gl gl--dark" type="button" aria-label="Flash">
            <Icon name="flash-off" :size="20" />
          </button>
        </header>
        <section class="shutterbar gl gl--dark">
          <span class="thumb">
            <Icon name="image" :size="20" />
          </span>
          <button class="shutter" type="button" aria-label="Take photo"></button>
          <button class="round gl gl--dark" type="button" aria-label="Switch to scan">
            <Icon name="scan" :size="20" />
          </button>
        </section>
      </template>
      <template v-if="isScan">
        <div class="scene scene--scan" :class="{ 'scene--dim': screen === `scan-missing` }">
          <div class="label">
            <span class="label__bars"></span>
            <span class="label__id">1Z 9263 81A4 0332 7710</span>
          </div>
          <div class="frame">
            <i></i>
            <i></i>
            <i></i>
            <i></i>
          </div>
        </div>
        <header class="top top--cam">
          <button class="round gl gl--dark" type="button" aria-label="Close">
            <Icon name="close" :size="20" />
          </button>
          <span class="title gl gl--dark">
            <b>Scan packages</b>
            <small>2 of 3 matched · {{ currentStop.street }}</small>
          </span>
          <button class="round gl gl--dark" type="button" aria-label="Flash">
            <Icon name="flash-off" :size="20" />
          </button>
        </header>
        <section v-if="screen === `scan`" class="sheet sheet--scan gl gl--dark">
          <div class="pks">
            <div class="pk pk--ok">
              <Icon name="check-circle" :size="18" />
              <span>Package 1 · 1Z…7701</span>
              <small>Matched</small>
            </div>
            <div class="pk pk--ok">
              <Icon name="check-circle" :size="18" />
              <span>Package 2 · 1Z…7705</span>
              <small>Matched</small>
            </div>
            <div class="pk pk--live">
              <span class="pk__spin"></span>
              <span>Package 3 · 1Z…7710</span>
              <small>Scanning</small>
            </div>
            <label class="pk entry">
              <Icon name="keyboard" :size="18" />
              <span class="entry__ph">Type label code</span>
              <button class="entry__add" type="button">Add</button>
            </label>
          </div>
          <AppButton block variant="secondary" icon="check">Finish Scan · 2 of 3</AppButton>
        </section>
        <section v-else class="sheet sheet--scan sheet--ask gl gl--dark">
          <p class="cap cap--warn"><Icon name="alert" :size="16" /> 1 package not scanned</p>
          <h1 class="h1 h1--sm">Why is Package 3 missing?</h1>
          <p class="sub sub--cam">1Z…7710 · for {{ currentStop.customer }}. Dispatch sees the reason on the report.</p>
          <div class="chips chips--cam">
            <button v-for="(reason, index) in missingReasons" :key="reason" class="chip" :class="{ 'chip--pick': index === 0 }" type="button">{{ reason }}</button>
          </div>
          <div class="stack">
            <AppButton block icon="check">Finish with 2 of 3</AppButton>
            <button class="ghost gl gl--dark" type="button">Keep Scanning</button>
          </div>
        </section>
      </template>
      <header v-if="screen === `signature` || screen === `fail`" class="top">
        <button class="round gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="title gl">
          <b>{{ currentStop.street }}</b>
          <small>{{ currentStop.customer }} · {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece` : ` pieces` }}</small>
        </span>
      </header>
      <section v-if="screen === `signature`" class="card gl">
        <p class="cap">Customer signature · required</p>
        <h1 class="h1">{{ currentStop.customer }}</h1>
        <p class="sub">Receives {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece at ` : ` pieces at ` }}{{ currentStop.street }}</p>
        <div class="pad">
          <svg viewBox="0 0 300 120" class="pad__ink">
            <path d="M18 84c18-40 30-52 38-40s-6 42 6 40 22-50 34-46 0 44 14 42 24-34 36-30 4 28 16 26 18-18 30-16 10 12 22 10 20-8 34-12"></path>
          </svg>
          <span class="pad__line"></span>
          <span class="pad__x">×</span>
        </div>
        <div class="row">
          <button class="ghost gl grow" type="button">Clear</button>
          <AppButton class="grow" icon="check">Save</AppButton>
        </div>
      </section>
      <section v-if="screen === `fail`" class="card gl">
        <p class="cap cap--danger"><Icon name="alert" :size="16" /> Can't complete</p>
        <h1 class="h1">{{ currentStop.street }}</h1>
        <p class="sub">Pick what happened. Dispatch and the customer are notified.</p>
        <div class="chips">
          <button v-for="(reason, index) in failureReasons" :key="reason" class="chip" :class="{ 'chip--on': index === 0 }" type="button">{{ reason }}</button>
        </div>
        <div class="adds">
          <button class="add gl" type="button"><Icon name="camera" :size="18" /> Add photo</button>
          <button class="add gl" type="button"><Icon name="note" :size="18" /> Add note</button>
        </div>
        <div class="row">
          <button class="ghost gl grow" type="button">Retry Later</button>
          <AppButton class="grow" variant="danger">Mark as Failed</AppButton>
        </div>
      </section>
      <template v-if="screen === `next`">
        <div class="burst" :style="{ left: `${stopPoint(currentStopIndex).x}px`, top: `${stopPoint(currentStopIndex).y}px` }">
          <Icon name="check" :size="16" :stroke="3.4" />
        </div>
        <div class="toast gl">
          <Icon name="check-circle" :size="18" />
          <span><b>Delivered</b> · 9:58 AM</span>
          <button class="toast__undo" type="button">Undo</button>
        </div>
        <div class="aim" :style="{ left: `${stopPoint(4).x}px`, top: `${stopPoint(4).y}px` }">
          <span class="aim__ring"></span>
        </div>
        <section class="dock gl">
          <p class="cap">Next · 4 min away</p>
          <h1 class="h1">{{ nextStop.street }}</h1>
          <p class="sub">{{ nextStop.customer }} · {{ nextStop.window }}</p>
          <div class="row">
            <button class="ghost gl grow" type="button">Not Now</button>
            <AppButton class="grow go" icon="navigate">Go in 3</AppButton>
          </div>
        </section>
      </template>
      <template v-if="screen === `summary`">
        <header class="top">
          <span class="title gl">
            <b>Route complete</b>
            <small>Thu, Nov 12 · Route 0001</small>
          </span>
        </header>
        <section class="dock gl">
          <p class="cap cap--ok"><Icon name="check-circle" :size="16" /> Back at depot 12:52 PM · 12 min over plan</p>
          <h1 class="h1">14 of 15 delivered</h1>
          <div class="stats">
            <span>
              <b>93%</b>
              <small>on time</small>
            </span>
            <span>
              <b>17.4 mi</b>
              <small>driven</small>
            </span>
            <span>
              <b>3h 52m</b>
              <small>on route</small>
            </span>
          </div>
          <div class="issue">
            <span class="issue__dot"></span>
            <span class="issue__text">
              <b>20 W 95th St</b>
              <small>Recipient not home · photo attached</small>
            </span>
            <Icon name="chevron-right" :size="16" />
          </div>
          <AppButton block icon="flag">End Day</AppButton>
        </section>
      </template>
      <template v-if="screen === `plan`">
        <div v-for="index in [0, 1]" :key="index" class="added" :style="{ left: `${stopPoint(index).x}px`, top: `${stopPoint(index).y}px` }">
          <span></span>
          <b class="added__label gl">{{ demoDestinations[index].street }}</b>
        </div>
        <section class="find gl">
          <div class="find__field">
            <Icon name="search" :size="18" />
            <span>1275 1st</span>
            <i class="caret"></i>
            <span class="find__count">2 added</span>
          </div>
          <div class="sug">
            <Icon name="pin" :size="18" />
            <span>
              <b>1275 1st Ave</b>
              <small>New York, NY 10065 · 1.8 mi</small>
            </span>
            <Icon name="plus" :size="18" class="sug__add" />
          </div>
          <div class="sug">
            <Icon name="pin" :size="18" />
            <span>
              <b>1275 1st Ave</b>
              <small>Brooklyn, NY 11215 · 6.1 mi</small>
            </span>
            <Icon name="plus" :size="18" class="sug__add" />
          </div>
          <div class="ways">
            <button class="way" type="button"><Icon name="mic" :size="18" /> Voice</button>
            <button class="way" type="button"><Icon name="camera" :size="18" /> Scan</button>
            <button class="way" type="button"><Icon name="drop" :size="18" /> Import</button>
          </div>
        </section>
        <section class="dock dock--mini gl">
          <span class="dock__txt">
            <b>2 destinations</b>
            <small>Or long-press the map</small>
          </span>
          <AppButton icon="route">Review</AppButton>
        </section>
      </template>
      <template v-if="screen === `plan-list`">
        <header class="top">
          <button class="round gl" type="button" aria-label="Back">
            <Icon name="chevron-left" :size="20" />
          </button>
          <span class="title gl">
            <b>New route</b>
            <small>Nov 12 · 9:00 AM</small>
          </span>
          <button class="round gl" type="button" aria-label="Search destinations">
            <Icon name="search" :size="20" />
          </button>
          <button class="round gl" type="button" aria-label="Route settings">
            <Icon name="sliders" :size="20" />
          </button>
        </header>
        <section class="sheet sheet--plan gl">
          <span class="grab"></span>
          <div class="list">
            <div v-for="stop in plannedStops" :key="stop.id" class="stop">
              <span class="stop__time">{{ stop.eta.replace(` AM`, ``).replace(` PM`, ``) }}</span>
              <span class="stop__text">
                <b>{{ stop.street }}</b>
                <small>{{ stop.customer }} · 5 min</small>
              </span>
              <Icon name="more" :size="18" class="stop__chev" />
            </div>
            <p class="more">+ 11 more destinations</p>
          </div>
          <div class="opt">
            <Icon name="route" :size="20" class="opt__icon" />
            <span class="opt__text">
              <b>Optimize destination order</b>
              <small>Saves about 23 min</small>
            </span>
            <span class="sw sw--on"></span>
          </div>
          <AppButton class="plan-go" block icon="route">Plan Route</AppButton>
        </section>
      </template>
      <section v-if="screen === `settings`" class="card card--tall gl">
        <div class="me">
          <span class="me__avatar" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
          <span class="me__text">
            <b>{{ currentDriver.name }}</b>
            <small>Driver · Mobile Unlimited</small>
          </span>
          <button class="round gl" type="button" aria-label="Close">
            <Icon name="close" :size="20" />
          </button>
        </div>
        <p class="cap">Map style</p>
        <div class="styles">
          <span class="style style--on">
            <i class="style__day"></i>
            <small>Daylight</small>
          </span>
          <span class="style">
            <i class="style__sat"></i>
            <small>Satellite</small>
          </span>
          <span class="style">
            <i class="style__night"></i>
            <small>Night</small>
          </span>
        </div>
        <p class="cap">App</p>
        <div class="rows">
          <button v-for="row in settingsRows" :key="row.label" class="srow" type="button">
            <Icon :name="row.icon" :size="18" />
            <span>{{ row.label }}</span>
            <small v-if="row.value">{{ row.value }}</small>
            <Icon name="chevron-right" :size="16" class="srow__chev" />
          </button>
        </div>
      </section>
    </div>
  </NextScope>
</template>

<style scoped>
.dx {
  background: var(--c-map-land);
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.dx--cam {
  color: #fff;
  background: #15181d;
}
.dx__map {
  position: absolute;
  inset: 0;
}
.dx__wash {
  pointer-events: none;
  background: linear-gradient(#ffffff8c 0%, #fff0 18% 62%, #ffffff73 100%);
  position: absolute;
  inset: 0;
}
.dx__wash--strong {
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
  background: #f0f4fa80;
}
.gl {
  -webkit-backdrop-filter: blur(18px) saturate(1.5);
  backdrop-filter: blur(18px) saturate(1.5);
  background: #ffffffad;
  border: 1px solid #ffffffbf;
  box-shadow:
    0 10px 30px #14213d1f,
    inset 0 1px #fffc;
}
.gl--dark {
  color: #fff;
  background: #14181f94;
  border-color: #ffffff24;
  box-shadow: 0 10px 30px #0000004d;
}
.dx--night .gl:not(.gl--dark) {
  background: #181c24b3;
  border-color: #ffffff1a;
  box-shadow: 0 10px 30px #0006;
}
.dx--night .seg {
  background: #ffffff14;
}
.dx--night .seg .seg__on {
  color: #fff;
  background: #ffffff2e;
}
.dx--night .stop--now {
  background: #ffffff1a;
}
.dx--night .stop + .stop {
  border-top-color: #ffffff1a;
}
.dx--night .dx__wash {
  background: linear-gradient(#0a0c108c 0%, #0a0c1000 20% 60%, #0a0c1080 100%);
}
.top {
  z-index: 5;
  align-items: center;
  gap: 10px;
  display: flex;
  position: absolute;
  top: 52px;
  left: 12px;
  right: 12px;
}
.round {
  width: 52px;
  height: 52px;
  color: inherit;
  cursor: pointer;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.title {
  border-radius: 999px;
  flex-direction: column;
  flex: 1;
  justify-content: center;
  min-width: 0;
  height: 52px;
  padding: 0 18px;
  display: flex;
}
.title b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.title small {
  font-size: var(--fs-caption);
  opacity: 0.75;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 16px;
  overflow: hidden;
}
.sheet,
.dock,
.card,
.find {
  z-index: 5;
  border-radius: 28px;
  padding: 18px;
  position: absolute;
  left: 10px;
  right: 10px;
}
.dock {
  bottom: 16px;
}
.grab {
  background: #14213d33;
  border-radius: 3px;
  width: 40px;
  height: 5px;
  margin: -6px auto 12px;
  display: block;
}
.sheet--stops {
  flex-direction: column;
  padding-bottom: 8px;
  display: flex;
  top: 320px;
  bottom: 16px;
}
.seg {
  background: #14213d12;
  border-radius: 999px;
  flex: none;
  gap: 4px;
  margin-bottom: 10px;
  padding: 3px;
  display: flex;
}
.seg span {
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  text-align: center;
  color: var(--c-text-2);
  white-space: nowrap;
  border-radius: 999px;
  flex: 1;
  padding: 7px 0;
}
.seg .seg__on {
  color: var(--c-text-1);
  background: #ffffffe6;
  box-shadow: 0 1px 3px #0000001a;
}
.list {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.stops__foot {
  border-top: 1px solid #14213d12;
  flex: none;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 10px 4px 4px;
  display: flex;
}
.dx--night .stops__foot {
  border-top-color: #ffffff14;
}
.stops__foot-text {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.stops__foot-text b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.stops__foot-text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.stop {
  border-radius: 16px;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 0 6px;
  display: flex;
}
.stop + .stop {
  border-top: 1px solid #14213d12;
}
.stop--now {
  box-shadow: inset 0 0 0 2px var(--c-pin);
  background: #ffffffbf;
}
.stop__time {
  width: 40px;
  font-size: var(--fs-small);
  font-weight: var(--fw-heavy);
  text-align: center;
  font-variant-numeric: tabular-nums;
  flex: none;
}
.stop__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.stop__text b {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 20px;
  overflow: hidden;
}
.stop__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 16px;
  overflow: hidden;
}
.stop__now {
  background: var(--c-pin);
  font-size: var(--fs-caption);
  font-weight: var(--fw-heavy);
  color: #fff;
  border-radius: 999px;
  flex: none;
  padding: 3px 10px;
}
.stop__chev {
  color: var(--c-text-3);
  flex: none;
}
.more {
  font-size: var(--fs-small);
  text-align: center;
  color: var(--c-text-2);
  margin: 8px 0 0;
}
.scene {
  background: radial-gradient(110% 70% at 50% 40%, #6d6457 0%, #2a2620 75%);
  position: absolute;
  inset: 0;
}
.door {
  background: linear-gradient(#4d3a2b, #3a2b20);
  border-radius: 6px 6px 0 0;
  width: 220px;
  height: 430px;
  position: absolute;
  top: 150px;
  left: 74px;
  box-shadow: inset 0 0 0 10px #2d2119;
}
.box {
  background: linear-gradient(160deg, #c99a62, #a6773f);
  border-radius: 4px;
  position: absolute;
  box-shadow: inset 0 -6px #0000001f;
}
.box--a {
  width: 120px;
  height: 90px;
  top: 500px;
  left: 70px;
}
.box--b {
  width: 110px;
  height: 70px;
  top: 520px;
  left: 180px;
}
.box--c {
  width: 80px;
  height: 54px;
  top: 452px;
  left: 110px;
}
.detect {
  border: 2px solid var(--c-action);
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  white-space: nowrap;
  background: #00000073;
  border-radius: 999px;
  padding: 5px 12px;
  position: absolute;
  top: 412px;
  left: 50%;
  transform: translate(-50%);
}
.shutterbar {
  z-index: 5;
  border-radius: 999px;
  justify-content: space-between;
  align-items: center;
  padding: 14px 18px;
  display: flex;
  position: absolute;
  bottom: 16px;
  left: 10px;
  right: 10px;
}
.thumb {
  background: #ffffff24;
  border-radius: 14px;
  justify-content: center;
  align-items: center;
  width: 52px;
  height: 52px;
  display: inline-flex;
}
.shutter {
  background: var(--c-action);
  cursor: pointer;
  border: 5px solid #fff;
  border-radius: 50%;
  width: 74px;
  height: 74px;
}
.scene--scan {
  justify-content: center;
  align-items: center;
  display: flex;
}
.label {
  color: #222;
  background: #f3efe6;
  border-radius: 6px;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 240px;
  padding: 18px;
  display: flex;
  transform: translateY(-80px) rotate(-3deg);
}
.label__bars {
  background: repeating-linear-gradient(
    90deg,
    #222 0 2px,
    #0000 2px 4px,
    #222 4px 7px,
    #0000 7px 9px,
    #222 9px 10px,
    #0000 10px 13px
  );
  width: 100%;
  height: 60px;
}
.label__id {
  letter-spacing: 0.04em;
  font-size: 13px;
  font-weight: 700;
}
.frame {
  width: 280px;
  height: 160px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, calc(-50% - 80px));
}
.frame i {
  border: 4px solid var(--c-action);
  width: 30px;
  height: 30px;
  position: absolute;
}
.frame i:first-child {
  border-bottom: none;
  border-right: none;
  top: 0;
  left: 0;
}
.frame i:nth-child(2) {
  border-bottom: none;
  border-left: none;
  top: 0;
  right: 0;
}
.frame i:nth-child(3) {
  border-top: none;
  border-right: none;
  bottom: 0;
  left: 0;
}
.frame i:nth-child(4) {
  border-top: none;
  border-left: none;
  bottom: 0;
  right: 0;
}
.sheet--scan {
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  display: flex;
  bottom: 16px;
}
.pks {
  background: #ffffff14;
  border-radius: 18px;
  flex-direction: column;
  padding: 0 12px;
  display: flex;
}
.pk {
  min-height: 48px;
  font-size: var(--fs-body);
  align-items: center;
  gap: 10px;
  display: flex;
}
.pk + .pk {
  border-top: 1px solid #ffffff1a;
}
.pk span:nth-child(2) {
  white-space: nowrap;
  flex: 1;
  min-width: 0;
}
.pk small {
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  opacity: 0.8;
  flex: none;
}
.pk--ok :deep(svg) {
  color: var(--c-action);
}
.pk--live small {
  color: var(--c-action);
  opacity: 1;
}
.pk__spin {
  border: 2.5px solid #ffffff40;
  border-top-color: var(--c-action);
  border-radius: 50%;
  width: 18px;
  height: 18px;
}
.card {
  top: auto;
  bottom: 16px;
}
.card--tall {
  top: 56px;
  bottom: auto;
}
.opt__go {
  width: 36px;
  height: 36px;
  color: var(--c-text-1);
  background: #fffc;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.cap {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  align-items: center;
  gap: 6px;
  margin: 0;
  display: flex;
}
.cap--danger {
  color: var(--c-danger);
}
.cap--ok {
  color: var(--c-success);
}
.h1 {
  font-size: var(--fs-display);
  line-height: var(--lh-display);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 4px 0 0;
}
.sub {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--c-text-2);
  margin: 2px 0 0;
}
.pad {
  background: #ffffffd9;
  border-radius: 20px;
  height: 170px;
  margin: 16px 0;
  position: relative;
  box-shadow: inset 0 0 0 1px #14213d1a;
}
.pad__ink {
  width: calc(100% - 28px);
  height: calc(100% - 50px);
  position: absolute;
  inset: 16px 14px 34px;
}
.pad__ink path {
  fill: none;
  stroke: var(--c-text-1);
  stroke-width: 3px;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.pad__line {
  background: #14213d40;
  height: 1px;
  position: absolute;
  bottom: 32px;
  left: 40px;
  right: 18px;
}
.pad__x {
  color: var(--c-text-3);
  font-size: 18px;
  position: absolute;
  bottom: 24px;
  left: 18px;
}
.row {
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  display: flex;
}
.ghost {
  height: var(--h-button);
  border-radius: var(--r-control);
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  white-space: nowrap;
  cursor: pointer;
  flex: none;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  display: inline-flex;
}
.grow {
  flex: 1 1 0;
  min-width: 0;
}
.row > .grow {
  padding: 0 10px;
}
.chips {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 16px;
  display: grid;
}
.chip {
  white-space: nowrap;
  height: 44px;
  font-size: var(--fs-small);
  color: var(--c-text-1);
  cursor: pointer;
  background: #ffffffb3;
  border: 1px solid #14213d24;
  border-radius: 999px;
  padding: 0 12px;
  font-weight: 500;
}
.chip--on {
  border-color: var(--c-danger);
  background: var(--c-danger-soft);
  color: var(--c-danger);
  font-weight: var(--fw-strong);
}
.adds {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 20px;
  display: grid;
}
.adds + .row,
.chips + .stack {
  margin-top: 20px;
}
.add {
  height: 44px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  cursor: pointer;
  border-radius: 16px;
  justify-content: center;
  align-items: center;
  gap: 8px;
  display: inline-flex;
}
.burst {
  z-index: 2;
  background: var(--c-success);
  color: #fff;
  width: 30px;
  height: 30px;
  box-shadow:
    0 0 0 10px color-mix(in srgb, var(--c-success) 25%, transparent),
    0 0 0 22px color-mix(in srgb, var(--c-success) 10%, transparent);
  border: 3px solid #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: absolute;
  transform: translate(-50%, -50%);
}
.aim {
  z-index: 2;
  position: absolute;
}
.aim__ring {
  background: var(--c-pin);
  width: 22px;
  height: 22px;
  box-shadow: 0 0 0 10px color-mix(in srgb, var(--c-pin) 22%, transparent);
  border: 4px solid #fff;
  border-radius: 50%;
  position: absolute;
  transform: translate(-50%, -50%);
}
.toast {
  z-index: 5;
  min-height: 52px;
  font-size: var(--fs-small);
  border-radius: 999px;
  align-items: center;
  gap: 10px;
  padding: 0 8px 0 16px;
  display: flex;
  position: absolute;
  top: 56px;
  left: 12px;
  right: 12px;
}
.toast :deep(svg) {
  color: var(--c-success);
  flex: none;
}
.toast span {
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.toast__undo {
  height: 44px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-route);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: none;
  padding: 0 12px;
}
.go {
  position: relative;
  overflow: hidden;
}
.stats {
  grid-template-columns: repeat(3, 1fr);
  margin: 14px 0;
  display: grid;
}
.stats span {
  border-left: 1px solid #14213d1a;
  flex-direction: column;
  min-width: 0;
  padding: 2px 12px;
  display: flex;
}
.stats span:first-child {
  border-left: none;
  padding-left: 0;
}
.dx--night .stats span {
  border-left-color: #ffffff1f;
}
.stats b {
  font-size: var(--fs-title);
  line-height: 24px;
  font-weight: var(--fw-heavy);
  white-space: nowrap;
}
.stats small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.issue {
  border-top: 1px solid #14213d14;
  border-bottom: 1px solid #14213d14;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  padding: 12px 0;
  display: flex;
}
.dx--night .issue {
  border-color: #ffffff1a;
}
.issue__dot {
  background: var(--c-danger);
  border-radius: 50%;
  flex: none;
  width: 10px;
  height: 10px;
}
.issue__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.issue__text b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.issue__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.added {
  z-index: 2;
  position: absolute;
}
.added__label {
  font-size: 13px;
  font-weight: var(--fw-strong);
  white-space: nowrap;
  border-radius: 10px;
  padding: 4px 10px;
  position: absolute;
  top: -14px;
  left: 18px;
}
.added span {
  background: var(--c-pin);
  color: #fff;
  border: 3px solid #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 28px;
  height: 28px;
  font-size: 12px;
  font-weight: 800;
  display: inline-flex;
  position: absolute;
  transform: translate(-50%, -50%);
  box-shadow: 0 4px 10px #0003;
}
.find {
  padding: 10px;
  top: 54px;
}
.find__field {
  height: 50px;
  font-size: var(--fs-body);
  background: #ffffffe6;
  border-radius: 18px;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  font-weight: 500;
  display: flex;
}
.caret {
  background: var(--c-primary);
  width: 2px;
  height: 22px;
  margin-left: -8px;
}
.find__count {
  background: var(--c-primary-soft);
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  white-space: nowrap;
  border-radius: 999px;
  margin-left: auto;
  padding: 3px 10px;
}
.sug {
  align-items: center;
  gap: 12px;
  padding: 10px 8px;
  display: flex;
}
.sug + .sug {
  border-top: 1px solid #14213d12;
}
.sug > :deep(svg:first-child) {
  color: var(--c-text-3);
  flex: none;
}
.sug span {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.sug b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.sug small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.sug__add {
  color: var(--c-primary);
  flex: none;
}
.ways {
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  margin-top: 6px;
  display: grid;
}
.way {
  height: 44px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  white-space: nowrap;
  cursor: pointer;
  background: #ffffffb3;
  border: none;
  border-radius: 14px;
  justify-content: center;
  align-items: center;
  gap: 6px;
  display: inline-flex;
}
.dock--mini {
  border-radius: 999px;
  align-items: center;
  gap: 12px;
  padding: 12px 12px 12px 20px;
  display: flex;
}
.dock__txt {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.dock__txt b {
  font-size: var(--fs-title);
  line-height: 22px;
}
.dock__txt small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.sheet--plan {
  flex-direction: column;
  display: flex;
  top: 300px;
  bottom: 16px;
}
.opt {
  border-top: 1px solid #14213d12;
  flex: none;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  margin: 0 0 12px;
  padding: 0 6px;
  display: flex;
}
.dx--night .opt {
  border-top-color: #ffffff1a;
}
.opt__icon {
  color: var(--c-primary);
  flex: none;
}
.opt__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.opt__text b {
  white-space: nowrap;
}
.plan-go {
  flex: none;
}
.stack {
  flex-direction: column;
  gap: 8px;
  margin-top: 16px;
  display: flex;
}
.stack .ghost {
  color: #fff;
  justify-content: center;
}
.opt__text b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.opt__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.sw {
  background: #14213d33;
  border-radius: 999px;
  flex: none;
  width: 48px;
  height: 28px;
  position: relative;
}
.sw:after {
  content: '';
  background: #fff;
  border-radius: 50%;
  width: 22px;
  height: 22px;
  position: absolute;
  top: 3px;
  left: 3px;
  box-shadow: 0 1px 3px #0003;
}
.sw--on {
  background: var(--c-success);
}
.sw--on:after {
  left: 23px;
}
.entry {
  cursor: text;
}
.entry__ph {
  font-size: var(--fs-body);
  opacity: 0.7;
  flex: 1;
}
.entry__add {
  height: 44px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-action);
  cursor: pointer;
  background: 0 0;
  border: none;
  margin-right: -12px;
  padding: 0 12px;
}
.sheet--ask {
  gap: 0;
  padding: 18px;
}
.scene--dim:after {
  content: '';
  background: #00000073;
  position: absolute;
  inset: 0;
}
.cap--warn {
  color: #ffb27a;
}
.h1--sm {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
}
.sub--cam {
  color: #ffffffbf;
}
.chips--cam .chip {
  color: #fff;
  background: #ffffff14;
  border-color: #fff3;
  height: 44px;
}
.chips--cam .chip--pick {
  border-color: var(--c-action);
  background: color-mix(in srgb, var(--c-action) 22%, transparent);
  font-weight: var(--fw-strong);
}
.me {
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
  display: flex;
}
.me__avatar {
  color: #fff;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 52px;
  height: 52px;
  font-size: 17px;
  font-weight: 800;
  display: inline-flex;
}
.me__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.me__text b {
  font-size: var(--fs-title);
  line-height: 24px;
}
.me__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.styles {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin: 8px 0 18px;
  display: grid;
}
.style {
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  text-align: center;
  background: #ffffff8c;
  border-radius: 18px;
  flex-direction: column;
  gap: 6px;
  padding: 6px;
  display: flex;
}
.style--on {
  box-shadow: inset 0 0 0 2px var(--c-primary);
}
.style i {
  border-radius: 13px;
  height: 64px;
  display: block;
}
.style__day {
  background:
    linear-gradient(115deg, transparent 46%, var(--c-route) 47%, var(--c-route) 51%, transparent 52%),
    repeating-linear-gradient(0deg, #e6ebf1 0 1px, transparent 1px 12px),
    repeating-linear-gradient(90deg, #e6ebf1 0 1px, transparent 1px 12px), #f6f8fb;
}
.style__sat {
  background:
    linear-gradient(115deg, #0000 46%, #fff 47% 51%, #0000 52%), radial-gradient(circle at 30% 30%, #5f7a55, #0000 40%),
    radial-gradient(circle at 70% 70%, #6e6a5b, #0000 45%), #4b5a4a;
}
.style__night {
  background:
    linear-gradient(115deg, #0000 46%, #7fb0ff 47% 51%, #0000 52%),
    repeating-linear-gradient(0deg, #272d37 0 1px, #0000 1px 12px),
    repeating-linear-gradient(90deg, #272d37 0 1px, #0000 1px 12px), #161a21;
}
.rows {
  background: #ffffff8c;
  border-radius: 18px;
  margin-top: 6px;
  overflow: hidden;
}
.srow {
  text-align: left;
  width: 100%;
  min-height: 52px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 12px;
  padding: 0 14px;
  display: flex;
}
.srow + .srow {
  border-top: 1px solid #14213d12;
}
.srow > :deep(svg:first-child) {
  color: var(--c-primary);
  flex: none;
}
.srow span {
  font-size: var(--fs-body);
  flex: 1;
  font-weight: 500;
}
.srow small {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  white-space: nowrap;
}
.srow__chev {
  color: var(--c-text-3);
  flex: none;
}
</style>
