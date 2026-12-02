<script lang="ts">
const STRIP_START = 420

const STRIP_WIDTH = 302
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { demoDestinations, demoRoute } from '@/modules/data/demo-route'
import { parseClockToMinutes } from '@/modules/utils/map-projection-and-time'
import PuoShell from '@/components/concepts/pulse/PuoShell.vue'
import type { PulseStripTick } from '@/types/pulse'

interface WeekDay {
  /** Weekday letter. */
  w: string
  /** Day of the month. */
  d: number
}

const props = defineProps<{
  screen?: string
}>()
const weekDays: WeekDay[] = [
  {
    w: `S`,
    d: 8,
  },
  {
    w: `M`,
    d: 9,
  },
  {
    w: `T`,
    d: 10,
  },
  {
    w: `W`,
    d: 11,
  },
  {
    w: `T`,
    d: 12,
  },
  {
    w: `F`,
    d: 13,
  },
  {
    w: `S`,
    d: 14,
  },
]
const clockTime = computed(() => (props.screen === `empty` ? `7:30` : props.screen === `days` ? `9:50` : `9:52`))
const toStripX = (minutes: number) => ((minutes - STRIP_START) / 360) * STRIP_WIDTH
const stripTicks: PulseStripTick[] = [7, 8, 9, 10, 11, 12, 13].map((hour) => ({
  m: hour * 60,
  label: `${hour > 12 ? hour - 12 : hour} ${hour >= 12 ? `PM` : `AM`}`,
}))
const nowMinutes = computed(() => parseClockToMinutes(`${clockTime.value} AM`))
const doneCount = computed(() => (props.screen === `days` || props.screen === `ended` ? 3 : 0))
</script>

