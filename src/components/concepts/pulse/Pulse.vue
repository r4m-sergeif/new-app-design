<script lang="ts">
const CURRENT_INDEX = 3

const STRIP_WIDTH = 302
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { provideDarkScope } from '@/modules/theme/design-systems'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { formatTimeWindow, parseClockToMinutes, parseTimeWindow } from '@/modules/utils/map-projection-and-time'
import type { PulseFeedEvent, PulseStripStop, PulseStripTick } from '@/types/pulse'

interface StripRange {
  a: number
  b: number
}

const props = defineProps<{
  screen?: string
}>()
provideDarkScope()
const currentStop = demoDestinations[CURRENT_INDEX]
const isUnderway = computed(() => props.screen !== `today`)
const nowMinutes = computed(() => (props.screen === `today` ? 520 : props.screen === `arrive` ? 596 : 590))
const formatClock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) > 12 ? Math.floor(minutes / 60) - 12 : Math.floor(minutes / 60)).padStart(2, `0`)}:${String(minutes % 60).padStart(2, `0`)}`
const stopStatuses = demoDestinations.map((destination, index) => (index < CURRENT_INDEX ? `completed` : `pending`))
const activeTab = computed(() => (props.screen === `nav` ? `map` : props.screen === `menu` ? `feed` : `day`))
const showChrome = computed(() => ![`stop`, `arrive`].includes(props.screen))
const stripRange = computed<StripRange>(() =>
  props.screen === `today`
    ? {
        a: 510,
        b: 780,
      }
    : {
        a: 540,
        b: 690,
      },
)
const toStripX = (minutes: number) => ((minutes - stripRange.value.a) / (stripRange.value.b - stripRange.value.a)) * STRIP_WIDTH
const stripTicks = computed(() => {
  const ticks: PulseStripTick[] = []
  for (let minute = Math.ceil(stripRange.value.a / 60) * 60; minute <= stripRange.value.b; minute += props.screen === `today` ? 60 : 30) {
    const hour = Math.floor(minute / 60)
    ticks.push({
      m: minute,
      label: minute % 60 ? `${hour > 12 ? hour - 12 : hour}:30` : `${hour > 12 ? hour - 12 : hour} ${hour >= 12 ? `PM` : `AM`}`,
    })
  }
  return ticks
})
const stripStops = computed(() =>
  demoDestinations
    .map((destination, index): PulseStripStop => {
      const window = parseTimeWindow(destination.window),
        focus = isUnderway.value ? index >= CURRENT_INDEX && index < 6 : index < 3
      return {
        i: index,
        eta: parseClockToMinutes(destination.eta),
        w: window,
        lane: (index - (isUnderway.value ? CURRENT_INDEX : 0)) % 3,
        done: isUnderway.value && index < CURRENT_INDEX,
        now: isUnderway.value && index === CURRENT_INDEX,
        focus,
        late: parseClockToMinutes(destination.eta) > window.end,
      }
    })
    .filter((stop) => stop.eta >= stripRange.value.a - 5 && stop.eta <= stripRange.value.b + 5),
)
const feedEvents: PulseFeedEvent[] = [
  {
    t: `09:50`,
    icon: `navigate`,
    title: `Driving to 200 E 61st St`,
    sub: `0.6 mi · ETA 09:55`,
    tone: `live`,
  },
  {
    t: `09:47`,
    icon: `message`,
    title: `Dispatch`,
    sub: `“Gate code at 1430 2nd Ave is 4521”`,
    tone: `msg`,
  },
  {
    t: `09:44`,
    icon: `message`,
    title: `Sam Okafor replied`,
    sub: `“The doorman can take it if I’m out”`,
    tone: `msg`,
  },
  {
    t: `09:41`,
    icon: `check`,
    title: `Delivered · 150 E 52nd St`,
    sub: `Photo, signature`,
    tone: `ok`,
  },
  {
    t: `09:26`,
    icon: `check`,
    title: `Delivered · 405 Lexington Ave`,
    sub: `Left at the loading dock`,
    tone: `ok`,
  },
  {
    t: `09:12`,
    icon: `check`,
    title: `Delivered · 222 E 34th St`,
    sub: `Handed to recipient`,
    tone: `ok`,
  },
]
</script>

<template>
  <NextScope>
    <div class="p">
      <StatusBar :time="formatClock(nowMinutes).replace(/^0/, ``)" />
      <header v-if="showChrome" class="p-head">
        <span class="p-head__clock">{{ formatClock(nowMinutes) }}</span>
        <span class="p-head__ctx">Thu 12 Nov<br />Route 0001</span>
        <span class="p-head__me" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
      </header>
      <header v-else class="p-push">
        <button class="p-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="p-push__t">
          <b>{{ currentStop.street }}</b>
          <small>{{ screen === `stop` ? currentStop.customer : `${currentStop.customer} · ${currentStop.pieces} ${currentStop.pieces === 1 ? 'piece' : 'pieces'}` }}</small>
        </span>
        <button class="p-icon" type="button" aria-label="Call">
          <Icon name="phone" :size="20" />
        </button>
        <button v-if="screen === `stop`" class="p-icon" type="button" aria-label="Destination info">
          <Icon name="info" :size="20" />
        </button>
        <button class="p-icon" type="button" aria-label="More">
          <Icon name="more" :size="20" />
        </button>
      </header>
      <template v-if="screen === `today` || screen === `route`">
        <section class="p-hero">
          <template v-if="screen === `today`">
            <span class="p-hero__k">Shift starts in</span>
            <span class="p-hero__v">20 min</span>
            <span class="p-hero__m">15 destinations · 17 mi · back at 12:40</span>
          </template>
          <template v-else>
            <span class="p-hero__k">Against plan</span>
            <span class="p-hero__v p-hero__v--ok">−5 min</span>
            <span class="p-hero__m">Ahead · 12 destinations left · back at 12:40</span>
          </template>
        </section>
        <section class="p-strip">
          <div class="p-strip__track" :style="{ width: `${STRIP_WIDTH}px` }">
            <span v-for="tick in stripTicks" :key="tick.m" class="p-strip__tick" :style="{ left: `${toStripX(tick.m)}px` }"><i></i>{{ tick.label }}</span>
            <span
              v-for="stop in stripStops.filter(stop => stop.focus || stop.late)"
              :key="`w${stop.i}`"
              class="p-strip__win"
              :class="{ 'p-strip__win--done': stop.done, 'p-strip__win--now': stop.now }"
              :style="{ left: `${Math.max(0, toStripX(stop.w.start))}px`, width: `${Math.max(6, toStripX(stop.w.end) - Math.max(0, toStripX(stop.w.start)))}px`, top: `${8 + stop.lane * 12}px` }"
            ></span>
            <span class="p-strip__axis"></span>
            <span
              v-for="stop in stripStops"
              :key="`e${stop.i}`"
              class="p-strip__dot"
              :class="{ 'p-strip__dot--done': stop.done, 'p-strip__dot--now': stop.now }"
              :style="{ left: `${toStripX(stop.eta)}px` }"
            ></span>
            <span class="p-strip__now" :style="{ left: `${toStripX(nowMinutes)}px` }">
              <em>Now</em>
            </span>
          </div>
          <p class="p-strip__legend"><i class="lg-bar"></i> window of the next destinations <i class="lg-dot"></i> arrival <i class="lg-now"></i> current</p>
        </section>
        <section class="p-next">
          <span class="p-next__n">{{ screen === `today` ? `09:12` : `09:55` }}</span>
          <span class="p-next__t">
            <b>{{ screen === `today` ? demoDestinations[0].street : currentStop.street }}</b>
            <small v-if="screen === `today`">First destination · window {{ formatTimeWindow(demoDestinations[0].window) }}</small>
            <small v-else>Next · window opens in 10 min · {{ currentStop.customer }}</small>
          </span>
        </section>
        <section v-if="screen === `route`" class="p-log p-log--peek">
          <div v-for="event in feedEvents.slice(1, 2)" :key="event.t" class="p-ev" :class="`p-ev--${event.tone ?? `base`}`">
            <span class="p-ev__t">{{ event.t }}</span>
            <Icon :name="event.icon" :size="16" />
            <span class="p-ev__b">
              <b>{{ event.title }}</b>
              <small>{{ event.sub }}</small>
            </span>
          </div>
        </section>
        <div class="p-cta">
          <button class="p-go" type="button"><Icon name="navigate" :size="22" /> {{ screen === `today` ? `Start shift` : `Navigate` }}</button>
        </div>
      </template>
      <template v-if="screen === `stop`">
        <div class="p-seg">
          <button class="on" type="button"><Icon name="clock" :size="18" /> Window</button>
          <button type="button"><Icon name="map" :size="18" /> Map</button>
          <button type="button"><Icon name="image" :size="18" /> Street</button>
        </div>
        <section class="p-time p-time--stop">
          <span class="p-time__k">Window opens in</span>
          <span class="p-time__v">10 min</span>
          <div class="p-gauge">
            <span class="p-gauge__win" :style="{ left: `25%`, width: `50%` }">10:00 – 11:00</span>
            <span class="p-gauge__now" :style="{ left: `16.7%` }">
              <em>Now 09:50</em>
            </span>
            <span class="p-gauge__eta" :style="{ left: `20.8%` }">
              <em>ETA 09:55</em>
            </span>
          </div>
          <div class="p-gauge__ticks">
            <span>09:30</span>
            <span>10:00</span>
            <span>10:30</span>
            <span>11:00</span>
            <span>11:30</span>
          </div>
        </section>
        <section class="p-facts">
          <span>
            <small>Customer</small>
            <b>{{ currentStop.customer }}</b>
          </span>
          <span>
            <small>Pieces</small>
            <b>{{ currentStop.pieces }}</b>
          </span>
          <span>
            <small>Order</small>
            <b>{{ currentStop.orderId }}</b>
          </span>
        </section>
        <section class="p-log">
          <p class="p-log__cap">Destination log</p>
          <div class="p-ev p-ev--msg">
            <span class="p-ev__t">09:44</span>
            <Icon name="message" :size="16" />
            <span class="p-ev__b">
              <b>“The doorman can take it if I’m out”</b>
              <small>Sam Okafor</small>
            </span>
          </div>
          <div class="p-ev">
            <span class="p-ev__t">09:30</span>
            <Icon name="share" :size="16" />
            <span class="p-ev__b">
              <b>ETA text sent</b>
              <small>Read 09:31</small>
            </span>
          </div>
          <div class="p-ev">
            <span class="p-ev__t">—</span>
            <Icon name="note" :size="16" />
            <span class="p-ev__b">
              <b>Order note</b>
              <small>{{ currentStop.note }}</small>
            </span>
          </div>
        </section>
        <div class="p-cta p-cta--flat">
          <div class="p-pair">
            <button class="p-sec" type="button"><Icon name="message" :size="20" /> Text</button>
            <button class="p-go" type="button"><Icon name="navigate" :size="22" /> Navigate</button>
          </div>
        </div>
      </template>
      <template v-if="screen === `nav`">
        <MapView
          class="p-map"
          :statuses="stopStatuses"
          :current="CURRENT_INDEX"
          started
          mode="nav"
          :vehicle="{ x: 271, y: 432, angle: 18 }"
          :inset-top="250"
          :inset-bottom="300"
        />
        <div class="p-fade"></div>
        <section class="p-navtop">
          <div class="p-navtop__time">
            <span>
              <b>09:55</b>
              <small>ETA · {{ currentStop.street }}</small>
            </span>
            <span class="p-delta">−5 min</span>
          </div>
          <div class="p-navtop__turn">
            <Icon name="turn-right" :size="34" :stroke="2.6" />
            <span class="p-navtop__txt">
              <b>0.2 mi</b>
              <span>Right onto {{ currentStop.street2 }}</span>
            </span>
          </div>
        </section>
        <section class="p-navbot">
          <div
            v-for="destination in demoDestinations.slice(CURRENT_INDEX, 6)"
            :key="destination.id"
            class="p-up"
            :class="{ 'p-up--now': destination.id === currentStop.id }"
          >
            <span class="p-up__t">{{ formatClock(parseClockToMinutes(destination.eta)) }}</span>
            <span class="p-up__s">{{ destination.street }}</span>
            <span class="p-up__w">{{ formatTimeWindow(destination.window) }}</span>
          </div>
          <p class="p-arriving">Arrival is detected at the door · 0.6 mi to go</p>
        </section>
      </template>
      <template v-if="screen === `arrive`">
        <section class="p-time p-time--small">
          <span class="p-time__k">Arrived 09:55 · window opens in</span>
          <span class="p-time__v">4 min</span>
        </section>
        <section class="p-order">
          <div class="p-order__grid">
            <span>
              <small>First name</small>
              <b>Sam</b>
            </span>
            <span>
              <small>Last name</small>
              <b>Okafor</b>
            </span>
            <span>
              <small>Receipt ID</small>
              <b>{{ currentStop.receipt }}</b>
            </span>
          </div>
          <button class="p-order__more" type="button"><Icon name="box" :size="18" /> Order details<Icon name="chevron-right" :size="18" /></button>
        </section>
        <section class="p-log p-log--tasks">
          <div class="p-ev p-ev--ok">
            <span class="p-ev__t">09:56</span>
            <Icon name="scan" :size="16" />
            <span class="p-ev__b">
              <b>Scanned 3 of 3</b>
              <small>All packages match</small>
            </span>
            <button class="p-ev__ghost" type="button">Rescan</button>
          </div>
          <div class="p-ev">
            <span class="p-ev__t"></span>
            <Icon name="drop" :size="16" />
            <span class="p-ev__b">
              <b>Unload items</b>
              <small>{{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece · Delivery` : ` pieces · Delivery` }}</small>
            </span>
            <button class="p-ev__ghost" type="button">Unload</button>
          </div>
          <div class="p-ev p-ev--todo">
            <span class="p-ev__t">next</span>
            <Icon name="camera" :size="16" />
            <span class="p-ev__b">
              <b>Photo at the door</b>
              <small>Required</small>
            </span>
            <button class="p-ev__do" type="button">Photo</button>
          </div>
          <div class="p-ev p-ev--todo">
            <span class="p-ev__t"></span>
            <Icon name="signature" :size="16" />
            <span class="p-ev__b">
              <b>Signature</b>
              <small>Required · doorman OK</small>
            </span>
            <button class="p-ev__ghost" type="button">Sign</button>
          </div>
          <div class="p-ev p-ev--todo">
            <span class="p-ev__t"></span>
            <Icon name="note" :size="16" />
            <span class="p-ev__b">
              <b>Driver note</b>
              <small>Required</small>
            </span>
            <button class="p-ev__ghost" type="button">Add</button>
          </div>
          <div class="p-ev">
            <span class="p-ev__t"></span>
            <Icon name="door" :size="16" />
            <span class="p-ev__b">
              <b>Delivery code</b>
              <small>Not set</small>
            </span>
            <button class="p-ev__ghost" type="button">Set</button>
          </div>
        </section>
        <div class="p-cta p-cta--flat">
          <div class="p-pair">
            <button class="p-sec p-sec--danger" type="button">Can't deliver</button>
            <button class="p-go p-go--off" type="button" disabled>3 required left</button>
          </div>
        </div>
      </template>
      <template v-if="screen === `menu`">
        <section class="p-shift">
          <span>
            <small>On shift</small>
            <b>50 min</b>
          </span>
          <span>
            <small>Delivered</small>
            <b>3/15</b>
          </span>
          <span>
            <small>Driven</small>
            <b>4.1 mi</b>
          </span>
        </section>
        <section class="p-acct">
          <button type="button"><Icon name="menu" :size="16" /> Menu</button>
          <button type="button"><Icon name="sliders" :size="16" /> Settings</button>
          <button type="button"><Icon name="logout" :size="16" /> End shift</button>
        </section>
        <section class="p-log p-log--feed">
          <div v-for="event in feedEvents" :key="event.t" class="p-ev" :class="`p-ev--${event.tone ?? `base`}`">
            <span class="p-ev__t">{{ event.t }}</span>
            <Icon :name="event.icon" :size="16" />
            <span class="p-ev__b">
              <b>{{ event.title }}</b>
              <small>{{ event.sub }}</small>
            </span>
          </div>
        </section>
      </template>
      <nav v-if="showChrome" class="p-dock" aria-label="Main">
        <button :class="{ on: activeTab === `day` }" type="button"><Icon name="clock" :size="20" /> Day</button>
        <button :class="{ on: activeTab === `map` }" type="button"><Icon name="map" :size="20" /> Map</button>
        <button :class="{ on: activeTab === `feed` }" type="button"><Icon name="list" :size="20" /> Feed<i v-if="!(activeTab === `feed`)">2</i></button>
      </nav>
    </div>
  </NextScope>
