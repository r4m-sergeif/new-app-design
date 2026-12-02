<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { currentDriver, demoDepot, demoDestinations } from '@/modules/data/demo-route'
import { createMapProjection } from '@/modules/utils/map-projection-and-time'
import DlaShell from '@/components/concepts/daylight/DlaShell.vue'
import type { DlaShellMap, IconLabel } from '@/types/daylight'

const props = defineProps<{
  screen?: 'menu' | 'guest' | 'month' | 'day'
}>()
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
    icon: `sliders`,
    label: `Settings`,
  },
  {
    icon: `shield`,
    label: `Help`,
  },
]
const weekdayInitials = [`S`, `M`, `T`, `W`, `T`, `F`, `S`]
/** Calendar grid cells: days 1–30 of the month, then `0` for the blank trailing cells. */
const monthDays = Array.from(
  {
    length: 35,
  },
  (cell, index) => (index < 30 ? index + 1 : 0),
)
const weekDays = [8, 9, 10, 11, 12, 13, 14]
/** Days that have a route. */
const routeDays = new Set([10, 11, 12])
const isMenu = computed(() => props.screen === `menu` || props.screen === `guest`)
const isGuest = computed(() => props.screen === `guest`)
const mapOptions = computed<DlaShellMap>(() =>
  props.screen === `month`
    ? {
        bare: true,
        insetTop: 420,
        insetBottom: 220,
      }
    : props.screen === `day`
      ? {
          insetTop: 210,
          insetBottom: 330,
          pad: 34,
        }
      : {
          insetTop: 520,
          insetBottom: 20,
        },
)
const project = computed(() =>
  createMapProjection({
    pad: mapOptions.value.pad ?? 40,
    insetTop: mapOptions.value.insetTop,
    insetBottom: mapOptions.value.insetBottom,
  }),
)
const depotPoint = computed(() => project.value(demoDepot))
const farthestPoint = computed(() => project.value(demoDestinations[9]))
</script>

