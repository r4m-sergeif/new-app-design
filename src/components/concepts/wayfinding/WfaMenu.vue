<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import { currentDriver, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import WfaFrame from '@/components/concepts/wayfinding/WfaFrame.vue'

defineProps<{
  screen?: string
}>()
const currentStop = demoDestinations[currentStopIndex]
const statuses = demoDestinations.map((_, index) => (index < currentStopIndex ? `completed` : `pending`))
const monthDays = [
  ...Array.from(
    {
      length: 30,
    },
    (_, index) => index + 1,
  ),
]
const routeDays = [3, 5, 10, 12, 17, 19]
const weekDays = [8, 9, 10, 11, 12, 13, 14]
const weekdayLetters = [`S`, `M`, `T`, `W`, `T`, `F`, `S`]
</script>

<template>
  <WfaFrame v-if="screen === `levels`" crumb="Where you are" :back="false" close>
    <section class="wm-stack">
      <button class="wm-lvl wm-lvl--day" type="button">
        <span class="wm-lvl__k">Day</span>
        <span class="wm-lvl__v">Thursday, Nov 12</span>
        <span class="wm-lvl__m">15 destinations · 9:00 AM – 12:40 PM</span>
      </button>
      <button class="wm-lvl wm-lvl--route" type="button">
        <span class="wm-lvl__k">Route</span>
        <span class="wm-lvl__v">Route 0001</span>
        <span class="wm-lvl__m">3 of 15 done · finish about 12:40 PM · on plan</span>
      </button>
      <button class="wm-lvl wm-lvl--stop" type="button">
        <span class="wm-lvl__k">You are here</span>
        <span class="wm-lvl__v">{{ currentStop.street }}</span>
        <span class="wm-lvl__m">Drive to · ETA 9:55</span>
      </button>
    </section>
    <div class="wfa-body wfa-body--tight">
      <div class="wm-me">
        <span class="wm-me__a" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
        <span class="wm-me__t">
          <b>{{ currentDriver.name }}</b>
          <small>Vehicle 104 · Mobile Free</small>
        </span>
        <button class="wfa-link" type="button">Switch</button>
      </div>
      <nav class="wm-grid">
        <button type="button"><Icon name="calendar" :size="20" /> All routes</button>
        <button type="button"><Icon name="plus" :size="20" /> New route</button>
        <button type="button"><Icon name="pin" :size="20" /> Places</button>
        <button type="button"><Icon name="sliders" :size="20" /> Settings</button>
        <button type="button"><Icon name="help" :size="20" /> Help</button>
        <button type="button"><Icon name="message" :size="20" /> Feedback</button>
      </nav>
      <button class="wm-up" type="button">
        <Icon name="lock" :size="20" />
        <span>Upgrade<small>Remove Mobile Free limits</small></span>
        <Icon name="chevron-right" :size="20" />
      </button>
    </div>
  </WfaFrame>
  <WfaFrame v-else-if="screen === `month`" crumb="All routes" time="8:40" menu>
    <template #right>
      <button class="wfa-top__btn" type="button" aria-label="Search routes">
        <Icon name="search" :size="22" />
      </button>
    </template>
    <template #default>
      <section class="wfa-body">
        <p class="wfa-kicker">My routes</p>
        <h1 class="wfa-verb wfa-verb--mid">Pick a day.</h1>
        <div class="wm-month">
          <button class="wm-arrow" type="button" aria-label="Previous month">
            <Icon name="chevron-left" :size="20" />
          </button>
          <b>November 2026</b>
          <button class="wm-arrow" type="button" aria-label="Next month">
            <Icon name="chevron-right" :size="20" />
          </button>
        </div>
        <div class="wm-cal">
          <span v-for="(letter, index) in weekdayLetters" :key="`w` + index" class="wm-cal__wd">{{ letter }}</span>
          <button
            v-for="day in monthDays"
            :key="day"
            type="button"
            class="wm-cal__d"
            :class="{ today: day === 12, sel: day === 13, past: day < 12 }"
          >{{ day }}<i v-if="routeDays.includes(day)"></i></button>
        </div>
      </section>
      <section class="wm-empty">
        <b>Nothing on Friday, Nov 13</b>
        <span>Routes that were not scheduled or have expired are removed.</span>
      </section>
      <footer class="wfa-foot">
        <button class="wfa-btn" type="button"><Icon name="plus" :size="20" :stroke="2.6" /> Plan a route for Nov 13</button>
      </footer>
    </template>
  </WfaFrame>
  <WfaFrame v-else crumb="All routes · Nov 12" time="8:40" menu>
    <template #right>
      <button class="wfa-top__btn" type="button" aria-label="Search routes">
        <Icon name="search" :size="22" />
      </button>
    </template>
    <template #default>
      <section class="wfa-body">
        <div class="wm-week">
          <button v-for="(day, index) in weekDays" :key="day" type="button" :class="{ sel: day === 12 }"><small>{{ weekdayLetters[index] }}</small>{{ day }}<i v-if="routeDays.includes(day)"></i></button>
        </div>
        <button class="wfa-link wm-expand" type="button"><Icon name="calendar" :size="18" /> Show month</button>
        <p class="wfa-kicker">Thursday, Nov 12</p>
        <h1 class="wfa-verb wfa-verb--mid">One route today.</h1>
      </section>
      <section class="wm-route">
        <div class="wm-route__head">
          <span class="wfa-card__k">Current</span>
          <span class="wm-route__exp"><Icon name="clock" :size="14" /> Expires in 4 days</span>
        </div>
        <b class="wm-route__name">Route 0001</b>
        <span class="wm-route__m">Planned start Nov 12 · 9:00 AM</span>
        <span class="wm-route__m">15 destinations · 17 mi · back by 12:40 PM</span>
        <div class="wm-route__bar">
          <i :style="{ width: `20%` }"></i>
        </div>
        <span class="wm-route__m">3 of 15 done · 20%</span>
      </section>
      <div class="wfa-strip wm-strip">
        <MapView class="wfa-strip__map" :statuses="statuses" :current="currentStopIndex" started :pad="20" dots />
        <span class="wfa-strip__tag">Route map</span>
      </div>
      <div class="wfa-body wfa-body--tight wm-row">
        <button class="wfa-link" type="button"><Icon name="plus" :size="18" /> Plan new route</button>
        <button class="wfa-link wfa-link--quiet" type="button">Subscribe to remove limits</button>
      </div>
      <footer class="wfa-foot">
        <div class="wfa-slide">
          <span class="wfa-slide__knob">
            <Icon name="chevron-right" :size="28" :stroke="3" />
          </span>
          <span class="wfa-slide__label">Slide to open</span>
          <button class="wfa-slide__tap" type="button">Tap</button>
        </div>
      </footer>
    </template>
  </WfaFrame>
</template>

<style scoped>
.wm-stack {
  height: 292px;
  margin: 16px var(--w-g) 0;
  position: relative;
}
.wm-lvl {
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
.wm-lvl--day {
  background: var(--w-paper-2);
  transform-origin: top;
  height: 104px;
  top: 0;
  transform: scale(0.9);
}
.wm-lvl--route {
  background: var(--w-paper-3);
  transform-origin: top;
  height: 104px;
  top: 84px;
  transform: scale(0.95);
}
.wm-lvl--stop {
  background: var(--w-deep);
  color: #fff;
  height: 116px;
  top: 176px;
}
.wm-lvl__k {
  opacity: 0.75;
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
}
.wm-lvl--stop .wm-lvl__k {
  background: var(--w-pin);
  color: #fff;
  opacity: 1;
  border-radius: 999px;
  align-self: flex-start;
  padding: 2px 10px;
}
.wm-lvl__v {
  font-size: 24px;
  font-weight: 800;
  line-height: 32px;
}
.wm-lvl__m {
  opacity: 0.75;
  font-size: 13px;
  line-height: 20px;
}
.wm-me {
  border-bottom: 1px solid var(--w-line);
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  display: flex;
}
.wm-me__a {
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
.wm-me__t {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.wm-me__t b {
  font-size: 17px;
}
.wm-me__t small {
  color: var(--w-ink-2);
  font-size: 13px;
}
.wm-me .wfa-link {
  margin: 0 -12px 0 0;
}
.wm-grid {
  grid-template-columns: 1fr 1fr;
  column-gap: 16px;
  display: grid;
}
.wm-grid button {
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
.wm-grid button :deep(svg) {
  color: var(--w-navy);
}
.wm-up {
  border: none;
  border-bottom: 1px solid var(--w-line);
  text-align: left;
  width: 100%;
  min-height: 64px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  display: flex;
}
.wm-up > svg:first-child {
  color: var(--w-navy);
}
.wm-up > svg:last-child {
  color: var(--w-ink-3);
}
.wm-up span {
  flex-direction: column;
  flex: 1;
  font-size: 15px;
  font-weight: 700;
  display: flex;
}
.wm-up small {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 400;
}
.wm-month {
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  font-size: 17px;
  display: flex;
}
.wm-arrow {
  border: 1px solid var(--w-line);
  width: 44px;
  height: 44px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wm-cal {
  grid-template-columns: repeat(7, 1fr);
  row-gap: 4px;
  margin-top: 12px;
  display: grid;
}
.wm-cal__wd {
  text-align: center;
  color: var(--w-ink-3);
  padding-bottom: 4px;
  font-size: 13px;
  font-weight: 700;
}
.wm-cal__d {
  width: 44px;
  height: 44px;
  color: var(--w-ink);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 50%;
  justify-self: center;
  font-size: 15px;
  font-weight: 600;
  position: relative;
}
.wm-cal__d:first-of-type {
  grid-column-start: 1;
}
.wm-cal__d.past {
  color: var(--w-ink-3);
}
.wm-cal__d i {
  background: var(--w-route);
  border-radius: 50%;
  width: 6px;
  height: 6px;
  margin-left: -3px;
  position: absolute;
  bottom: 5px;
  left: 50%;
}
.wm-cal__d.today {
  box-shadow: inset 0 0 0 2px var(--w-ink);
  font-weight: 800;
}
.wm-cal__d.sel {
  background: var(--w-deep);
  color: #fff;
  font-weight: 800;
}
.wm-empty {
  margin: 16px var(--w-g) 0;
  background: var(--w-paper-2);
  color: var(--w-ink-2);
  border-radius: 16px;
  flex-direction: column;
  gap: 4px;
  padding: 16px;
  font-size: 13px;
  line-height: 20px;
  display: flex;
}
.wm-empty b {
  color: var(--w-ink);
  font-size: 17px;
  line-height: 24px;
}
.wm-week {
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  display: grid;
}
.wm-week button {
  height: 64px;
  color: var(--w-ink);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 16px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-size: 17px;
  font-weight: 700;
  display: flex;
  position: relative;
}
.wm-week small {
  color: var(--w-ink-3);
  font-size: 12px;
  font-weight: 700;
}
.wm-week i {
  background: var(--w-route);
  border-radius: 50%;
  width: 6px;
  height: 6px;
  position: absolute;
  bottom: 6px;
}
.wm-week button.sel {
  background: var(--w-deep);
  color: #fff;
}
.wm-week button.sel small {
  color: #ffffffb3;
}
.wm-week button.sel i {
  background: var(--w-go);
}
.wm-expand {
  align-self: flex-start;
  margin-top: 4px;
}
.wm-route {
  margin: 16px var(--w-g) 0;
  background: var(--w-deep);
  color: #fff;
  border-radius: 20px;
  flex-direction: column;
  gap: 4px;
  padding: 20px;
  display: flex;
}
.wm-route__head {
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.wm-route__exp {
  color: #ffb27a;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
}
.wm-route__name {
  margin-top: 8px;
  font-size: 28px;
  font-weight: 800;
  line-height: 34px;
}
.wm-route__m {
  color: #ffffffbf;
  font-size: 13px;
  line-height: 20px;
}
.wm-route__bar {
  background: #ffffff2e;
  border-radius: 3px;
  height: 6px;
  margin-top: 8px;
  overflow: hidden;
}
.wm-route__bar i {
  background: var(--w-go);
  height: 100%;
  display: block;
}
.wm-strip {
  height: 96px;
  margin-top: 12px;
}
.wm-row {
  flex-direction: row;
  justify-content: space-between;
  padding-top: 4px;
}
.wm-row .wfa-link--quiet {
  margin-right: -12px;
  font-size: 13px;
  font-weight: 600;
}
</style>