<template>
  <PuoShell head="dock" :time="clockTime" tab="day" :badge="screen !== `empty`">
    <template #ctx>Thu 12 Nov<br />{{ screen === `empty` ? `No route yet` : `Route 0001` }}</template>
    <template #default>
      <section v-if="!(screen === `ended`)" class="dy-week">
        <div class="dy-week__m">
          <button class="dy-month" type="button">November 2026 <Icon name="chevron-down" :size="16" /></button>
          <button class="puo-icon" type="button" aria-label="Search routes">
            <Icon name="search" :size="20" />
          </button>
          <button class="puo-icon" type="button" aria-label="Previous week">
            <Icon name="chevron-left" :size="20" />
          </button>
          <button class="puo-icon" type="button" aria-label="Next week">
            <Icon name="chevron-right" :size="20" />
          </button>
        </div>
        <div class="dy-week__days">
          <button
            v-for="day in weekDays"
            :key="day.d"
            class="dy-day"
            :class="{ 'dy-day--on': day.d === 12, 'dy-day--past': day.d < 12 }"
            type="button"
          >
            <small>{{ day.w }}</small>
            <b>{{ day.d }}</b>
            <i v-if="screen !== `empty` && (day.d === 12 || day.d === 13)"></i>
          </button>
        </div>
      </section>
      <section v-if="screen === `empty`" class="puo-hero">
        <span class="puo-hero__k">Today</span>
        <span class="puo-hero__v">No route</span>
        <span class="puo-hero__m">Routes were not scheduled or have expired and were removed</span>
      </section>
      <section v-else-if="screen === `days`" class="puo-card dy-route">
        <div class="dy-route__tags">
          <span class="puo-delta puo-delta--blue">Current</span>
          <span class="dy-route__exp">Expiring in 4 days</span>
        </div>
        <b class="dy-route__name">{{ demoRoute.name }}</b>
        <small class="dy-route__sub">Planned start today, 9:00 AM</small>
        <small class="dy-route__sub">{{ demoRoute.duration }} · {{ demoRoute.distance }} · 15 destinations</small>
        <div class="dy-route__big">
          <span>
            <small>Delivered</small>
            <b>3/15</b>
          </span>
          <span>
            <small>Against plan</small>
            <b class="puo-ok">−5 min</b>
          </span>
        </div>
      </section>
      <template v-else>
        <section class="puo-hero">
          <span class="puo-hero__k">Route ended early at 9:52</span>
          <span class="puo-hero__v">3<small>of 15 delivered</small></span>
          <span class="puo-hero__m">Finished: 9:52 AM · plan was back at 12:40</span>
        </section>
        <section class="puo-facts">
          <span>
            <small>Completed</small>
            <b class="puo-ok">3</b>
          </span>
          <span>
            <small>Failed</small>
            <b>0</b>
          </span>
          <span>
            <small>Pending</small>
            <b class="puo-warn">12</b>
          </span>
        </section>
      </template>
      <section class="dy-strip">
        <div class="dy-strip__track" :style="{ width: `${STRIP_WIDTH}px` }">
          <span v-for="tick in stripTicks" :key="tick.m" class="dy-strip__tick" :style="{ left: `${toStripX(tick.m)}px` }"><i></i>{{ tick.label }}</span>
          <span class="dy-strip__axis"></span>
          <span v-if="screen === `empty`" class="dy-strip__empty">Nothing planned</span>
          <template v-else>
            <span class="dy-strip__plan" :style="{ left: `${toStripX(540)}px`, width: `${toStripX(760) - toStripX(540)}px` }"></span>
            <span
              v-for="(destination, index) in demoDestinations"
              :key="destination.id"
              class="dy-strip__dot"
              :class="{ 'dy-strip__dot--done': index < doneCount, 'dy-strip__dot--now': screen === `days` && index === doneCount, 'dy-strip__dot--off': screen === `ended` && index >= doneCount }"
              :style="{ left: `${toStripX(parseClockToMinutes(destination.eta))}px` }"
            ></span>
          </template>
          <span class="dy-strip__now" :style="{ left: `${toStripX(nowMinutes)}px` }">
            <em>{{ screen === `ended` ? `Ended` : `Now` }}</em>
          </span>
        </div>
      </section>
      <section v-if="screen === `ended`" class="puo-list dy-feed">
        <div class="puo-ev">
          <span class="puo-ev__t">09:52</span>
          <Icon name="flag" :size="16" />
          <span class="puo-ev__b">
            <b>Route ended by driver</b>
            <small>12 destinations stay pending</small>
          </span>
        </div>
        <div class="puo-ev puo-ev--ok">
          <span class="puo-ev__t">09:41</span>
          <Icon name="check" :size="16" />
          <span class="puo-ev__b">
            <b>Delivered · 150 E 52nd St</b>
            <small>Photo, signature</small>
          </span>
        </div>
      </section>
      <div class="puo-cta puo-cta--dock">
        <button v-if="screen === `empty`" class="puo-go" type="button"><Icon name="plus" :size="22" /> Plan new route</button>
        <button v-else-if="screen === `days`" class="puo-go" type="button"><Icon name="navigate" :size="22" /> Resume route</button>
        <div v-else class="puo-pair">
          <button class="puo-sec" type="button"><Icon name="list" :size="20" /> Destinations</button>
          <button class="puo-icon dy-more" type="button" aria-label="More">
            <Icon name="more" :size="20" />
          </button>
          <button class="puo-go" type="button">Done</button>
        </div>
      </div>
    </template>
  </PuoShell>
</template>