<template>
  <DlaShell :time="isMenu ? `9:50` : `7:40`" :map="mapOptions" :wash="isMenu ? `strong` : `soft`">
    <template v-if="isMenu">
      <header class="dla-top">
        <span v-if="isGuest" class="me dla-gl">
          <span class="me__avatar me__avatar--guest">
            <Icon name="user" :size="20" />
          </span>
          <span class="me__text">
            <b>Not signed in</b>
            <small>Mobile Free · no account</small>
          </span>
          <Icon name="chevron-down" :size="16" class="me__chev" />
        </span>
        <span v-else class="me dla-gl">
          <span class="me__avatar" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
          <span class="me__text">
            <b>{{ currentDriver.name }}</b>
            <small>Driver · Vehicle 104</small>
          </span>
          <Icon name="chevron-down" :size="16" class="me__chev" />
        </span>
        <button class="dla-round dla-gl" type="button" aria-label="Close menu">
          <Icon name="close" :size="20" />
        </button>
      </header>
      <section class="dla-card dla-card--top dla-gl">
        <div class="tiles">
          <button v-for="tile in menuTiles" :key="tile.label" class="tile" type="button">
            <Icon :name="tile.icon" :size="22" />
            <span>{{ tile.label }}</span>
          </button>
        </div>
        <div class="dla-group">
          <button class="dla-item" type="button">
            <Icon name="route" :size="20" />
            <span class="dla-item__text">
              <b>Route 0001</b>
              <small>{{ isGuest ? `On this phone` : `Started 9:02 AM` }}</small>
            </span>
            <span class="dla-chip dla-chip--ok">Current</span>
          </button>
          <button class="dla-item" type="button">
            <Icon name="plus" :size="20" />
            <span class="dla-item__text">
              <b>New Route</b>
            </span>
            <Icon name="chevron-right" :size="16" class="dla-item__chev" />
          </button>
          <button class="dla-item" type="button">
            <Icon name="message" :size="20" />
            <span class="dla-item__text">
              <b>Share Feedback</b>
            </span>
            <Icon name="chevron-right" :size="16" class="dla-item__chev" />
          </button>
        </div>
        <div class="plan">
          <Icon name="star" :size="20" />
          <span class="plan__text">
            <b>Mobile Free</b>
            <small>{{ isGuest ? `No account` : `Route limits apply` }}</small>
          </span>
          <button class="dla-lime" type="button"><Icon name="star" :size="16" /> Upgrade</button>
        </div>
        <AppButton v-if="isGuest" class="signin" block icon="user">Sign In</AppButton>
        <button v-else class="dla-item out" type="button">
          <Icon name="logout" :size="20" />
          <span class="dla-item__text">
            <b>Sign Out</b>
            <small>joe.hart@citycourier.com</small>
          </span>
        </button>
      </section>
    </template>
    <template v-else>
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back to map">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>My Routes</b>
          <small>November 2026</small>
        </span>
        <button class="dla-round dla-gl" type="button" aria-label="Search routes">
          <Icon name="search" :size="20" />
        </button>
      </header>
      <section v-if="screen === `month`" class="dla-card dla-card--top dla-gl cal">
        <div class="cal__head">
          <button class="dla-round dla-round--sm" type="button" aria-label="Previous month">
            <Icon name="chevron-left" :size="18" />
          </button>
          <b>November 2026</b>
          <button class="dla-round dla-round--sm" type="button" aria-label="Next month">
            <Icon name="chevron-right" :size="18" />
          </button>
        </div>
        <div class="cal__grid">
          <span v-for="(initial, index) in weekdayInitials" :key="`w${index}`" class="cal__wd">{{ initial }}</span>
          <span
            v-for="(day, index) in monthDays"
            :key="index"
            class="cal__d"
            :class="{ 'cal__d--today': day === 12, 'cal__d--on': day === 13, 'cal__d--off': !day }"
          >{{ day || `` }}<i v-if="routeDays.has(day)"></i></span>
        </div>
      </section>
      <section v-if="screen === `month`" class="dla-card dla-card--bottom dla-gl">
        <p class="dla-cap">Fri, Nov 13</p>
        <h1 class="dla-h2">No routes this day</h1>
        <p class="dla-sub">Routes that were not scheduled or have expired are removed.</p>
        <AppButton class="go" block icon="plus">Plan New Route</AppButton>
      </section>
      <template v-if="screen === `day`">
        <section class="dla-card dla-card--top dla-gl strip">
          <span v-for="(day, index) in weekDays" :key="day" class="strip__d" :class="{ 'strip__d--on': day === 12 }">
            <small>{{ weekdayInitials[index] }}</small>
            <b>{{ day }}</b>
            <i v-if="routeDays.has(day)"></i>
          </span>
          <button class="strip__more" type="button" aria-label="Show month">
            <Icon name="chevron-down" :size="18" />
          </button>
        </section>
        <div class="dla-tag dla-tag--right" :style="{ left: `${depotPoint.x}px`, top: `${depotPoint.y}px` }">
          <span class="dla-tag__dot dla-tag__dot--route"></span>
          <span class="dla-tag__body dla-gl">
            <small>Start · 9:00 AM</small>
            <b>{{ demoDepot.street }}</b>
          </span>
        </div>
        <div class="dla-tag dla-tag--left" :style="{ left: `${farthestPoint.x}px`, top: `${farthestPoint.y}px` }">
          <span class="dla-tag__dot"></span>
          <span class="dla-tag__body dla-gl">
            <small>Farthest · 11:17</small>
            <b>{{ demoDestinations[9].street }}</b>
          </span>
        </div>
        <section class="dla-card dla-card--bottom dla-gl">
          <button class="expire" type="button">
            <Icon name="timer" :size="18" />
            <span>
              <b>Expiring in 4 days</b>
              <small>Subscribe to remove limits</small>
            </span>
            <Icon name="chevron-right" :size="16" />
          </button>
          <div class="head">
            <span class="dla-chip dla-chip--ok">Current</span>
            <span class="dla-cap">Start 9:00 AM</span>
            <button class="ico" type="button" aria-label="Route info">
              <Icon name="info" :size="20" />
            </button>
            <button class="ico" type="button" aria-label="Route actions">
              <Icon name="more" :size="20" />
            </button>
          </div>
          <h1 class="dla-h2">Route 0001</h1>
          <p class="dla-sub">15 destinations · 17 mi · back by 12:40 PM</p>
          <div class="bar">
            <i :style="{ width: `20%` }"></i>
          </div>
          <p class="bar__txt">
            <span>3 of 15 done</span>
            <b>20%</b>
          </p>
          <div class="dla-row">
            <button class="dla-ghost dla-gl dla-grow" type="button"><Icon name="plus" :size="18" /> New</button>
            <AppButton class="dla-grow" icon="map">Open Route</AppButton>
          </div>
        </section>
      </template>
    </template>
  </DlaShell>
