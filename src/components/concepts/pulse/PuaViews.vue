<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { currentDriver, demoDepot, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { formatTimeWindow } from '@/modules/utils/map-projection-and-time'
import PuaFrame from '@/components/concepts/pulse/PuaFrame.vue'
import PuaStrip from '@/components/concepts/pulse/PuaStrip.vue'

interface StopAction {
  icon: string
  label: string
}

const props = defineProps<{
  screen?: string
}>()
const currentStop = demoDestinations[3]
const followingStop = demoDestinations[4]
const stopStatuses = demoDestinations.map((destination, index) => (index < 3 ? `completed` : `pending`))
const isClassic = computed(() => props.screen.startsWith(`classic`))
const isEnded = computed(() => props.screen === `classic-ended`)
const stopActions: StopAction[] = [
  {
    icon: `navigate`,
    label: `Navigate`,
  },
  {
    icon: `info`,
    label: `Destination info`,
  },
  {
    icon: `share`,
    label: `Share ETA`,
  },
  {
    icon: `note`,
    label: `Notes`,
  },
  {
    icon: `scan`,
    label: `Scan barcode`,
  },
]
</script>

<template>
  <PuaFrame
    :time="screen === `classic-end` || isEnded ? `9:52` : `9:50`"
    :light="screen === `light`"
    :dock="screen === `map` ? `map` : screen === `light` ? `day` : undefined"
  >
    <template v-if="screen === `map`">
      <MapView
        class="pua-map pv-map"
        :statuses="stopStatuses"
        :current="3"
        started
        dots
        :inset-top="190"
        :inset-bottom="330"
      />
      <div class="pv-fade"></div>
      <section class="pv-top">
        <span class="pv-top__t">
          <small>Route 0001 · back by</small>
          <b>12:40</b>
        </span>
        <span class="pv-top__d">−5 min</span>
        <span class="pv-sp"></span>
        <button class="pua-icon" type="button" aria-label="Route details">
          <Icon name="info" :size="20" />
        </button>
        <button class="pua-icon" type="button" aria-label="Route actions">
          <Icon name="more" :size="20" />
        </button>
      </section>
      <button class="pua-icon pv-loc" type="button" aria-label="Show my location">
        <Icon name="locate" :size="20" />
      </button>
      <section class="pv-next">
        <div class="pv-next__row">
          <span class="pv-next__n">09:55</span>
          <span class="pua-ev__b">
            <b>{{ currentStop.street }}</b>
            <small>{{ currentStop.customer }} · window {{ formatTimeWindow(currentStop.window) }}</small>
          </span>
        </div>
        <div class="pua-pair">
          <button class="pua-sec pua-sec--sq" type="button" aria-label="Destination info">
            <Icon name="info" :size="20" />
          </button>
          <button class="pua-sec pua-sec--sq" type="button" aria-label="List view">
            <Icon name="list" :size="20" />
          </button>
          <button class="pua-go" type="button"><Icon name="navigate" :size="22" /> Navigate</button>
        </div>
      </section>
    </template>
    <template v-if="screen === `light`">
      <header class="pua-head">
        <span class="pua-head__clock">09:50</span>
        <span class="pua-head__ctx">Thu 12 Nov<br />Route 0001</span>
        <span class="pua-me" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
      </header>
      <section class="pua-hero">
        <span class="pua-k">Against plan</span>
        <span class="pua-v pua-v--ok">−5 min</span>
        <span class="pua-m">Ahead · 12 destinations left · back at 12:40</span>
      </section>
      <PuaStrip />
      <section class="pua-card pv-nc">
        <span class="pv-next__n">09:55</span>
        <span class="pua-ev__b">
          <b>{{ currentStop.street }}</b>
          <small>Next · window opens in 10 min</small>
          <small>{{ currentStop.customer }}</small>
        </span>
      </section>
      <section class="pv-peek">
        <div class="pua-ev">
          <span class="pua-ev__t">09:47</span>
          <Icon name="message" :size="16" />
          <span class="pua-ev__b">
            <b>Dispatch</b>
            <small>“Gate code at 1430 2nd Ave is 4521”</small>
          </span>
        </div>
      </section>
      <div class="pua-cta pua-cta--dock">
        <button class="pua-go" type="button"><Icon name="navigate" :size="22" /> Navigate</button>
      </div>
    </template>
    <template v-if="isClassic">
      <section class="pv-bar">
        <button class="pua-icon pua-icon--plain" type="button" aria-label="Menu">
          <Icon name="menu" :size="22" />
        </button>
        <span class="pv-bar__s"><Icon name="pin" :size="16" /> 15 <Icon name="route" :size="16" /> 17 mi <Icon name="clock" :size="16" /> 3h 40m</span>
        <button class="pua-icon pua-icon--plain" type="button" aria-label="Route actions">
          <Icon name="more" :size="22" />
        </button>
      </section>
      <div class="pv-strip">
        <MapView class="pua-map pv-strip__map" :statuses="stopStatuses" :current="isEnded ? -1 : 3" started dots :pad="20" />
        <div class="pv-strip__ctl">
          <button class="pua-icon" type="button" aria-label="Full screen map">
            <Icon name="scan" :size="20" />
          </button>
          <button class="pua-icon" type="button" aria-label="Show my location">
            <Icon name="locate" :size="20" />
          </button>
        </div>
      </div>
      <section class="pv-list">
        <div class="pv-it pv-it--mute">
          <Icon name="home" :size="18" />
          <span class="pua-ev__b">
            <b>Start · {{ demoDepot.street }}</b>
            <small>Left 9:02 AM</small>
          </span>
        </div>
        <div v-for="destination in demoDestinations.slice(0, 3)" :key="destination.id" class="pv-it pv-it--ok">
          <Icon name="check" :size="18" />
          <span class="pua-ev__b">
            <b>{{ destination.street }}</b>
            <small>{{ destination.eta.replace(` AM`, ``) }} · {{ destination.customer }}</small>
          </span>
          <button class="pua-icon pua-icon--plain" type="button" aria-label="Destination menu">
            <Icon name="more" :size="20" />
          </button>
        </div>
        <div class="pv-cur" :class="{ 'pv-cur--off': isEnded }">
          <div class="pv-cur__h">
            <span class="pua-ev__b">
              <b>{{ currentStop.street }}</b>
              <small>{{ currentStop.customer }} · {{ currentStop.city }}</small>
            </span>
            <button class="pua-icon pua-icon--plain" type="button" aria-label="Destination menu">
              <Icon name="more" :size="20" />
            </button>
          </div>
          <div class="pv-cur__m">
            <span class="pua-chip"><Icon name="truck" :size="14" /> Delivery</span>
            <span>0.6 mi</span>
            <span><b>09:55</b> <em>−5 min</em></span>
          </div>
          <div v-if="!isEnded" class="pua-pair">
            <button class="pua-go" type="button"><Icon name="navigate" :size="22" /> Navigate</button>
            <button class="pua-sec" type="button"><Icon name="check" :size="20" /> Arrived</button>
          </div>
        </div>
        <div class="pv-it" :class="{ 'pv-it--mute': isEnded }">
          <span class="pv-it__t">10:08</span>
          <span class="pua-ev__b">
            <b>{{ followingStop.street }}</b>
            <small>Delivery · window {{ formatTimeWindow(followingStop.window) }}</small>
          </span>
        </div>
      </section>
      <div class="pv-end">
        <button v-if="isEnded" class="pua-go pua-go--sm pua-go--off pv-end__b" type="button" disabled>Route ended at 09:52</button>
        <button v-else class="pua-sec pua-sec--sm pua-sec--danger pv-end__b" type="button">End route</button>
        <p v-if="isEnded">3 of 15 done · 12 pending</p>
        <p v-else>Predicted end <b>12:40 PM</b> · <em>on plan</em></p>
      </div>
      <template v-if="screen === `classic-menu` || screen === `classic-end`">
        <div class="pua-scrim"></div>
        <section v-if="screen === `classic-menu`" class="pua-sheet">
          <div class="pua-sheet__h">
            <span class="pua-sheet__t">
              <b>{{ currentStop.street }}</b>
              <small>{{ currentStop.customer }} · Delivery · 09:55</small>
            </span>
            <button class="pua-icon" type="button" aria-label="Close">
              <Icon name="close" :size="20" />
            </button>
          </div>
          <section class="pua-card">
            <div v-for="action in stopActions" :key="action.label" class="pua-row">
              <Icon :name="action.icon" :size="20" />
              <span class="pua-row__b">
                <b>{{ action.label }}</b>
              </span>
              <Icon class="pua-chev" name="chevron-right" :size="18" />
            </div>
          </section>
        </section>
        <section v-else class="pua-sheet">
          <div class="pua-sheet__h">
            <span class="pv-badge">
              <Icon name="flag" :size="24" />
            </span>
            <span class="pua-sheet__t">
              <b>End route now?</b>
              <small>Route 0001 closes now. Its 12 remaining destinations stay pending and can no longer be completed on this route.</small>
            </span>
          </div>
          <div class="pv-sheet-cta pua-pair">
            <button class="pua-sec" type="button">No</button>
            <button class="pua-go pua-go--danger" type="button">End route</button>
          </div>
        </section>
      </template>
    </template>
  </PuaFrame>
</template>

<style scoped>
.pv-map {
  position: absolute;
  inset: 0;
}
.pv-fade {
  z-index: 1;
  background: linear-gradient(var(--p-bg) 45%, transparent);
  height: 64px;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.pv-top {
  z-index: 2;
  margin: 52px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: color-mix(in srgb, var(--p-s1) 94%, transparent);
  border-radius: 16px;
  align-items: center;
  gap: 8px;
  padding: 12px 12px 12px 16px;
  display: flex;
  position: relative;
}
.pv-top__t {
  flex-direction: column;
  display: flex;
}
.pv-top__t small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.pv-top__t b {
  font-size: 28px;
  line-height: 32px;
}
.pv-top__d {
  color: var(--p-ok);
  align-self: flex-end;
  margin-left: 4px;
  font-size: 17px;
  font-weight: 700;
}
.pv-sp {
  flex: 1;
}
.pv-loc {
  z-index: 2;
  right: var(--p-g);
  position: absolute;
  bottom: 300px;
}
.pv-next {
  z-index: 2;
  left: var(--p-g);
  right: var(--p-g);
  border: 1px solid var(--p-line);
  background: color-mix(in srgb, var(--p-s1) 96%, transparent);
  border-radius: 16px;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  display: flex;
  position: absolute;
  bottom: 100px;
}
.pv-next__row {
  align-items: center;
  gap: 16px;
  display: flex;
}
.pv-next__n {
  color: var(--p-warn);
  flex: none;
  font-size: 22px;
  font-weight: 800;
}
.pv-nc {
  align-items: center;
  gap: 16px;
  margin-top: 16px;
  padding: 16px;
  display: flex;
}
.pv-peek {
  margin: 8px var(--p-g) 0;
}
.pv-peek .pua-ev > svg {
  color: var(--p-warn);
}
.pv-bar {
  margin: 52px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  align-items: center;
  gap: 4px;
  padding: 0 4px;
  display: flex;
}
.pv-bar__s {
  border-left: 1px solid var(--p-line);
  flex: 1;
  align-items: center;
  gap: 6px;
  padding-left: 8px;
  font-size: 15px;
  font-weight: 700;
  display: flex;
}
.pv-bar__s svg {
  color: var(--p-ink-2);
  margin-left: 6px;
}
.pv-strip {
  height: 148px;
  margin: 12px var(--p-g) 0;
  border: 1px solid var(--p-line);
  border-radius: 16px;
  position: relative;
  overflow: hidden;
}
.pv-strip__map {
  position: absolute;
  inset: 0;
}
.pv-strip__ctl {
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
  top: 8px;
  right: 8px;
}
.pv-list {
  min-height: 0;
  margin: 8px var(--p-g) 0;
  flex: 0 auto;
  overflow: hidden;
}
.pv-it {
  border-bottom: 1px solid var(--p-line);
  align-items: center;
  gap: 12px;
  min-height: 56px;
  display: flex;
}
.pv-it > svg {
  width: 44px;
  color: var(--p-ink-2);
  flex: none;
}
.pv-it--mute {
  opacity: 0.55;
}
.pv-it--ok > svg {
  color: var(--p-ok);
}
.pv-it__t {
  text-align: center;
  width: 44px;
  color: var(--p-ink-2);
  flex: none;
  font-size: 13px;
  font-weight: 700;
}
.pv-cur {
  border: 1px solid var(--p-blue);
  background: var(--p-s1);
  border-radius: 16px;
  margin: 8px 0;
  padding: 4px 4px 12px 12px;
}
.pv-cur--off {
  border-color: var(--p-line);
  opacity: 0.55;
}
.pv-cur .pua-pair {
  margin-right: 8px;
}
.pv-cur__h {
  align-items: center;
  display: flex;
}
.pv-cur__m {
  color: var(--p-ink-2);
  align-items: center;
  gap: 12px;
  margin: 0 0 12px;
  font-size: 13px;
  display: flex;
}
.pv-cur__m .pua-chip {
  align-items: center;
  gap: 4px;
  font-size: 12px;
  display: inline-flex;
}
.pv-cur__m b {
  color: var(--p-ink);
  font-size: 15px;
}
.pv-cur__m em {
  color: var(--p-ok);
  font-style: normal;
  font-weight: 700;
}
.pv-end {
  padding: 12px var(--p-g) 34px;
  margin-top: auto;
}
.pv-end__b {
  width: 100%;
}
.pv-end p {
  text-align: center;
  color: var(--p-ink-2);
  margin: 8px 0 0;
  font-size: 12px;
}
.pv-end em {
  color: var(--p-ok);
  font-style: normal;
  font-weight: 700;
}
.pv-badge {
  background: color-mix(in srgb, var(--p-bad) 20%, var(--p-s1));
  width: 52px;
  height: 52px;
  color: var(--p-bad);
  border-radius: 16px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.pv-sheet-cta {
  margin: 20px var(--p-g) 0;
}
</style>

<style>
.puo {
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
.puo > * {
  flex-shrink: 0;
}
.puo button {
  font-family: inherit;
}
.puo .map__num {
  display: none;
}
.puo-head {
  z-index: 6;
  margin: 52px var(--p-g) 0;
  align-items: center;
  gap: 12px;
  display: flex;
  position: relative;
}
.puo-head__clock {
  letter-spacing: -0.02em;
  font-size: 34px;
  font-weight: 700;
  line-height: 40px;
}
.puo-head__ctx {
  color: var(--p-ink-2);
  flex: 1;
  font-size: 12px;
  line-height: 16px;
}
.puo-head__me {
  color: #fff;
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
.puo-push {
  z-index: 6;
  margin: 52px var(--p-g) 0;
  align-items: center;
  gap: 8px;
  display: flex;
  position: relative;
}
.puo-icon {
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
  padding: 0;
  display: inline-flex;
}
.puo-icon--on {
  border-color: var(--p-go);
  background: var(--p-go);
  color: var(--p-go-ink);
}
.puo-push__t {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding-left: 4px;
  display: flex;
}
.puo-push__t b {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  line-height: 20px;
  overflow: hidden;
}
.puo-push__t small {
  color: var(--p-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 18px;
  overflow: hidden;
}
.puo-push__t--edit {
  min-height: 44px;
  color: var(--p-ink);
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  padding: 0 0 0 4px;
}
.puo-push__t--edit small {
  color: var(--p-blue);
  align-items: center;
  gap: 6px;
  display: inline-flex;
}
.puo-push__t--edit small svg {
  flex: none;
}
.puo-hero {
  margin: 24px var(--p-g) 0;
  flex-direction: column;
  display: flex;
}
.puo-hero__k {
  color: var(--p-ink-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}
.puo-hero__v {
  letter-spacing: -0.04em;
  white-space: nowrap;
  margin-top: 4px;
  font-size: 64px;
  font-weight: 700;
  line-height: 68px;
}
.puo-hero--md .puo-hero__v {
  font-size: 48px;
  line-height: 56px;
}
.puo-hero--sm .puo-hero__v {
  font-size: 34px;
  line-height: 44px;
}
.puo-hero__v small {
  letter-spacing: 0;
  color: var(--p-ink-2);
  margin-left: 8px;
  font-size: 22px;
}
.puo-ok {
  color: var(--p-ok);
}
.puo-warn {
  color: var(--p-warn);
}
.puo-bad {
  color: var(--p-bad);
}
.puo-blue {
  color: var(--p-blue);
}
.puo-hero__m {
  color: var(--p-ink-2);
  margin-top: 4px;
  font-size: 13px;
  line-height: 20px;
}
.puo-card {
  margin: 16px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  padding: 16px;
}
.puo-cap {
  margin: 24px var(--p-g) 4px;
  color: var(--p-ink-3);
  font-size: 12px;
  font-weight: 700;
  line-height: 16px;
}
.puo-card .puo-cap,
.puo-sheet .puo-cap {
  margin: 0 0 4px;
}
.puo-list {
  margin: 0 var(--p-g);
}
.puo-ev {
  border-bottom: 1px solid var(--p-line);
  align-items: center;
  gap: 12px;
  min-height: 56px;
  display: flex;
}
.puo-ev:last-child {
  border-bottom: none;
}
.puo-ev > svg {
  color: var(--p-ink-2);
  flex: none;
}
.puo-ev__t {
  width: 44px;
  color: var(--p-ink-2);
  flex: none;
  font-size: 13px;
  font-weight: 700;
}
.puo-ev__b {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  display: flex;
}
.puo-ev__b b {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  line-height: 20px;
  overflow: hidden;
}
.puo-ev__b small {
  color: var(--p-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 18px;
  overflow: hidden;
}
.puo-ev__r {
  color: var(--p-ink-2);
  white-space: nowrap;
  flex: none;
  font-size: 13px;
  font-weight: 700;
}
.puo-ev--ok > svg,
.puo-ev--ok .puo-ev__t {
  color: var(--p-ok);
}
.puo-ev--live > svg,
.puo-ev--live .puo-ev__t {
  color: var(--p-blue);
}
.puo-ev--now > svg,
.puo-ev--now .puo-ev__t {
  color: var(--p-pin);
}
.puo-ev--bad > svg,
.puo-ev--bad .puo-ev__t,
.puo-ev--bad .puo-ev__b b {
  color: var(--p-bad);
}
.puo-ev--msg > svg {
  color: var(--p-warn);
}
.puo-ev--dim .puo-ev__b b {
  color: var(--p-ink-2);
}
.puo-ev__do,
.puo-ev__ghost {
  cursor: pointer;
  border-radius: 12px;
  flex: none;
  justify-content: center;
  align-items: center;
  gap: 6px;
  min-width: 72px;
  height: 44px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
}
.puo-ev__do {
  background: var(--p-go);
  color: var(--p-go-ink);
  border: none;
}
.puo-ev__ghost {
  border: 1px solid var(--p-line);
  color: var(--p-ink);
  background: 0 0;
}
.puo-ev__more {
  width: 44px;
  height: 44px;
  color: var(--p-ink-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.puo-cta {
  padding: 16px var(--p-g) 34px;
  margin-top: auto;
}
.puo-cta--dock {
  padding-bottom: 100px;
}
.puo-go {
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
.puo-go--off {
  background: var(--p-s2);
  color: var(--p-ink-3);
  cursor: default;
}
.puo-go--danger {
  background: var(--p-bad);
  color: #2a0d0d;
}
.puo-pair {
  gap: 12px;
  display: flex;
}
.puo-sec {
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
.puo-sec--wide {
  flex: 1;
}
.puo-pair > .puo-go,
.puo-pair > .puo-sec:not(.puo-sec--sq) {
  flex: 1 1 0;
  min-width: 0;
}
.puo-sec--sq {
  flex: none;
  width: 60px;
  padding: 0;
}
.puo-sec--danger {
  color: var(--p-bad);
}
.puo-link {
  width: 100%;
  height: 44px;
  color: var(--p-blue);
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  font-size: 15px;
  font-weight: 700;
  display: flex;
}
.puo-facts {
  margin: 16px var(--p-g) 0;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  display: grid;
}
.puo-facts > span {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 12px;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 12px;
  display: flex;
}
.puo-facts small {
  color: var(--p-ink-2);
  font-size: 12px;
  line-height: 16px;
}
.puo-facts b {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 20px;
  line-height: 28px;
  overflow: hidden;
}
.puo-dock {
  z-index: 8;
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
.puo-dock button {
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
.puo-dock button.on {
  background: var(--p-s2);
  color: var(--p-ink);
}
.puo-dock i {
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
.puo-map {
  --c-route: #3f7fe8;
  --c-route-done: #4a5b80;
  --c-pin: #ff6400;
  --c-success: #80bf00;
  position: absolute;
  inset: 0;
}
.puo-fade {
  z-index: 4;
  background: linear-gradient(var(--p-bg) 40%, transparent);
  pointer-events: none;
  height: 120px;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.puo-scrim {
  z-index: 20;
  background: #060a169e;
  position: absolute;
  inset: 0;
}
.puo-sheet {
  z-index: 21;
  padding: 8px var(--p-g) 34px;
  border-top: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 24px 24px 0 0;
  flex-direction: column;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.puo-sheet > .puo-go,
.puo-sheet > .puo-sec {
  flex: none;
}
.puo-sheet__grab {
  background: var(--p-line);
  border-radius: 2px;
  align-self: center;
  width: 40px;
  height: 4px;
  margin-bottom: 16px;
}
.puo-sheet__head {
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 12px;
  display: flex;
}
.puo-sheet__title {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.puo-sheet__title b {
  font-size: 20px;
  line-height: 28px;
}
.puo-sheet__title small {
  color: var(--p-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 18px;
  overflow: hidden;
}
.puo-sheet .puo-icon {
  background: var(--p-s2);
}
.puo-group {
  border: 1px solid var(--p-line);
  background: var(--p-bg);
  border-radius: 16px;
  margin-top: 8px;
}
.puo-sheet .puo-group {
  border: none;
  border-top: 1px solid var(--p-line);
  background: 0 0;
  border-radius: 0;
  margin-top: 0;
}
.puo-sheet .puo-group .puo-row {
  padding-left: 0;
  padding-right: 0;
}
.puo-sheet .puo-row--on {
  background: 0 0;
}
.puo-group__cap {
  color: var(--p-ink-3);
  margin: 16px 0 0;
  font-size: 12px;
  font-weight: 700;
}
.puo-row {
  border: none;
  border-bottom: 1px solid var(--p-line);
  width: 100%;
  min-height: 56px;
  color: var(--p-ink);
  text-align: left;
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 12px;
  padding: 6px 16px;
  display: flex;
}
.puo-row:last-child {
  border-bottom: none;
}
.puo-row > svg {
  color: var(--p-ink-2);
  flex: none;
}
.puo-row__b {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.puo-row__b b {
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
}
.puo-row__b small {
  color: var(--p-ink-2);
  font-size: 13px;
  line-height: 18px;
}
.puo-row__v {
  color: var(--p-ink-2);
  white-space: nowrap;
  flex: none;
  font-size: 15px;
  font-weight: 700;
}
.puo-row--go > svg,
.puo-row--go .puo-row__b b {
  color: var(--p-ok);
}
.puo-row--bad > svg,
.puo-row--bad .puo-row__b b {
  color: var(--p-bad);
}
.puo-row--on {
  background: color-mix(in srgb, var(--p-go) 12%, transparent);
}
.puo-radio {
  border: 2px solid var(--p-ink-3);
  border-radius: 50%;
  flex: none;
  width: 22px;
  height: 22px;
  position: relative;
}
.puo-radio--on {
  border-color: var(--p-go);
}
.puo-radio--on:after {
  background: var(--p-go);
  content: '';
  border-radius: 50%;
  position: absolute;
  inset: 3px;
}
.puo-switch {
  background: var(--p-s2);
  border-radius: 14px;
  flex: none;
  width: 48px;
  height: 28px;
  position: relative;
}
.puo-switch:after {
  background: var(--p-ink-2);
  content: '';
  border-radius: 50%;
  width: 22px;
  height: 22px;
  position: absolute;
  top: 3px;
  left: 3px;
}
.puo-switch--on {
  background: var(--p-go);
}
.puo-switch--on:after {
  background: #fff;
  left: 23px;
}
.puo-field {
  border-bottom: 1px solid var(--p-line);
  flex-direction: column;
  justify-content: center;
  min-height: 56px;
  padding: 6px 16px;
  display: flex;
}
.puo-field:last-child {
  border-bottom: none;
}
.puo-field small {
  color: var(--p-ink-2);
  font-size: 12px;
  line-height: 16px;
}
.puo-field b {
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
}
.puo-field--empty b {
  color: var(--p-ink-3);
  font-weight: 400;
}
.puo-search {
  height: 52px;
  margin: 16px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  color: var(--p-ink-3);
  border-radius: 16px;
  align-items: center;
  gap: 8px;
  padding: 0 4px 0 16px;
  font-size: 15px;
  display: flex;
}
.puo-search > svg {
  flex: none;
}
.puo-search span {
  flex: 1;
  min-width: 0;
}
.puo-search--on {
  border-color: var(--p-blue);
  color: var(--p-ink);
}
.puo-search .puo-ev__more {
  color: var(--p-ink);
}
.puo-chips {
  flex-wrap: wrap;
  gap: 8px;
  display: flex;
}
.puo-chip {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  height: 44px;
  color: var(--p-ink);
  white-space: nowrap;
  cursor: pointer;
  border-radius: 22px;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
}
.puo-chip--on {
  border-color: var(--p-go);
  background: var(--p-go);
  color: var(--p-go-ink);
}
.puo-seg {
  margin: 16px var(--p-g) 0;
  background: var(--p-s1);
  border-radius: 14px;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  gap: 4px;
  padding: 4px;
  display: grid;
}
.puo-seg button {
  height: 44px;
  color: var(--p-ink-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 700;
}
.puo-seg button.on {
  background: var(--p-s2);
  color: var(--p-ink);
}
.puo-toast {
  z-index: 9;
  left: var(--p-g);
  right: var(--p-g);
  border: 1px solid var(--p-line);
  background: var(--p-s2);
  border-radius: 16px;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 6px 6px 6px 16px;
  font-size: 15px;
  font-weight: 600;
  display: flex;
  position: absolute;
  box-shadow: 0 8px 24px #00000059;
}
.puo-toast > svg {
  color: var(--p-blue);
  flex: none;
}
.puo-toast span {
  flex: 1;
  min-width: 0;
}
.puo-toast button {
  background: var(--p-go);
  height: 44px;
  color: var(--p-go-ink);
  cursor: pointer;
  border: none;
  border-radius: 12px;
  padding: 0 16px;
  font-size: 13px;
  font-weight: 800;
}
.puo-delta {
  background: color-mix(in srgb, var(--p-ok) 18%, transparent);
  height: 24px;
  color: var(--p-ok);
  white-space: nowrap;
  border-radius: 12px;
  align-items: center;
  padding: 0 8px;
  font-size: 12px;
  font-weight: 800;
  display: inline-flex;
}
.puo-delta--warn {
  background: color-mix(in srgb, var(--p-warn) 18%, transparent);
  color: var(--p-warn);
}
.puo-delta--bad {
  background: color-mix(in srgb, var(--p-bad) 18%, transparent);
  color: var(--p-bad);
}
.puo-delta--blue {
  background: color-mix(in srgb, var(--p-blue) 18%, transparent);
  color: var(--p-blue);
}
</style>