<style scoped>
.dy-week {
  margin: 20px var(--p-g) 0;
}
.dy-week__m {
  align-items: center;
  gap: 8px;
  display: flex;
}
.dy-month {
  min-height: 44px;
  color: var(--p-ink);
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: 1;
  align-items: center;
  gap: 6px;
  padding: 0;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
}
.dy-week__days {
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-top: 12px;
  display: grid;
}
.dy-day {
  height: 64px;
  color: var(--p-ink);
  cursor: pointer;
  background: 0 0;
  border: 1px solid #0000;
  border-radius: 14px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  display: flex;
  position: relative;
}
.dy-day small {
  color: var(--p-ink-3);
  font-size: 12px;
}
.dy-day b {
  font-size: 17px;
  line-height: 24px;
}
.dy-day--past b {
  color: var(--p-ink-3);
}
.dy-day--on {
  border-color: var(--p-go);
  background: var(--p-s1);
}
.dy-day i {
  background: var(--p-blue);
  border-radius: 50%;
  width: 6px;
  height: 6px;
  position: absolute;
  bottom: 6px;
}
.dy-route {
  margin-top: 20px;
}
.dy-route__tags {
  align-items: center;
  gap: 8px;
  display: flex;
}
.dy-route__exp {
  color: var(--p-ink-2);
  font-size: 12px;
}
.dy-route__name {
  margin-top: 12px;
  font-size: 17px;
  line-height: 24px;
  display: block;
}
.dy-route__sub {
  color: var(--p-ink-2);
  font-size: 13px;
  line-height: 18px;
  display: block;
}
.dy-route__big {
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
  display: grid;
}
.dy-route__big span {
  flex-direction: column;
  display: flex;
}
.dy-route__big small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.dy-route__big b {
  letter-spacing: -0.03em;
  font-size: 40px;
  line-height: 48px;
}
.dy-strip {
  margin: 16px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  padding: 24px 12px 12px;
  overflow: hidden;
}
.dy-strip__track {
  height: 72px;
  margin: 0 auto;
  position: relative;
}
.dy-strip__tick {
  width: 0;
  color: var(--p-ink-3);
  white-space: nowrap;
  justify-content: center;
  align-items: flex-end;
  font-size: 12px;
  display: flex;
  position: absolute;
  top: 0;
  bottom: 0;
}
.dy-strip__tick i {
  background: var(--p-line);
  width: 1px;
  position: absolute;
  top: 0;
  bottom: 22px;
  left: 0;
}
.dy-strip__axis {
  background: var(--p-line);
  height: 2px;
  position: absolute;
  top: 24px;
  left: 0;
  right: 0;
}
.dy-strip__plan {
  background: color-mix(in srgb, var(--p-blue) 16%, transparent);
  border-radius: 6px;
  height: 22px;
  position: absolute;
  top: 14px;
}
.dy-strip__dot {
  border: 2px solid var(--p-blue);
  background: var(--p-bg);
  border-radius: 50%;
  width: 12px;
  height: 12px;
  margin-left: -6px;
  position: absolute;
  top: 19px;
}
.dy-strip__dot--done {
  border-color: var(--p-ok);
  background: var(--p-ok);
}
.dy-strip__dot--now {
  background: var(--p-pin);
  border-color: #fff;
}
.dy-strip__dot--off {
  border-color: var(--p-ink-3);
  opacity: 0.5;
}
.dy-strip__empty {
  background: var(--p-s2);
  color: var(--p-ink-2);
  border-radius: 6px;
  padding: 2px 8px;
  font-size: 12px;
  font-weight: 700;
  position: absolute;
  top: 12px;
  left: 50%;
  transform: translate(-30%);
}
.dy-strip__now {
  width: 2px;
  margin-left: -1px;
  position: absolute;
  top: -6px;
  bottom: 20px;
}
.dy-strip__now:before {
  content: '';
  background: #fff;
  position: absolute;
  inset: 0;
}
.dy-strip__now em {
  color: var(--p-bg);
  background: #fff;
  border-radius: 4px;
  padding: 0 4px;
  font-size: 12px;
  font-style: normal;
  font-weight: 800;
  line-height: 14px;
  position: absolute;
  top: -16px;
  left: 50%;
  transform: translate(-50%);
}
.dy-feed {
  margin-top: 8px;
}
.dy-more {
  border-radius: 16px;
  width: 60px;
  height: 60px;
}
</style>
