<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { currentDriver, demoDestinations } from '@/modules/data/demo-route'
import { formatTimeWindow } from '@/modules/utils/map-projection-and-time'
import PuaFrame from '@/components/concepts/pulse/PuaFrame.vue'
import PuaStrip from '@/components/concepts/pulse/PuaStrip.vue'

interface RouteAction {
  icon: string
  label: string
  hint?: string
}

interface TimeBreakdownRow {
  k: string
  c: string
  plan: number
  act: number
}

interface LoadMetric {
  k: string
  done: string
  plan: string
  pct: number
}

const props = defineProps<{
  screen?: string
}>()
const currentStop = demoDestinations[3]
const followingStop = demoDestinations[4]
const isRouteMenu = computed(() => [`actions`, `duplicate`, `reopen`].includes(props.screen))
const isReport = computed(() => props.screen.startsWith(`report`))
const toPaddedClock = (time: string) => {
  const [hours, minutes] = time.replace(/\s*(AM|PM)/, ``).split(`:`)
  return `${hours.padStart(2, `0`)}:${minutes}`
}
const searchMatches = [1, 4, 5, 7, 14]
const highlightMatch = (street: string) => street.replace(/Ave/, `<mark>Ave</mark>`)
const routeActions: RouteAction[] = [
  {
    icon: `search`,
    label: `Search in route`,
  },
  {
    icon: `copy`,
    label: `Duplicate route`,
    hint: `Same 15 destinations, new route`,
  },
  {
    icon: `export`,
    label: `Export route`,
    hint: `CSV or PDF`,
  },
  {
    icon: `plus`,
    label: `Plan new route`,
  },
]
const timeBreakdown: TimeBreakdownRow[] = [
  {
    k: `Travel`,
    c: `var(--p-blue)`,
    plan: 110,
    act: 33,
  },
  {
    k: `Wait`,
    c: `var(--p-warn)`,
    plan: 15,
    act: 2,
  },
  {
    k: `Service`,
    c: `var(--p-ok)`,
    plan: 75,
    act: 15,
  },
  {
    k: `Breaks`,
    c: `var(--p-ink-3)`,
    plan: 20,
    act: 0,
  },
]
const formatDuration = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, `0`)}m`
const loadMetrics: LoadMetric[] = [
  {
    k: `Pieces`,
    done: `7`,
    plan: `38`,
    pct: 18,
  },
  {
    k: `Weight`,
    done: `76`,
    plan: `412 lb`,
    pct: 18,
  },
  {
    k: `Cube`,
    done: `17`,
    plan: `96 ft³`,
    pct: 18,
  },
  {
    k: `Revenue`,
    done: `$118`,
    plan: `$620`,
    pct: 19,
  },
]
</script>

<template>
  <PuaFrame
    :time="screen === `resumed` || isRouteMenu || isReport ? `9:52` : `9:50`"
    :dock="isRouteMenu || [`resumed`, `card-2`, `day-list`].includes(screen) ? `day` : undefined"
  >
    <template v-if="isReport">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>Route details</b>
          <small>Route 0001 · Thu, Nov 12</small>
        </span>
      </header>
      <nav class="pua-tabs">
        <button :class="{ on: screen === `report` }" type="button">General</button>
        <button :class="{ on: screen === `report-time` }" type="button">Time & distance</button>
        <button :class="{ on: screen === `report-load` }" type="button">Load & money</button>
      </nav>
      <template v-if="screen === `report`">
        <section class="pua-hero">
          <span class="pua-k">Ended early at</span>
          <span class="pua-v pua-v--md">09:52</span>
          <span class="pua-m">3 of 15 done · planned end 12:40 PM</span>
        </section>
        <section class="pua-card put-gap">
          <div class="pua-row">
            <span class="pua-row__b">
              <b>Scheduled start</b>
              <small>Actual 9:02 AM</small>
            </span>
            <span class="pua-row__v">9:00 AM</span>
            <span class="pua-row__v pua-row__v--warn">+2 min</span>
          </div>
          <div class="pua-row">
            <span class="pua-row__b">
              <b>Planned end</b>
              <small>Actual 9:52 AM</small>
            </span>
            <span class="pua-row__v">12:40 PM</span>
            <span class="pua-row__v pua-row__v--mute">ended</span>
          </div>
          <div class="pua-row">
            <span class="pua-row__b">
              <b>Created</b>
            </span>
            <span class="pua-row__v pua-row__v--mute">Nov 11, 4:12 PM</span>
          </div>
          <div class="pua-row">
            <span class="pua-row__b">
              <b>Start timezone</b>
            </span>
            <span class="pua-row__v pua-row__v--mute">America/New_York</span>
          </div>
        </section>
        <p class="pua-cap">Destinations</p>
        <section class="put-count">
          <span>
            <small>Total</small>
            <b>15</b>
          </span>
          <span class="ok">
            <small>Done</small>
            <b>3</b>
          </span>
          <span>
            <small>Pending</small>
            <b>12</b>
          </span>
          <span>
            <small>Failed</small>
            <b>0</b>
          </span>
          <span>
            <small>Skipped</small>
            <b>0</b>
          </span>
        </section>
      </template>
      <template v-if="screen === `report-time`">
        <p class="pua-cap">Distance</p>
        <section class="pua-card put-dist">
          <div class="put-dist__top">
            <b>4.1</b>
            <span>of 17 mi planned</span>
          </div>
          <div class="pua-bar">
            <i :style="{ width: `24%` }"></i>
          </div>
          <div class="put-src">
            <span>
              <small>Mobile app</small>
              <b>4.1 mi</b>
            </span>
            <span>
              <small>Telematics</small>
              <b>0 mi</b>
            </span>
            <span>
              <small>Merged</small>
              <b>4.1 mi</b>
            </span>
          </div>
        </section>
        <p class="pua-cap">Duration</p>
        <section class="pua-card put-dur">
          <div class="put-dur__line">
            <span class="put-dur__k">
              <small>Planned</small>
              <b>3h 40m</b>
            </span>
            <span class="put-stack">
              <i v-for="row in timeBreakdown" :key="row.k" :style="{ flex: row.plan, background: row.c }"></i>
            </span>
          </div>
          <div class="put-dur__line">
            <span class="put-dur__k">
              <small>Actual</small>
              <b>0h 50m</b>
            </span>
            <span class="put-stack" :style="{ width: `23%` }">
              <i v-for="row in timeBreakdown.filter(row => row.act)" :key="row.k" :style="{ flex: row.act, background: row.c }"></i>
            </span>
          </div>
          <div class="put-tbl">
            <span></span>
            <small>Planned</small>
            <small>Actual</small>
            <template v-for="row in timeBreakdown" :key="row.k">
              <span class="put-tbl__k"><i :style="{ background: row.c }"></i>{{ row.k }}</span>
              <b>{{ formatDuration(row.plan) }}</b>
              <b>{{ formatDuration(row.act) }}</b>
            </template>
          </div>
          <div class="pua-row put-dur__user">
            <span class="pua-row__b">
              <b>Actual, user actioned</b>
            </span>
            <span class="pua-row__v">0h 48m</span>
          </div>
        </section>
      </template>
      <template v-if="screen === `report-load`">
        <p class="pua-cap">Utilization and revenue · done of planned</p>
        <section class="put-load">
          <div v-for="metric in loadMetrics" :key="metric.k" class="put-load__c">
            <small>{{ metric.k }}</small>
            <span class="put-load__v"><b>{{ metric.done }}</b> / {{ metric.plan }}</span>
            <div class="pua-bar">
              <i :style="{ width: `${metric.pct}%` }"></i>
            </div>
            <span class="put-load__f">
              <span>Done {{ metric.pct }}%</span>
              <span>Left at end {{ 100 - metric.pct }}%</span>
            </span>
          </div>
        </section>
        <p class="pua-cap">Financial</p>
        <section class="pua-card">
          <div class="pua-row">
            <Icon name="truck" :size="20" />
            <span class="pua-row__b">
              <b>Route cost</b>
            </span>
            <span class="pua-row__v">$148</span>
          </div>
          <div class="pua-row">
            <Icon name="flag" :size="20" />
            <span class="pua-row__b">
              <b>Revenue planned</b>
              <small>$118 completed · 19%</small>
            </span>
            <span class="pua-row__v">$620</span>
          </div>
        </section>
      </template>
    </template>
    <template v-if="isRouteMenu">
      <header class="pua-head">
        <span class="pua-head__clock">09:52</span>
        <span class="pua-head__ctx">Thu 12 Nov<br />Route 0001</span>
        <span class="pua-me" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
      </header>
      <section class="pua-hero">
        <span class="pua-k">Route ended</span>
        <span class="pua-v">09:52</span>
        <span class="pua-m">3 of 15 done · 12 pending</span>
      </section>
      <div class="pua-scrim"></div>
      <section v-if="screen === `actions`" class="pua-sheet">
        <div class="pua-sheet__h">
          <span class="pua-sheet__t">
            <b>Route 0001</b>
            <small>Ended early at 09:52 · 12 destinations pending</small>
          </span>
          <button class="pua-icon" type="button" aria-label="Close">
            <Icon name="close" :size="20" />
          </button>
        </div>
        <div class="put-sheet-cta">
          <button class="pua-go" type="button"><Icon name="refresh" :size="22" /> Reopen route</button>
        </div>
        <section class="pua-card">
          <div v-for="action in routeActions" :key="action.label" class="pua-row">
            <Icon :name="action.icon" :size="20" />
            <span class="pua-row__b">
              <b>{{ action.label }}</b>
              <small v-if="action.hint">{{ action.hint }}</small>
            </span>
            <Icon class="pua-chev" name="chevron-right" :size="18" />
          </div>
        </section>
      </section>
      <section v-else class="pua-sheet">
        <div class="pua-sheet__h">
          <span class="put-badge">
            <Icon :name="screen === `duplicate` ? `copy` : `refresh`" :size="24" />
          </span>
          <span class="pua-sheet__t">
            <b>{{ screen === `duplicate` ? `Duplicate route?` : `Resume route now?` }}</b>
            <small v-if="screen === `duplicate`">The current route closes and its copy opens with the same 15 destinations.</small>
            <small v-else>12 destinations are still pending. Their customers get ETA updates again.</small>
          </span>
        </div>
        <div class="put-sheet-cta pua-pair">
          <button class="pua-sec" type="button">No</button>
          <button class="pua-go" type="button">{{ screen === `duplicate` ? `Duplicate` : `Resume route` }}</button>
        </div>
      </section>
    </template>
    <template v-if="screen === `search` || screen === `search-empty`">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <div class="pua-input pua-input--focus put-q">
          <Icon name="search" :size="18" />
          <span>{{ screen === `search` ? `Ave` : `azzzq` }}</span>
          <button class="pua-icon pua-icon--plain" type="button" aria-label="Clear query">
            <Icon name="close" :size="18" />
          </button>
        </div>
      </header>
      <p class="put-scope">Route 0001 · address, customer, order or phone</p>
      <template v-if="screen === `search`">
        <p class="pua-cap">5 destinations match</p>
        <section class="put-list">
          <div v-for="index in searchMatches" :key="index" class="pua-ev" :class="{ 'pua-ev--ok': index < 3, 'pua-ev--done': index < 3 }">
            <span class="pua-ev__t">{{ toPaddedClock(demoDestinations[index].eta) }}</span>
            <Icon :name="index < 3 ? `check` : `pin`" :size="16" />
            <span class="pua-ev__b">
              <b v-html="highlightMatch(demoDestinations[index].street)"></b>
              <small>{{ demoDestinations[index].customer }} · {{ index < 3 ? `Delivered` : formatTimeWindow(demoDestinations[index].window) }}</small>
            </span>
          </div>
        </section>
      </template>
      <section v-else class="put-empty">
        <span class="put-badge put-badge--lg">
          <Icon name="search" :size="28" />
        </span>
        <b>No results</b>
        <p>Try another address, customer name, order number or contact detail.</p>
        <button class="pua-sec pua-sec--sm" type="button">Clear search</button>
      </section>
    </template>
    <header v-if="screen === `resumed` || screen === `card-2` || screen === `day-list`" class="pua-head">
      <span class="pua-head__clock">{{ screen === `resumed` ? `09:52` : `09:50` }}</span>
      <span class="pua-head__ctx">Thu 12 Nov<br />Route 0001</span>
      <span class="pua-me" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
    </header>
    <section v-if="screen === `resumed`" class="put-toast">
      <div class="pua-ev pua-ev--ok">
        <span class="pua-ev__t">09:52</span>
        <Icon name="refresh" :size="16" />
        <span class="pua-ev__b">
          <b>Route resumed</b>
          <small>12 destinations left</small>
        </span>
        <button class="pua-ev__ghost" type="button">Undo</button>
      </div>
    </section>
    <template v-if="screen === `resumed` || screen === `card-2`">
      <div v-if="screen === `card-2`" class="put-later">
        <span class="pua-chip">Later destination</span>
      </div>
      <section class="pua-hero put-hero">
        <span class="pua-k">{{ screen === `resumed` ? `Next arrival` : `After the current destination` }}</span>
        <span class="pua-v pua-v--md">{{ screen === `resumed` ? `09:55` : `10:08` }}</span>
        <span class="pua-m">{{ screen === `resumed` ? currentStop.street : followingStop.street }} · {{ screen === `resumed` ? currentStop.customer : followingStop.customer }}</span>
      </section>
      <PuaStrip :now="screen === `resumed` ? 592 : 590" :pick="screen === `card-2` ? 4 : -1" />
      <section class="pua-facts put-facts">
        <span>
          <small>Window</small>
          <b>{{ formatTimeWindow((screen === `resumed` ? currentStop : followingStop).window) }}</b>
        </span>
        <span>
          <small>Service</small>
          <b>5 min</b>
        </span>
        <span>
          <small>Pieces</small>
          <b>{{ (screen === `resumed` ? currentStop : followingStop).pieces }}</b>
        </span>
      </section>
      <div class="pua-cta pua-cta--dock">
        <div class="pua-pair">
          <button class="pua-sec pua-sec--sq" type="button" aria-label="Destination info">
            <Icon name="info" :size="22" />
          </button>
          <button class="pua-sec pua-sec--sq" type="button" aria-label="More options">
            <Icon name="more" :size="22" />
          </button>
          <button v-if="screen === `resumed`" class="pua-go" type="button"><Icon name="navigate" :size="22" /> Navigate</button>
          <button v-else class="pua-sec pua-sec--wide" type="button"><Icon name="undo" :size="20" /> Back to current</button>
        </div>
      </div>
    </template>
    <template v-if="screen === `info`">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>{{ currentStop.street }}</b>
          <small>{{ currentStop.city }}</small>
        </span>
        <button class="pua-icon" type="button" aria-label="More options">
          <Icon name="more" :size="20" />
        </button>
      </header>
      <section class="pua-hero">
        <span class="pua-k">Predicted arrival</span>
        <span class="pua-v pua-v--md">09:55</span>
        <span class="pua-m">5 min before the window · {{ currentStop.customer }}</span>
      </section>
      <p class="pua-cap">Visit</p>
      <section class="pua-card put-visit">
        <span></span>
        <small>Arrival</small>
        <small>Departure</small>
        <span class="put-visit__k">Planned</span>
        <b>10:00</b>
        <b>10:05</b>
        <span class="put-visit__k">Predicted</span>
        <b class="ok">09:55</b>
        <b class="ok">10:00</b>
        <span class="put-visit__k">Service time</span>
        <b class="put-visit__wide">5 min</b>
      </section>
      <p class="pua-cap">Order</p>
      <section class="pua-card">
        <div class="pua-row">
          <Icon name="box" :size="20" />
          <span class="pua-row__b">
            <b>Order {{ currentStop.orderId }}</b>
            <small>Receipt {{ currentStop.receipt }} · Delivery</small>
          </span>
          <span class="pua-row__v">{{ currentStop.pieces }} pcs</span>
        </div>
        <div class="pua-row">
          <Icon name="note" :size="20" />
          <span class="pua-row__b">
            <b>Note</b>
            <small>{{ currentStop.note }}</small>
          </span>
          <button class="pua-ev__ghost" type="button">Add note</button>
        </div>
      </section>
      <div class="pua-cta">
        <button class="pua-go" type="button"><Icon name="navigate" :size="22" /> Navigate</button>
      </div>
    </template>
    <template v-if="screen === `day-list`">
      <section class="pua-card put-sum">
        <span class="put-sum__t">
          <small>Back by</small>
          <b>12:40</b>
        </span>
        <span class="put-sum__d">−5 min</span>
        <span class="put-sum__sp"></span>
        <button class="pua-icon" type="button" aria-label="Search in route">
          <Icon name="search" :size="20" />
        </button>
        <button class="pua-icon" type="button" aria-label="Route details">
          <Icon name="info" :size="20" />
        </button>
        <button class="pua-icon" type="button" aria-label="Route actions">
          <Icon name="more" :size="20" />
        </button>
      </section>
      <p class="pua-cap">15 destinations · 3 done</p>
      <section class="put-list">
        <div
          v-for="(destination, index) in demoDestinations.slice(0, 8)"
          :key="destination.id"
          class="put-stop"
          :class="{ 'put-stop--done': index < 3, 'put-stop--now': index === 3 }"
        >
          <div class="put-stop__row">
            <span class="pua-ev__t">{{ toPaddedClock(destination.eta) }}</span>
            <span class="pua-ev__b">
              <b>{{ destination.street }}</b>
              <small>{{ destination.customer }}</small>
              <small>{{ index < 3 ? `Delivered` : `Window ${formatTimeWindow(destination.window)}` }}</small>
            </span>
            <button class="pua-icon pua-icon--plain" type="button" aria-label="Destination info">
              <Icon name="info" :size="20" />
            </button>
            <button class="pua-icon pua-icon--plain" type="button" aria-label="More options">
              <Icon name="more" :size="20" />
            </button>
          </div>
          <button v-if="index === 3" class="pua-go pua-go--sm" type="button"><Icon name="navigate" :size="20" /> Navigate</button>
        </div>
      </section>
    </template>
  </PuaFrame>
</template>

<style scoped>
.put-gap {
  margin-top: 16px;
}
.put-count {
  margin: 0 var(--p-g);
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  display: grid;
}
.put-count span {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 12px;
  flex-direction: column;
  align-items: center;
  padding: 12px 0;
  display: flex;
}
.put-count small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.put-count b {
  font-size: 22px;
  line-height: 28px;
}
.put-count .ok b {
  color: var(--p-ok);
}
.put-dist {
  padding: 16px;
}
.put-dist__top {
  align-items: baseline;
  gap: 8px;
  margin-bottom: 12px;
  display: flex;
}
.put-dist__top b {
  letter-spacing: -0.03em;
  font-size: 40px;
  line-height: 44px;
}
.put-dist__top span {
  color: var(--p-ink-2);
  font-size: 13px;
}
.put-src {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 16px;
  display: grid;
}
.put-src span {
  flex-direction: column;
  display: flex;
}
.put-src small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.put-src b {
  font-size: 15px;
}
.put-dur {
  padding: 16px 16px 0;
}
.put-dur__line {
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  display: flex;
}
.put-dur__k {
  flex-direction: column;
  flex: none;
  width: 64px;
  display: flex;
}
.put-dur__k small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.put-dur__k b {
  font-size: 17px;
}
.put-stack {
  flex: 1;
  gap: 2px;
  height: 16px;
  display: flex;
}
.put-stack[style] {
  flex: none;
}
.put-stack i {
  border-radius: 3px;
}
.put-tbl {
  border-top: 1px solid var(--p-line);
  grid-template-columns: 1fr auto auto;
  gap: 8px 24px;
  margin: 8px 0;
  padding-top: 12px;
  display: grid;
}
.put-tbl small {
  color: var(--p-ink-3);
  text-align: right;
  font-size: 12px;
  font-weight: 700;
}
.put-tbl b {
  text-align: right;
  font-size: 15px;
}
.put-tbl__k {
  align-items: center;
  gap: 8px;
  font-size: 15px;
  display: flex;
}
.put-tbl__k i {
  border-radius: 3px;
  width: 10px;
  height: 10px;
}
.put-dur__user {
  border-top: 1px solid var(--p-line);
  margin: 0 -16px;
}
.put-load {
  margin: 0 var(--p-g);
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  display: grid;
}
.put-load__c {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  display: flex;
}
.put-load__c small {
  color: var(--p-ink-2);
  font-size: 13px;
  font-weight: 700;
}
.put-load__v {
  color: var(--p-ink-2);
  white-space: nowrap;
  font-size: 13px;
}
.put-load__v b {
  letter-spacing: -0.02em;
  color: var(--p-ink);
  font-size: 28px;
  line-height: 34px;
}
.put-load__f {
  color: var(--p-ink-2);
  flex-direction: column;
  font-size: 12px;
  line-height: 16px;
  display: flex;
}
.put-sheet-cta {
  margin: 20px var(--p-g) 0;
}
.put-badge {
  background: var(--p-s2);
  width: 52px;
  height: 52px;
  color: var(--p-ink);
  border-radius: 16px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.put-badge--lg {
  border-radius: 20px;
  width: 64px;
  height: 64px;
}
.put-q {
  flex: 1;
}
.put-q .pua-icon {
  margin-right: -4px;
}
.put-scope {
  margin: 8px var(--p-g) 0 72px;
  color: var(--p-ink-3);
  font-size: 12px;
}
.put-list {
  margin: 0 var(--p-g);
}
.put-list :deep(mark) {
  background: color-mix(in srgb, var(--p-blue) 35%, transparent);
  color: inherit;
  border-radius: 3px;
}
.put-empty {
  text-align: center;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin: 96px 40px 0;
  display: flex;
}
.put-empty b {
  margin-top: 8px;
  font-size: 22px;
}
.put-empty p {
  color: var(--p-ink-2);
  margin: 0 0 12px;
  font-size: 15px;
  line-height: 22px;
}
.put-toast {
  margin: 16px var(--p-g) 0;
  border: 1px solid color-mix(in srgb, var(--p-ok) 50%, var(--p-line));
  background: color-mix(in srgb, var(--p-ok) 10%, var(--p-s1));
  border-radius: 16px;
  padding: 0 12px;
}
.put-toast .pua-ev {
  border: none;
  min-height: 64px;
}
.put-later {
  margin: 16px var(--p-g) 0;
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.put-later__s {
  color: var(--p-ink-3);
  font-size: 12px;
}
.put-facts {
  grid-template-columns: 1.6fr 1fr 0.9fr;
}
.put-hero {
  margin-top: 16px;
}
.put-sq {
  width: 60px;
  padding: 0;
}
.put-visit {
  grid-template-columns: 1fr auto auto;
  align-items: center;
  gap: 12px 32px;
  padding: 16px;
  display: grid;
}
.put-visit small {
  color: var(--p-ink-3);
  text-align: right;
  font-size: 12px;
  font-weight: 700;
}
.put-visit b {
  text-align: right;
  font-size: 20px;
}
.put-visit b.ok {
  color: var(--p-ok);
}
.put-visit__k {
  color: var(--p-ink-2);
  font-size: 15px;
}
.put-visit__wide {
  grid-column: span 2;
}
.put-sum {
  align-items: center;
  gap: 8px;
  margin-top: 20px;
  padding: 12px 12px 12px 16px;
  display: flex;
}
.put-sum__t {
  flex-direction: column;
  display: flex;
}
.put-sum__t small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.put-sum__t b {
  font-size: 28px;
  line-height: 32px;
}
.put-sum__d {
  white-space: nowrap;
  color: var(--p-ok);
  align-self: flex-end;
  margin-left: 4px;
  font-size: 17px;
  font-weight: 700;
}
.put-sum__sp {
  flex: 1;
}
.put-stop {
  border-bottom: 1px solid var(--p-line);
}
.put-stop__row {
  align-items: center;
  gap: 8px;
  min-height: 56px;
  padding: 8px 0;
  display: flex;
}
.put-stop--done {
  opacity: 0.55;
}
.put-stop--done .pua-ev__t {
  color: var(--p-ok);
}
.put-stop--now {
  border: 1px solid var(--p-blue);
  background: var(--p-s1);
  border-radius: 16px;
  margin: 4px -12px;
  padding: 0 12px 12px;
}
.put-stop--now .pua-ev__t {
  color: var(--p-blue);
}
</style>