</template>

<style scoped>
.me {
  border-radius: 999px;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  height: 52px;
  padding: 0 14px 0 6px;
  display: flex;
}
.me__avatar {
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
.me__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.me__text b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.me__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.me__chev {
  transform: rotate(180deg);
}
.tiles {
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 12px;
  display: grid;
}
.tile {
  font-family: inherit;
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
.dla--night .tile {
  background: #ffffff14;
}
.tile :deep(svg) {
  color: var(--c-primary);
}
.plan {
  border-top: 1px solid #14213d14;
  border-bottom: 1px solid #14213d14;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
  padding: 10px 2px 10px 14px;
  display: flex;
}
.dla--night .plan {
  border-color: #ffffff1a;
}
.plan > svg {
  color: var(--c-success);
  flex: none;
}
.plan__text {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.plan__text b {
  font-size: var(--fs-body);
  line-height: 22px;
}
.plan__text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.out {
  margin-top: 4px;
}
.cal {
  padding: 8px 12px 12px;
}
.cal__head {
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
  display: flex;
}
.cal__head b {
  font-size: var(--fs-body);
}
.cal__grid {
  grid-template-columns: repeat(7, 1fr);
  row-gap: 2px;
  display: grid;
}
.cal__wd {
  font-size: 12px;
  font-weight: var(--fw-strong);
  text-align: center;
  color: var(--c-text-3);
  padding: 4px 0;
}
.cal__d {
  width: 44px;
  height: 40px;
  font-size: var(--fs-small);
  font-variant-numeric: tabular-nums;
  border-radius: 14px;
  justify-content: center;
  align-items: center;
  margin: 0 auto;
  font-weight: 600;
  display: flex;
  position: relative;
}
.cal__d i,
.strip__d i {
  background: var(--c-route);
  border-radius: 50%;
  width: 5px;
  height: 5px;
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translate(-50%);
}
.cal__d--today {
  color: var(--c-primary);
  box-shadow: inset 0 0 0 2px var(--c-primary);
}
.cal__d--on {
  background: var(--c-primary);
  color: #fff;
}
.cal__d--off {
  visibility: hidden;
}
.go {
  margin-top: 16px;
}
.strip {
  align-items: center;
  gap: 2px;
  padding: 8px;
  display: flex;
}
.strip__d {
  border-radius: 16px;
  flex-direction: column;
  flex: 1;
  align-items: center;
  padding: 6px 0 12px;
  display: flex;
  position: relative;
}
.strip__d small {
  font-size: 12px;
  font-weight: var(--fw-strong);
  color: var(--c-text-3);
}
.strip__d b {
  font-size: var(--fs-body);
  font-variant-numeric: tabular-nums;
  line-height: 22px;
}
.strip__d--on {
  background: var(--c-primary);
  color: #fff;
}
.strip__d--on small {
  color: #ffffffbf;
}
.strip__d--on i {
  background: #fff;
}
.strip__more {
  width: 44px;
  height: 44px;
  color: var(--c-text-1);
  cursor: pointer;
  background: #ffffffb3;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.dla--night .strip__more {
  background: #ffffff1a;
}
.expire {
  text-align: left;
  color: #b04500;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-bottom: 1px solid #14213d14;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 52px;
  margin-bottom: 10px;
  padding: 0 0 10px;
  font-family: inherit;
  display: flex;
}
.dla--night .expire {
  color: #ffb27a;
  border-bottom-color: #ffffff1a;
}
.expire span {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.expire b {
  font-size: var(--fs-small);
  line-height: 20px;
}
.expire small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.head {
  align-items: center;
  gap: 8px;
  display: flex;
}
.ico {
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
  margin: -8px -6px -8px 0;
  padding: 0;
  display: inline-flex;
}
.head .ico:first-of-type {
  margin-left: auto;
}
.me__avatar--guest {
  color: var(--c-text-2);
  background: #14213d1f;
}
.signin {
  margin-top: 12px;
}
.bar {
  background: #14213d1a;
  border-radius: 3px;
  height: 6px;
  margin-top: 12px;
  overflow: hidden;
}
.dla--night .bar {
  background: #ffffff24;
}
.bar i {
  background: var(--c-success);
  border-radius: 3px;
  height: 100%;
  display: block;
}
.bar__txt {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  justify-content: space-between;
  margin: 6px 0 0;
  display: flex;
}
</style>
