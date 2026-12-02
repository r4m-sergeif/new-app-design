<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { formatTimeWindow } from '@/modules/utils/map-projection-and-time'

const props = defineProps<{
  screen?: string
}>()
const currentStop = demoDestinations[currentStopIndex]
const previousStop = demoDestinations[2]
const nextStop = demoDestinations[4]
const firstStop = demoDestinations[0]
const statuses = computed(() =>
  demoDestinations.map((_, index) => (props.screen !== `today` && index < currentStopIndex ? `completed` : `pending`)),
)
const clockTime = computed(() => (props.screen === `today` ? `8:40` : props.screen === `arrive` ? `9:56` : `9:50`))
const crumbLabel = computed(() =>
  props.screen === `today`
    ? `Thursday, Nov 12`
    : props.screen === `route`
      ? `Route 0001`
      : props.screen === `menu`
        ? `Where you are`
        : currentStop.street,
)
</script>

<template>
  <NextScope>
    <div class="w">
      <template v-if="screen === `nav`">
        <MapView
          class="w-map"
          :statuses="statuses"
          :current="currentStopIndex"
          started
          mode="nav"
          :vehicle="{ x: 271, y: 432, angle: 18 }"
          :inset-top="300"
          :inset-bottom="210"
        />
        <StatusBar dark :time="clockTime" />
        <header class="w-turn">
          <span class="w-turn__icon">
            <Icon name="turn-right" :size="56" :stroke="2.6" />
          </span>
          <span class="w-turn__txt">
            <span class="w-turn__verb">Turn right in</span>
            <b class="w-turn__dist">0.2 mi</b>
            <span class="w-turn__street">onto {{ currentStop.street2 }}</span>
          </span>
        </header>
        <section class="w-navfoot">
          <div class="w-navfoot__row">
            <span class="w-navfoot__eta"><b>9:55</b> arrive · 5 min · 0.6 mi<small>Finish about 12:40 PM · on plan</small></span>
            <button class="w-round" type="button" aria-label="End navigation">
              <Icon name="close" :size="22" />
            </button>
          </div>
          <div class="w-arriving">
            <i :style="{ width: `62%` }"></i>
            <span>Arriving at {{ currentStop.street }}</span>
          </div>
        </section>
      </template>
      <template v-else>
        <StatusBar :time="clockTime" />
        <header class="w-top">
          <button v-if="!(screen === `today`)" class="w-top__back" type="button" aria-label="Back">
            <Icon name="chevron-left" :size="24" :stroke="2.4" />
          </button>
          <button class="w-top__crumb" type="button">
            <span class="w-top__level">{{ crumbLabel }}</span>
            <Icon name="chevron-down" :size="16" />
          </button>
          <button
            v-if="screen !== `menu` && screen !== `arrive`"
            class="w-top__me"
            type="button"
            aria-label="Menu"
          >
            <span :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
          </button>
        </header>
        <div
          class="w-cells"
          :aria-label="screen === `today` ? `No destinations done yet` : `3 of 15 destinations done`"
        >
          <i
            v-for="(status, index) in statuses"
            :key="index"
            :class="{ on: status === `completed`, now: screen !== `today` && index === currentStopIndex }"
          ></i>
        </div>
        <template v-if="screen === `today`">
          <section class="w-body">
            <p class="w-kicker">Good morning, Joe</p>
            <h1 class="w-verb">Start<br />your day.</h1>
            <dl class="w-facts">
              <div>
                <dt>Destinations</dt>
                <dd>15</dd>
              </div>
              <div>
                <dt>Distance</dt>
                <dd>17 mi</dd>
              </div>
              <div>
                <dt>Back by</dt>
                <dd>12:40</dd>
              </div>
            </dl>
            <div class="w-next">
              <span class="w-next__k">First</span>
              <span class="w-next__v">Drive to {{ firstStop.street }}</span>
              <span class="w-next__m">12 min from the depot · window {{ formatTimeWindow(firstStop.window) }}</span>
            </div>
          </section>
          <div class="w-strip w-strip--day">
            <MapView class="w-strip__map" :statuses="statuses" :pad="24" dots />
          </div>
          <footer class="w-foot">
            <div class="w-slide">
              <span class="w-slide__knob">
                <Icon name="chevron-right" :size="28" :stroke="3" />
              </span>
              <span class="w-slide__label">Slide to start</span>
              <button class="w-slide__tap" type="button">Tap</button>
            </div>
          </footer>
        </template>
        <template v-if="screen === `route`">
          <section class="w-deck">
            <div class="w-card w-card--done">
              <span class="w-card__k"><Icon name="check" :size="14" :stroke="3" /> Done 9:41</span>
              <span class="w-card__v">{{ previousStop.street }}</span>
            </div>
            <div class="w-card w-card--now">
              <span class="w-card__k">Now</span>
              <span class="w-card__verb">Drive to</span>
              <span class="w-card__addr">{{ currentStop.street }}</span>
              <span class="w-card__m">ETA 9:55 · 5 min before the window</span>
            </div>
            <div class="w-card w-card--next">
              <span class="w-card__k">Next · 10:08</span>
              <span class="w-card__v">{{ nextStop.street }}</span>
            </div>
          </section>
          <div class="w-body w-body--tight">
            <p class="w-line"><b>3 of 15 done</b> · finish about 12:40 PM · on plan</p>
            <p class="w-hint"><Icon name="chevron-left" :size="14" /> Swipe the cards to look back or ahead <Icon name="chevron-right" :size="14" /></p>
          </div>
          <div class="w-strip">
            <MapView
              class="w-strip__map"
              :statuses="statuses"
              :current="currentStopIndex"
              started
              :focus="[previousStop, currentStop, nextStop]"
              :pad="30"
              dots
            />
          </div>
          <footer class="w-foot">
            <div class="w-slide">
              <span class="w-slide__knob">
                <Icon name="chevron-right" :size="28" :stroke="3" />
              </span>
              <span class="w-slide__label">Slide to drive</span>
              <button class="w-slide__tap" type="button">Tap</button>
            </div>
          </footer>
        </template>
        <template v-if="screen === `stop`">
          <section class="w-body">
            <p class="w-kicker">ETA 9:55 · 0.6 mi · window {{ formatTimeWindow(currentStop.window) }}</p>
            <p class="w-verb-s">Drive to</p>
            <h1 class="w-addr">{{ currentStop.street }}</h1>
            <p class="w-sub">{{ currentStop.customer }} · {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece` : ` pieces` }}</p>
            <p class="w-note"><Icon name="note" :size="18" /> {{ currentStop.note }}</p>
            <div class="w-links">
              <button class="w-link" type="button"><Icon name="phone" :size="20" /> Call</button>
              <button class="w-link" type="button"><Icon name="message" :size="20" /> Text</button>
              <button class="w-link w-link--quiet" type="button">Skip destination…</button>
            </div>
          </section>
          <div class="w-strip w-strip--tall">
            <MapView
              class="w-strip__map"
              :statuses="statuses"
              :current="currentStopIndex"
              started
              :focus="[previousStop, currentStop]"
              :pad="36"
              dots
            />
            <span class="w-strip__tag">5 min · 0.6 mi</span>
          </div>
          <footer class="w-foot">
            <div class="w-slide">
              <span class="w-slide__knob">
                <Icon name="chevron-right" :size="28" :stroke="3" />
              </span>
              <span class="w-slide__label">Slide to drive</span>
              <button class="w-slide__tap" type="button">Tap</button>
            </div>
          </footer>
        </template>
        <template v-if="screen === `arrive`">
          <section class="w-body">
            <div class="w-steps">
              <i class="done"></i>
              <i class="on"></i>
              <i></i>
              <i></i>
            </div>
            <p class="w-kicker">Scan done · photo, note and signature left</p>
            <h1 class="w-verb w-verb--mid">Photograph<br />the packages.</h1>
            <div class="w-view">
              <span class="w-view__door"></span>
              <span class="w-view__box w-view__box--a"></span>
              <span class="w-view__box w-view__box--b"></span>
              <span class="w-view__box w-view__box--c"></span>
            </div>
            <p class="w-sub">At the door of {{ currentStop.street }} · {{ currentStop.note }}</p>
          </section>
          <footer class="w-foot w-foot--cam">
            <button class="w-link w-link--danger" type="button">Can't deliver</button>
            <button class="w-shutter" type="button" aria-label="Take photo"></button>
            <button class="w-link" type="button"><Icon name="phone" :size="20" /> Call</button>
          </footer>
        </template>
        <template v-if="screen === `menu`">
          <section class="w-stack">
            <button class="w-lvl w-lvl--day" type="button">
              <span class="w-lvl__k">Day</span>
              <span class="w-lvl__v">Thursday, Nov 12</span>
              <span class="w-lvl__m">15 destinations · 9:00 AM – 12:40 PM</span>
            </button>
            <button class="w-lvl w-lvl--route" type="button">
              <span class="w-lvl__k">Route</span>
              <span class="w-lvl__v">Route 0001</span>
              <span class="w-lvl__m">3 of 15 done · finish about 12:40 PM · on plan</span>
            </button>
            <button class="w-lvl w-lvl--stop" type="button">
              <span class="w-lvl__k">You are here</span>
              <span class="w-lvl__v">{{ currentStop.street }}</span>
              <span class="w-lvl__m">Drive to · ETA 9:55</span>
            </button>
          </section>
          <div class="w-body w-body--tight">
            <div class="w-me">
              <span class="w-me__a" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
              <span class="w-me__t">
                <b>{{ currentDriver.name }}</b>
                <small>Vehicle 104 · on shift since 8:30</small>
              </span>
            </div>
            <nav class="w-list">
              <button type="button"><Icon name="message" :size="20" /> Dispatch</button>
              <button type="button"><Icon name="sliders" :size="20" /> Settings</button>
              <button type="button"><Icon name="help" :size="20" /> Help</button>
              <button type="button"><Icon name="truck" :size="20" /> Vehicle</button>
            </nav>
            <button class="w-end" type="button"><Icon name="logout" :size="20" /> End shift<small>12 destinations pending</small></button>
          </div>
        </template>
      </template>
    </div>
  </NextScope>
</template>

<style scoped>
.w {
  --w-ink: #1e2b48;
  --w-ink-2: #5b6478;
  --w-ink-3: #8a93a6;
  --w-paper: #fff;
  --w-paper-2: #f3f5f9;
  --w-line: #e4e8f0;
  --w-navy: #333e94;
  --w-go: #80bf00;
  --w-go-ink: #fff;
  --w-pin: #ff6400;
  --w-route: #3f7fe8;
  --w-g: 24px;
  --c-route: #3f7fe8;
  --c-pin: #ff6400;
  --c-success: #80bf00;
  background: var(--w-paper);
  color: var(--w-ink);
  flex-direction: column;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  display: flex;
  position: absolute;
  inset: 0;
}
.w > :deep(*) {
  flex-shrink: 0;
}
.w-map {
  position: absolute;
  inset: 0;
}
.w-top {
  height: 48px;
  margin: 50px calc(var(--w-g) - 12px) 0;
  align-items: center;
  gap: 8px;
  display: flex;
}
.w-top__back {
  width: 48px;
  height: 48px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.w-top__crumb {
  min-width: 0;
  height: 48px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: 1;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  display: inline-flex;
}
.w-top__me {
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  display: inline-flex;
}
.w-top__me span {
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 36px;
  height: 36px;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
}
.w-top__level {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  font-weight: 700;
  overflow: hidden;
}
.w-cells {
  margin: 4px var(--w-g) 0;
  grid-template-columns: repeat(15, 1fr);
  gap: 4px;
  display: grid;
}
.w-cells i {
  background: var(--w-line);
  border-radius: 3px;
  height: 6px;
}
.w-cells i.on {
  background: var(--w-go);
}
.w-cells i.now {
  background: var(--w-pin);
}
.w-body {
  padding: 24px var(--w-g) 0;
  flex-direction: column;
  display: flex;
}
.w-body--tight {
  padding-top: 16px;
}
.w-kicker {
  color: var(--w-ink-2);
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
}
.w-verb {
  letter-spacing: -0.03em;
  margin: 8px 0 0;
  font-size: 48px;
  font-weight: 800;
  line-height: 52px;
}
.w-verb--mid {
  font-size: 32px;
  line-height: 38px;
}
.w-verb-s {
  color: var(--w-ink-2);
  margin: 16px 0 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 28px;
}
.w-facts {
  border-top: 2px solid var(--w-ink);
  grid-template-columns: repeat(3, 1fr);
  margin: 24px 0 0;
  display: grid;
}
.w-facts div {
  padding: 12px 0 0;
}
.w-facts div + div {
  border-left: 1px solid var(--w-line);
  padding-left: 16px;
}
.w-facts dt {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}
.w-facts dd {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  margin: 4px 0 0;
  font-size: 24px;
  font-weight: 800;
  line-height: 32px;
}
.w-next {
  background: var(--w-paper-2);
  border-radius: 16px;
  flex-direction: column;
  gap: 4px;
  margin-top: 24px;
  padding: 16px;
  display: flex;
}
.w-next__k,
.w-card__k,
.w-lvl__k {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
}
.w-next__v {
  font-size: 17px;
  font-weight: 700;
  line-height: 24px;
}
.w-next__m {
  color: var(--w-ink-2);
  font-size: 13px;
  line-height: 20px;
}
.w-foot {
  padding: 16px var(--w-g) 34px;
  margin-top: auto;
}
.w-slide {
  background: var(--w-ink);
  border-radius: 36px;
  align-items: center;
  height: 72px;
  padding: 4px;
  display: flex;
  position: relative;
}
.w-slide__knob {
  background: var(--w-go);
  width: 64px;
  height: 64px;
  color: var(--w-go-ink);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.w-slide__label {
  color: #fff;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  padding-left: 16px;
  font-size: 17px;
  font-weight: 700;
  overflow: hidden;
}
.w-slide__tap {
  color: #fff;
  cursor: pointer;
  background: #ffffff24;
  border: none;
  border-radius: 22px;
  flex: none;
  height: 44px;
  margin: 0 8px;
  padding: 0 16px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
}
.w-arriving {
  background: var(--w-paper-2);
  border-radius: 32px;
  align-items: center;
  height: 64px;
  display: flex;
  position: relative;
  overflow: hidden;
}
.w-arriving i {
  background: color-mix(in srgb, var(--w-go) 30%, var(--w-paper-2));
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
}
.w-arriving span {
  color: var(--w-ink);
  padding: 0 24px;
  font-size: 15px;
  font-weight: 700;
  position: relative;
}
.w-deck {
  height: 280px;
  margin-top: 24px;
  position: relative;
}
.w-card {
  background: var(--w-paper-2);
  border-radius: 20px;
  flex-direction: column;
  gap: 6px;
  padding: 20px;
  display: flex;
  position: absolute;
  top: 0;
  bottom: 0;
}
.w-card--now {
  background: var(--w-ink);
  color: #fff;
  justify-content: flex-end;
  left: 32px;
  right: 32px;
}
.w-card--now .w-card__k {
  background: var(--w-pin);
  color: #fff;
  border-radius: 999px;
  align-self: flex-start;
  padding: 2px 10px;
}
.w-card--done,
.w-card--next {
  justify-content: flex-end;
  width: 220px;
  top: 24px;
  bottom: 24px;
}
.w-card--done > :deep(*),
.w-card--next > :deep(*) {
  visibility: hidden;
}
.w-card--done {
  text-align: right;
  align-items: flex-end;
  right: calc(100% - 24px);
}
.w-card--next {
  left: calc(100% - 24px);
}
.w-card__verb {
  color: #ffffffb3;
  font-size: 17px;
  font-weight: 600;
}
.w-card__addr {
  letter-spacing: -0.02em;
  font-size: 32px;
  font-weight: 800;
  line-height: 38px;
}
.w-card__m {
  color: #ffffffbf;
  margin-top: 6px;
  font-size: 13px;
  line-height: 20px;
}
.w-card__v {
  font-size: 17px;
  font-weight: 700;
}
.w-line {
  color: var(--w-ink-2);
  margin: 0;
  font-size: 15px;
  line-height: 20px;
}
.w-line b {
  color: var(--w-ink);
}
.w-hint {
  color: var(--w-ink-3);
  align-items: center;
  gap: 6px;
  margin: 8px 0 0;
  font-size: 13px;
  display: flex;
}
.w-addr {
  letter-spacing: -0.03em;
  margin: 4px 0 0;
  font-size: 44px;
  font-weight: 800;
  line-height: 48px;
}
.w-sub {
  color: var(--w-ink-2);
  margin: 8px 0 0;
  font-size: 15px;
  line-height: 22px;
}
.w-note {
  background: #fff4ec;
  border-radius: 12px;
  gap: 8px;
  margin: 16px 0 0;
  padding: 12px 16px;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
  display: flex;
}
.w-note :deep(svg) {
  color: var(--w-pin);
  flex: none;
}
.w-links {
  gap: 8px;
  margin-top: 8px;
  display: flex;
}
.w-link {
  height: 48px;
  color: var(--w-navy);
  white-space: nowrap;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 8px;
  margin-left: -12px;
  padding: 0 12px;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
}
.w-link + .w-link {
  margin-left: 0;
}
.w-link--quiet {
  color: var(--w-ink);
  text-underline-offset: 4px;
  text-decoration: underline;
  margin-left: auto !important;
}
.w-link--danger {
  color: #c4291d;
}
.w-strip {
  height: 120px;
  margin: 24px var(--w-g) 0;
  border: 1px solid var(--w-line);
  border-radius: 16px;
  position: relative;
  overflow: hidden;
}
.w-strip--tall {
  height: 180px;
}
.w-strip--day {
  height: 150px;
}
.w-strip__map {
  position: absolute;
  inset: 0;
}
.w-strip__tag {
  background: var(--w-ink);
  color: #fff;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 13px;
  font-weight: 700;
  position: absolute;
  bottom: 8px;
  left: 8px;
}
.w-turn {
  z-index: 5;
  padding: 64px var(--w-g) 24px;
  background: var(--w-ink);
  color: #fff;
  border-radius: 0 0 28px 28px;
  align-items: center;
  gap: 16px;
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.w-turn__icon {
  background: var(--w-route);
  border-radius: 24px;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 88px;
  height: 88px;
  display: inline-flex;
}
.w-turn__txt {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.w-turn__verb {
  color: #ffffffb3;
  font-size: 15px;
  font-weight: 600;
}
.w-turn__dist {
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  font-size: 48px;
  font-weight: 800;
  line-height: 52px;
}
.w-turn__street {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 17px;
  font-weight: 700;
  overflow: hidden;
}
.w-navfoot {
  z-index: 5;
  padding: 16px var(--w-g) 34px;
  background: var(--w-paper);
  border-radius: 28px 28px 0 0;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  box-shadow: 0 -10px 30px #1e2b481f;
}
.w-navfoot__row {
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  display: flex;
}
.w-navfoot__eta {
  color: var(--w-ink-2);
  font-size: 15px;
}
.w-navfoot__eta small {
  font-size: 13px;
  line-height: 18px;
  display: block;
}
.w-navfoot__eta b {
  color: var(--w-ink);
  font-variant-numeric: tabular-nums;
  font-size: 24px;
  font-weight: 800;
}
.w-round {
  border: 1px solid var(--w-line);
  width: 48px;
  height: 48px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.w-steps {
  grid-template-columns: repeat(4, 1fr);
  gap: 4px;
  margin-bottom: 16px;
  display: grid;
}
.w-steps i {
  background: var(--w-line);
  border-radius: 3px;
  height: 6px;
}
.w-steps i.done {
  background: var(--w-go);
}
.w-steps i.on {
  background: var(--w-pin);
}
.w-view {
  background: radial-gradient(110% 80% at 50% 30%, #6d6457 0%, #2a2620 80%);
  border-radius: 20px;
  height: 260px;
  margin-top: 24px;
  position: relative;
  overflow: hidden;
}
.w-view__door {
  background: linear-gradient(#4d3a2b, #3a2b20);
  width: 180px;
  height: 220px;
  position: absolute;
  top: 20px;
  left: 64px;
  box-shadow: inset 0 0 0 8px #2d2119;
}
.w-view__box {
  background: linear-gradient(160deg, #c99a62, #a6773f);
  position: absolute;
}
.w-view__box--a {
  width: 100px;
  height: 70px;
  top: 186px;
  left: 58px;
}
.w-view__box--b {
  width: 92px;
  height: 58px;
  top: 198px;
  left: 150px;
}
.w-view__box--c {
  width: 64px;
  height: 44px;
  top: 148px;
  left: 92px;
}
.w-foot--cam {
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  display: grid;
}
.w-foot--cam .w-link {
  margin: 0 0 0 -12px;
}
.w-foot--cam .w-link:last-child {
  justify-self: end;
}
.w-shutter {
  border: 6px solid var(--w-ink);
  background: var(--w-go);
  cursor: pointer;
  border-radius: 50%;
  width: 80px;
  height: 80px;
}
.w-stack {
  height: 360px;
  margin: 24px var(--w-g) 0;
  position: relative;
}
.w-lvl {
  text-align: left;
  color: var(--w-ink);
  cursor: pointer;
  border: none;
  border-radius: 20px;
  flex-direction: column;
  gap: 2px;
  padding: 16px 20px;
  display: flex;
  position: absolute;
  left: 0;
  right: 0;
}
.w-lvl--day {
  background: var(--w-paper-2);
  transform-origin: top;
  height: 124px;
  top: 0;
  transform: scale(0.9);
}
.w-lvl--route {
  transform-origin: top;
  background: #e4e9f3;
  height: 124px;
  top: 108px;
  transform: scale(0.95);
}
.w-lvl--stop {
  background: var(--w-ink);
  color: #fff;
  height: 144px;
  top: 216px;
}
.w-lvl--stop .w-lvl__k {
  background: var(--w-pin);
  color: #fff;
  border-radius: 999px;
  align-self: flex-start;
  padding: 2px 10px;
}
.w-lvl__v {
  font-size: 24px;
  font-weight: 800;
  line-height: 32px;
}
.w-lvl__m {
  opacity: 0.75;
  font-size: 13px;
  line-height: 20px;
}
.w-me {
  border-bottom: 1px solid var(--w-line);
  align-items: center;
  gap: 12px;
  padding-bottom: 16px;
  display: flex;
}
.w-me__a {
  color: #fff;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 48px;
  height: 48px;
  font-size: 15px;
  font-weight: 800;
  display: inline-flex;
}
.w-me__t {
  flex-direction: column;
  display: flex;
}
.w-me__t b {
  font-size: 17px;
}
.w-me__t small {
  color: var(--w-ink-2);
  font-size: 13px;
}
.w-list {
  grid-template-columns: 1fr 1fr;
  display: grid;
}
.w-list button {
  border: none;
  border-bottom: 1px solid var(--w-line);
  height: 56px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 12px;
  padding: 0;
  font-size: 15px;
  font-weight: 600;
  display: flex;
}
.w-list button :deep(svg) {
  color: var(--w-navy);
}
.w-end {
  color: #c4291d;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 56px;
  padding: 0;
  font-size: 15px;
  font-weight: 700;
  display: flex;
}
.w-end small {
  color: var(--w-ink-2);
  margin-left: auto;
  font-size: 13px;
  font-weight: 500;
}
:deep(.map__num) {
  display: none;
}
</style>

<style>
.dla {
  background: var(--c-map-land);
  color: var(--c-text-1);
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.dla .map__num {
  display: none;
}
.dla__map {
  position: absolute;
  inset: 0;
}
.dla__wash {
  pointer-events: none;
  position: absolute;
  inset: 0;
}
.dla__wash--soft {
  background: linear-gradient(#ffffff8c 0%, #fff0 18% 62%, #ffffff73 100%);
}
.dla__wash--strong {
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
  background: #f0f4fa80;
}
.dla__wash--heavy {
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  background: #f0f4fab8;
}
.dla--night .dla__wash--soft {
  background: linear-gradient(#0a0c108c 0%, #0a0c1000 20% 60%, #0a0c1080 100%);
}
.dla--night .dla__wash--strong {
  background: #0a0c1073;
}
.dla--night .dla__wash--heavy {
  background: #0a0c10b3;
}
.dla-gl {
  -webkit-backdrop-filter: blur(18px) saturate(1.5);
  backdrop-filter: blur(18px) saturate(1.5);
  background: #ffffffad;
  border: 1px solid #ffffffbf;
  box-shadow:
    0 10px 30px #14213d1f,
    inset 0 1px #fffc;
}
.dla--night .dla-gl {
  background: #181c24b8;
  border-color: #ffffff1a;
  box-shadow: 0 10px 30px #0006;
}
.dla-top {
  z-index: 5;
  align-items: center;
  gap: 8px;
  display: flex;
  position: absolute;
  top: 52px;
  left: 12px;
  right: 12px;
}
.dla-round {
  width: 52px;
  height: 52px;
  color: var(--c-text-1);
  cursor: pointer;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.dla-round--sm {
  background: #14213d0f;
  border: none;
  width: 44px;
  height: 44px;
}
.dla--night .dla-round--sm {
  background: #ffffff1a;
}
.dla-title {
  border-radius: 999px;
  flex-direction: column;
  flex: 1;
  justify-content: center;
  min-width: 0;
  height: 52px;
  padding: 0 18px;
  display: flex;
}
.dla-title b {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 20px;
  overflow: hidden;
}
.dla-title small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 16px;
  overflow: hidden;
}
.dla-card {
  z-index: 5;
  border-radius: 28px;
  padding: 16px;
  position: absolute;
  left: 10px;
  right: 10px;
}
.dla-card--bottom {
  bottom: 16px;
}
.dla-card--top {
  top: 116px;
}
.dla-card--fill {
  flex-direction: column;
  display: flex;
  top: 116px;
  bottom: 16px;
  overflow: hidden;
}
.dla-card--high {
  top: 56px;
}
.dla-cap {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  align-items: center;
  gap: 6px;
  margin: 0;
  display: flex;
}
.dla-cap--ok {
  color: var(--c-success);
}
.dla-cap--danger {
  color: var(--c-danger);
}
.dla-cap--route {
  color: var(--c-route);
}
.dla-cap--sec {
  margin: 16px 4px 8px;
}
.dla-h1 {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 4px 0 0;
}
.dla-h2 {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  font-weight: var(--fw-heavy);
  margin: 2px 0 0;
}
.dla-sub {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 2px 0 0;
}
.dla-row {
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  display: flex;
}
.dla-ghost {
  height: var(--h-button);
  border-radius: var(--r-control);
  font-family: inherit;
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
.dla-grow {
  flex: 1 1 0;
  min-width: 0;
}
.dla .dla-row > .dla-grow {
  padding: 0 10px;
}
.dla-group {
  background: #ffffff94;
  border-radius: 18px;
  overflow: hidden;
}
.dla--night .dla-group {
  background: #ffffff0f;
}
.dla-item {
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
  font-family: inherit;
  display: flex;
}
.dla-item + .dla-item {
  border-top: 1px solid #14213d12;
}
.dla--night .dla-item + .dla-item {
  border-top-color: #ffffff14;
}
.dla-item > svg:first-child {
  color: var(--c-primary);
  flex: none;
}
.dla-item__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.dla-item__text b {
  font-size: var(--fs-body);
  font-weight: 600;
  line-height: 22px;
}
.dla-item__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 17px;
}
.dla-item__val {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  white-space: nowrap;
  flex: none;
}
.dla-item__chev {
  color: var(--c-text-3);
  flex: none;
}
.dla-item--on {
  box-shadow: inset 0 0 0 2px var(--c-primary);
  background: #fffc;
  border-radius: 16px;
}
.dla--night .dla-item--on {
  background: #ffffff1a;
}
.dla-check {
  background: var(--c-primary);
  color: #fff;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 24px;
  height: 24px;
  display: inline-flex;
}
.dla-seg {
  background: #14213d12;
  border-radius: 999px;
  gap: 4px;
  padding: 3px;
  display: flex;
}
.dla--night .dla-seg {
  background: #ffffff14;
}
.dla-seg > span {
  min-height: 38px;
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  text-align: center;
  color: var(--c-text-2);
  white-space: nowrap;
  border-radius: 999px;
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 0 6px;
  display: flex;
}
.dla-seg > span.on {
  color: var(--c-text-1);
  background: #ffffffeb;
  box-shadow: 0 1px 3px #0000001f;
}
.dla--night .dla-seg > span.on {
  background: #ffffff2e;
}
.dla-switch {
  background: #14213d29;
  border-radius: 15px;
  flex: none;
  width: 48px;
  height: 30px;
  position: relative;
}
.dla-switch:after {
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
.dla-switch.on {
  background: var(--c-action);
}
.dla-switch.on:after {
  left: 21px;
}
.dla-switch.off-locked {
  opacity: 0.45;
}
.dla-tag {
  z-index: 2;
  pointer-events: none;
  align-items: center;
  display: flex;
  position: absolute;
}
.dla-tag--right {
  transform: translate(-6px, -50%);
}
.dla-tag--left {
  flex-direction: row-reverse;
  transform: translate(calc(6px - 100%), -50%);
}
.dla-tag__dot {
  background: var(--c-pin);
  border: 3px solid #fff;
  border-radius: 50%;
  flex: none;
  width: 12px;
  height: 12px;
  box-shadow: 0 2px 6px #00000040;
}
.dla-tag__dot--ok {
  background: var(--c-success);
}
.dla-tag__dot--route {
  background: var(--c-route);
}
.dla-tag__body {
  white-space: nowrap;
  border-radius: 12px;
  flex-direction: column;
  margin: 0 8px;
  padding: 6px 10px;
  display: flex;
}
.dla-tag__body small {
  font-size: 12px;
  line-height: 14px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.dla-tag__body b {
  font-size: var(--fs-small);
  line-height: 18px;
}
.dla-ring {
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
.dla-ring--route {
  background: var(--c-route);
  box-shadow: 0 0 0 10px color-mix(in srgb, var(--c-route) 22%, transparent);
}
.dla-toast {
  z-index: 6;
  min-height: 52px;
  font-size: var(--fs-small);
  border-radius: 999px;
  align-items: center;
  gap: 10px;
  padding: 0 8px 0 16px;
  display: flex;
  position: absolute;
  top: 116px;
  left: 12px;
  right: 12px;
}
.dla-toast > svg {
  color: var(--c-success);
  flex: none;
}
.dla-toast span {
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.dla-toast button {
  height: 44px;
  font-family: inherit;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  cursor: pointer;
  background: #14213d14;
  border: none;
  border-radius: 999px;
  flex: none;
  padding: 0 16px;
}
.dla-field {
  background: #ffffffe0;
  border-radius: 16px;
  align-items: center;
  gap: 10px;
  min-height: 56px;
  padding: 6px 14px;
  display: flex;
  box-shadow: inset 0 0 0 1px #14213d1a;
}
.dla--night .dla-field {
  background: #ffffff0f;
  box-shadow: inset 0 0 0 1px #ffffff1f;
}
.dla-field + .dla-field {
  margin-top: 8px;
}
.dla-field > svg {
  color: var(--c-text-3);
  flex: none;
}
.dla-field__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.dla-field__text small {
  font-size: 12px;
  line-height: 15px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.dla-field__text span {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 22px;
  overflow: hidden;
}
.dla-field__text span.ph {
  color: var(--c-text-3);
}
.dla .dla-field--focus {
  box-shadow:
    inset 0 0 0 2px var(--c-primary),
    0 0 0 3px color-mix(in srgb, var(--c-primary) 18%, transparent);
}
.dla .dla-field--error {
  box-shadow:
    inset 0 0 0 2px var(--c-danger),
    0 0 0 3px color-mix(in srgb, var(--c-danger) 14%, transparent);
}
.dla-field--error .dla-field__text small {
  color: var(--c-danger);
}
.dla-err {
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-danger);
  align-items: center;
  gap: 6px;
  margin: 6px 4px 0;
  display: flex;
}
.dla-caret {
  vertical-align: -4px;
  background: var(--c-primary);
  width: 2px;
  height: 20px;
  margin-left: 1px;
  display: inline-block;
}
.dla-kv {
  min-height: 34px;
  font-size: var(--fs-small);
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  padding: 6px 0;
  line-height: 20px;
  display: flex;
}
.dla-kv + .dla-kv {
  border-top: 1px solid #14213d12;
}
.dla--night .dla-kv + .dla-kv {
  border-top-color: #ffffff14;
}
.dla-kv span {
  color: var(--c-text-2);
}
.dla-kv b {
  font-weight: var(--fw-strong);
  text-align: right;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dla-kv--sub span {
  padding-left: 14px;
}
.dla-kv--sub b {
  color: var(--c-text-2);
  font-weight: 500;
}
.dla-stats {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  display: grid;
}
.dla-stats > span {
  background: #fff9;
  border-radius: 16px;
  flex-direction: column;
  min-width: 0;
  padding: 10px 12px;
  display: flex;
}
.dla--night .dla-stats > span {
  background: #ffffff12;
}
.dla-stats b {
  font-size: var(--fs-title);
  line-height: 24px;
  font-weight: var(--fw-heavy);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.dla-stats small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  white-space: nowrap;
  line-height: 17px;
}
.dla-chip {
  background: var(--c-primary-soft);
  height: 32px;
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  white-space: nowrap;
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  display: inline-flex;
}
.dla-chip--ok {
  background: var(--c-success-soft);
  color: var(--c-success);
}
.dla-chip--warn {
  background: var(--c-warning-soft);
  color: #b04500;
}
.dla--night .dla-chip--warn {
  color: #ffb27a;
}
.dla-lime {
  background: var(--c-action);
  height: 44px;
  font-family: inherit;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-on-action);
  white-space: nowrap;
  cursor: pointer;
  border: none;
  border-radius: 999px;
  flex: none;
  justify-content: center;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  display: inline-flex;
}
.dla-link {
  min-height: 44px;
  font-family: inherit;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
  padding: 0;
}
.dla-grab {
  background: #14213d33;
  border-radius: 3px;
  flex: none;
  width: 40px;
  height: 5px;
  margin: -4px auto 12px;
  display: block;
}
.dla--night .dla-grab {
  background: #ffffff38;
}
</style>