</template>

<style scoped>
.p {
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
  --p-mono: 'Open Sans', system-ui, sans-serif;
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
}
.p > :deep(*) {
  flex-shrink: 0;
}
.p-head {
  margin: 52px var(--p-g) 0;
  align-items: center;
  gap: 12px;
  display: flex;
}
.p-head__clock {
  font-family: var(--p-mono);
  letter-spacing: -0.02em;
  font-size: 34px;
  font-weight: 700;
  line-height: 40px;
}
.p-head__ctx {
  color: var(--p-ink-2);
  flex: 1;
  font-size: 12px;
  line-height: 16px;
}
.p-head__me {
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 44px;
  height: 44px;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
}
.p-push {
  margin: 52px var(--p-g) 0;
  align-items: center;
  gap: 8px;
  display: flex;
}
.p-icon {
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
.p-push__t {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding-left: 4px;
  display: flex;
}
.p-push__t b {
  font-family: var(--p-mono);
  font-size: 15px;
  line-height: 20px;
}
.p-push__t small {
  color: var(--p-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  overflow: hidden;
}
.p-hero {
  margin: 24px var(--p-g) 0;
  flex-direction: column;
  display: flex;
}
.p-hero__k,
.p-time__k {
  color: var(--p-ink-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}
.p-hero__v {
  font-family: var(--p-mono);
  letter-spacing: -0.04em;
  margin-top: 4px;
  font-size: 64px;
  font-weight: 700;
  line-height: 68px;
}
.p-hero__v--ok {
  color: var(--p-ok);
}
.p-hero__m {
  color: var(--p-ink-2);
  margin-top: 4px;
  font-size: 13px;
  line-height: 20px;
}
.p-strip {
  margin: 24px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  padding: 20px 12px 12px;
}
.p-strip__track {
  height: 112px;
  margin: 0 auto;
  position: relative;
}
.p-strip {
  overflow: hidden;
}
.p-strip__tick {
  width: 0;
  font-family: var(--p-mono);
  color: var(--p-ink-3);
  font-size: 12px;
  position: absolute;
  top: 0;
  bottom: 0;
}
.p-strip__tick i {
  background: var(--p-line);
  width: 1px;
  position: absolute;
  top: 0;
  bottom: 22px;
  left: 0;
}
.p-strip__tick {
  white-space: nowrap;
  justify-content: center;
  align-items: flex-end;
  display: flex;
}
.p-strip__win {
  background: color-mix(in srgb, var(--p-blue) 28%, transparent);
  border-radius: 4px;
  height: 8px;
  position: absolute;
}
.p-strip__win--done {
  background: color-mix(in srgb, var(--p-ok) 22%, transparent);
}
.p-strip__win--now {
  background: var(--p-blue);
}
.p-strip__axis {
  background: var(--p-line);
  height: 2px;
  position: absolute;
  top: 62px;
  left: 0;
  right: 0;
}
.p-strip__dot {
  border: 2px solid var(--p-blue);
  background: var(--p-bg);
  border-radius: 50%;
  width: 12px;
  height: 12px;
  margin-left: -6px;
  position: absolute;
  top: 57px;
}
.p-strip__dot b {
  font-family: var(--p-mono);
  color: var(--p-ink-2);
  font-size: 12px;
  font-weight: 700;
  position: absolute;
  top: 14px;
  left: 50%;
  transform: translate(-50%);
}
.p-strip__dot--done {
  border-color: var(--p-ok);
  background: var(--p-ok);
}
.p-strip__dot--now {
  background: #ff6400;
  border-color: #fff;
  width: 16px;
  height: 16px;
  margin-left: -8px;
  top: 55px;
}
.p-strip__dot--now b {
  color: #fff;
}
.p-strip__now {
  width: 2px;
  margin-left: -1px;
  position: absolute;
  top: -6px;
  bottom: 20px;
}
.p-strip__now:before,
.p-gauge__now:before,
.p-gauge__eta:before {
  content: '';
  background: #fff;
  position: absolute;
  inset: 0;
}
.p-gauge__eta:before {
  background: var(--p-blue);
}
.p-strip__now em {
  color: var(--p-bg);
  background: #fff;
  border-radius: 4px;
  padding: 0 4px;
  font-size: 12px;
  font-style: normal;
  font-weight: 800;
  line-height: 14px;
  position: absolute;
  top: -14px;
  left: 50%;
  transform: translate(-50%);
}
.p-strip__legend {
  color: var(--p-ink-3);
  align-items: center;
  gap: 6px;
  margin: 8px 12px 0;
  font-size: 12px;
  display: flex;
}
.lg-bar {
  background: color-mix(in srgb, var(--p-blue) 40%, transparent);
  border-radius: 3px;
  width: 16px;
  height: 6px;
}
.lg-now {
  background: #ff6400;
  border-radius: 50%;
  width: 10px;
  height: 10px;
  margin-left: 8px;
}
.lg-dot {
  border: 2px solid var(--p-blue);
  border-radius: 50%;
  width: 10px;
  height: 10px;
  margin-left: 8px;
}
.p-next {
  margin: 16px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  align-items: center;
  gap: 16px;
  padding: 16px;
  display: flex;
}
.p-next__n {
  color: #ff8a3d;
  font-size: 22px;
  font-weight: 800;
}
.p-next__t {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.p-next__t b {
  font-size: 17px;
  line-height: 24px;
}
.p-next__t small {
  color: var(--p-ink-2);
  font-size: 13px;
  line-height: 18px;
}
.p-cta {
  padding: 16px var(--p-g) 100px;
  margin-top: auto;
}
.p-cta--flat {
  padding-bottom: 34px;
}
.p-go {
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
.p-go--off {
  background: var(--p-s2);
  color: var(--p-ink-3);
  cursor: default;
}
.p-pair {
  gap: 12px;
  display: flex;
}
.p-pair > .p-sec,
.p-pair > .p-go {
  flex: 1 1 0;
  min-width: 0;
}
.p-sec {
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
.p-sec--danger {
  color: var(--p-bad);
}
.p-dock {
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
.p-dock button {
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
.p-dock button.on {
  background: var(--p-s2);
  color: var(--p-ink);
}
.p-dock i {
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
.p-time {
  margin: 24px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  flex-direction: column;
  padding: 20px;
  display: flex;
}
.p-time--small {
  padding: 16px 20px;
}
.p-time__v {
  font-family: var(--p-mono);
  letter-spacing: -0.04em;
  color: var(--p-warn);
  margin-top: 4px;
  font-size: 48px;
  font-weight: 700;
  line-height: 60px;
}
.p-time--small .p-time__v {
  font-size: 34px;
  line-height: 44px;
}
.p-seg {
  margin: 16px var(--p-g) 0;
  background: var(--p-s1);
  border-radius: 14px;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 4px;
  display: grid;
}
.p-seg button {
  height: 44px;
  color: var(--p-ink-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 10px;
  justify-content: center;
  align-items: center;
  gap: 6px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
}
.p-seg button.on {
  background: var(--p-s2);
  color: var(--p-ink);
}
.p-time--stop {
  margin-top: 12px;
}
.p-order {
  margin: 12px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  padding: 12px 16px 4px;
}
.p-order__grid {
  grid-template-columns: 0.8fr 1fr 1.2fr;
  gap: 8px;
  display: grid;
}
.p-order__grid span {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.p-order__grid small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.p-order__grid b {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  line-height: 22px;
  overflow: hidden;
}
.p-order__more {
  border: none;
  border-top: 1px solid var(--p-line);
  width: 100%;
  height: 44px;
  color: var(--p-blue);
  text-align: left;
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  padding: 0;
  font-family: inherit;
  font-size: 13px;
  font-weight: 800;
  display: flex;
}
.p-order__more :deep(svg:last-child) {
  margin-left: auto;
}
.p-gauge {
  background: var(--p-s2);
  border-radius: 8px;
  height: 36px;
  margin-top: 40px;
  position: relative;
}
.p-gauge__win {
  background: color-mix(in srgb, var(--p-ok) 22%, transparent);
  box-shadow: inset 0 0 0 1.5px var(--p-ok);
  font-family: var(--p-mono);
  color: var(--p-ok);
  border-radius: 8px;
  justify-content: center;
  align-items: center;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  position: absolute;
  top: 0;
  bottom: 0;
}
.p-gauge__now,
.p-gauge__eta {
  width: 2px;
  margin-left: -1px;
  position: absolute;
  top: -6px;
  bottom: -6px;
}
.p-gauge__eta {
  width: 4px;
  margin-left: -2px;
}
.p-gauge__now em,
.p-gauge__eta em {
  font-family: var(--p-mono);
  white-space: nowrap;
  border-radius: 4px;
  padding: 1px 5px;
  font-size: 12px;
  font-style: normal;
  font-weight: 700;
  line-height: 14px;
  position: absolute;
  left: 50%;
  transform: translate(-50%);
}
.p-gauge__now em {
  color: var(--p-bg);
  background: #fff;
  bottom: calc(100% + 4px);
  transform: translate(-50%);
}
.p-gauge__eta em {
  background: var(--p-blue);
  color: #0f1830;
  top: calc(100% + 4px);
  transform: translate(-20%);
}
.p-gauge__ticks {
  font-family: var(--p-mono);
  color: var(--p-ink-3);
  justify-content: space-between;
  margin-top: 28px;
  font-size: 12px;
  display: flex;
}
.p-facts {
  margin: 12px var(--p-g) 0;
  grid-template-columns: 1.3fr 0.8fr 1fr;
  gap: 8px;
  display: grid;
}
.p-facts span {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 12px;
  flex-direction: column;
  gap: 2px;
  padding: 12px;
  display: flex;
}
.p-facts small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.p-facts b {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  overflow: hidden;
}
.p-log {
  margin: 16px var(--p-g) 0;
}
.p-log__cap {
  color: var(--p-ink-3);
  margin: 0 0 4px;
  font-size: 12px;
  font-weight: 700;
}
.p-ev {
  border-bottom: 1px solid var(--p-line);
  align-items: center;
  gap: 12px;
  min-height: 56px;
  display: flex;
}
.p-ev > :deep(svg) {
  color: var(--p-ink-2);
  flex: none;
}
.p-ev__t {
  width: 44px;
  font-family: var(--p-mono);
  color: var(--p-ink-2);
  flex: none;
  font-size: 13px;
  font-weight: 700;
}
.p-ev__b {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.p-ev__b b {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  line-height: 20px;
  overflow: hidden;
}
.p-ev__b small {
  color: var(--p-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 18px;
  overflow: hidden;
}
.p-ev--ok > :deep(svg),
.p-ev--ok .p-ev__t {
  color: var(--p-ok);
}
.p-ev--live > :deep(svg),
.p-ev--live .p-ev__t {
  color: var(--p-blue);
}
.p-ev--msg > :deep(svg) {
  color: var(--p-warn);
}
.p-ev--msg .p-ev__b b {
  white-space: normal;
  font-weight: 500;
}
.p-ev--todo .p-ev__t {
  color: var(--p-blue);
}
.p-ev__do,
.p-ev__ghost {
  cursor: pointer;
  border-radius: 12px;
  flex: none;
  min-width: 72px;
  height: 44px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 800;
}
.p-ev__do {
  background: var(--p-go);
  color: var(--p-go-ink);
  border: none;
}
.p-ev__ghost {
  border: 1px solid var(--p-line);
  color: var(--p-ink);
  background: 0 0;
}
.p-map {
  --c-route: #3f7fe8;
  --c-route-done: #4a5b80;
  --c-pin: #ff6400;
  --c-success: #80bf00;
  position: absolute;
  inset: 0;
}
.p-fade {
  z-index: 4;
  background: linear-gradient(var(--p-bg) 45%, transparent);
  height: 64px;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.p-navtop {
  z-index: 5;
  top: 52px;
  left: var(--p-g);
  right: var(--p-g);
  border: 1px solid var(--p-line);
  background: color-mix(in srgb, var(--p-s1) 94%, transparent);
  border-radius: 16px;
  position: absolute;
}
.p-navtop__time {
  border-bottom: 1px solid var(--p-line);
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  display: flex;
}
.p-navtop__time span:first-child {
  flex-direction: column;
  display: flex;
}
.p-navtop__time b {
  font-family: var(--p-mono);
  letter-spacing: -0.03em;
  font-size: 34px;
  font-weight: 700;
  line-height: 44px;
}
.p-navtop__time small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.p-delta {
  font-family: var(--p-mono);
  color: var(--p-ok);
  font-size: 22px;
  font-weight: 700;
}
.p-navtop__turn {
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  display: flex;
}
.p-navtop__txt {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.p-navtop__turn b {
  white-space: nowrap;
  font-family: var(--p-mono);
  font-size: 34px;
  line-height: 40px;
}
.p-navtop__turn span {
  color: var(--p-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 17px;
  font-weight: 700;
  overflow: hidden;
  color: var(--p-ink) !important;
}
.p-navbot {
  z-index: 5;
  left: var(--p-g);
  right: var(--p-g);
  border: 1px solid var(--p-line);
  background: color-mix(in srgb, var(--p-s1) 94%, transparent);
  border-radius: 16px;
  padding: 8px 16px 16px;
  position: absolute;
  bottom: 100px;
}
.p-up {
  border-bottom: 1px solid var(--p-line);
  min-height: 40px;
  color: var(--p-ink-2);
  grid-template-columns: 52px 1fr auto;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  display: grid;
}
.p-up--now {
  color: var(--p-ink);
  font-weight: 700;
}
.p-up__t {
  font-family: var(--p-mono);
  font-weight: 700;
}
.p-up__s {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.p-up__w {
  color: var(--p-ink-3);
  white-space: nowrap;
  font-size: 12px;
}
.p-arriving {
  color: var(--p-ink-2);
  margin: 12px 0 0;
  font-size: 13px;
}
.p-arrived {
  border: 1.5px solid var(--p-ink);
  width: 100%;
  height: 52px;
  color: var(--p-ink);
  cursor: pointer;
  background: 0 0;
  border-radius: 14px;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  font-size: 15px;
  font-weight: 800;
  display: flex;
}
.p-shift {
  margin: 24px var(--p-g) 0;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  display: grid;
}
.p-shift span {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 12px;
  flex-direction: column;
  padding: 12px;
  display: flex;
}
.p-shift small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.p-shift b {
  font-family: var(--p-mono);
  white-space: nowrap;
  font-size: 22px;
  line-height: 28px;
}
.p-log--feed {
  margin-top: 16px;
}
.p-acct {
  margin: 16px var(--p-g) 0;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  display: grid;
}
.p-acct button {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  height: 44px;
  color: var(--p-ink);
  white-space: nowrap;
  cursor: pointer;
  border-radius: 12px;
  justify-content: center;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
}
.p-acct__end {
  color: var(--p-bad) !important;
}
:deep(.map__num) {
  display: none;
}
</style>
