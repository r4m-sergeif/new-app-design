<script setup lang="ts">
import CurrentIcon from '@/components/current/CurrentIcon.vue'
import CurrentStatusBar from '@/components/current/CurrentStatusBar.vue'
import { classicRouteSummary } from '@/modules/data/classic-route'
import CtaButton from '@/components/current/CtaButton.vue'
import CurrentMapView from '@/components/current/CurrentMapView.vue'
import type { RouteState } from '@/types/current'

withDefaults(
  defineProps<{
    state?: RouteState
  }>(),
  {
    state: `started`,
  },
)
const weekDays: [letter: string, day: number][] = [
  [`S`, 8],
  [`M`, 9],
  [`T`, 10],
  [`W`, 11],
  [`T`, 12],
  [`F`, 13],
  [`S`, 14],
]
</script>

<template>
  <div class="scr">
    <CurrentStatusBar />
    <header class="top">
      <CurrentIcon name="menu" :size="24" />
      <h1>My Routes</h1>
      <button class="top__month" type="button">November, 2026 <CurrentIcon name="chevron-down" :size="16" /></button>
    </header>
    <div class="days">
      <div v-for="[letter, day] in weekDays" :key="day" class="days__d" :class="{ 'days__d--on': day === 12 }">
        <span>{{ letter }}</span>
        <b>{{ day }}</b>
      </div>
    </div>
    <div v-if="state === `empty`" class="empty">
      <div class="empty__ic">
        <CurrentIcon name="plus" :size="22" />
      </div>
      <h2>No Routes Yet</h2>
      <p>Routes were not scheduled or have expired and were removed</p>
    </div>
    <article v-else class="card">
      <div class="card__map">
        <CurrentMapView />
        <span class="card__badge">Current</span>
      </div>
      <div class="card__note">
        <span>Expiring in 7 days</span>
        <CurrentIcon name="chevron-right" :size="18" />
      </div>
      <div class="card__body">
        <p class="card__cap">Planned Start</p>
        <h3>Today, 6:13 PM</h3>
        <p class="card__sub">{{ classicRouteSummary.name }}</p>
        <p class="card__cap">Destinations</p>
        <div class="bar">
          <span :style="{ width: state === `ended` ? `100%` : `0%` }"></span>
        </div>
        <div class="metrics">
          <div>
            <span>Duration</span>
            <b>{{ classicRouteSummary.duration }}</b>
          </div>
          <div>
            <span>Distance</span>
            <b>{{ classicRouteSummary.distance }}</b>
          </div>
          <div>
            <span>Destinations</span>
            <b>{{ classicRouteSummary.count }}</b>
          </div>
        </div>
        <div class="card__actions">
          <CtaButton v-if="state === `started`" icon="route">Resume Route</CtaButton>
          <CtaButton v-else-if="state === `ended`" variant="quiet">Route Ended</CtaButton>
          <CtaButton v-else icon="route">Start Route</CtaButton>
          <span class="rbtn">
            <CurrentIcon name="info" :size="20" />
          </span>
          <span class="rbtn">
            <CurrentIcon name="more" :size="20" />
          </span>
        </div>
      </div>
    </article>
    <footer class="foot">
      <button class="foot__plan" type="button"><CurrentIcon name="route" :size="18" />Plan New Route</button>
      <span class="rbtn">
        <CurrentIcon name="search" :size="20" />
      </span>
    </footer>
  </div>
</template>

<style scoped>
.scr {
  background: var(--c-bg);
  flex-direction: column;
  padding-top: 50px;
  display: flex;
  position: absolute;
  inset: 0;
}
.top {
  align-items: center;
  gap: 14px;
  padding: 10px 16px;
  display: flex;
}
.top h1 {
  font-size: var(--fs-headline);
  font-weight: var(--fw-regular);
  flex: 1;
  margin: 0;
}
.top__month {
  font: inherit;
  font-size: var(--fs-small);
  color: var(--c-text-2);
  background: 0 0;
  border: none;
  align-items: center;
  gap: 4px;
  padding: 0;
  display: inline-flex;
}
.days {
  grid-template-columns: repeat(7, 1fr);
  padding: 4px 8px 12px;
  display: grid;
}
.days__d {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  border-radius: 999px;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 0;
  display: flex;
}
.days__d b {
  font-size: var(--fs-title);
  font-weight: var(--fw-medium);
  color: var(--c-text-1);
}
.days__d--on {
  background: var(--c-brand);
}
.days__d--on,
.days__d--on b {
  color: #fff;
}
.card {
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  margin: 0 12px;
  overflow: hidden;
}
.card__map {
  height: 150px;
  position: relative;
}
.card__badge {
  border-radius: var(--r-control);
  background: var(--c-cta);
  color: #fff;
  font-size: var(--fs-small);
  font-weight: var(--fw-medium);
  padding: 5px 12px;
  position: absolute;
  top: 12px;
  left: 12px;
}
.card__note {
  background: var(--c-warning-soft);
  font-size: var(--fs-small);
  color: var(--c-text-2);
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  display: flex;
}
.card__body {
  padding: 14px 16px 16px;
}
.card__cap {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
  margin: 10px 0 2px;
}
.card__body h3 {
  font-size: var(--fs-headline);
  font-weight: var(--fw-regular);
  margin: 0;
}
.card__sub {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin: 0;
}
.bar {
  background: #d6e4f5;
  border-radius: 2px;
  height: 4px;
  margin: 4px 0;
}
.bar span {
  background: var(--c-route);
  border-radius: 2px;
  height: 100%;
  display: block;
}
.metrics {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin: 8px 0 14px;
  display: grid;
}
.metrics span {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
}
.metrics b {
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
  display: block;
}
.card__actions {
  align-items: center;
  gap: 10px;
  display: flex;
}
.card__actions > :deep(:first-child) {
  flex: 1;
}
.rbtn {
  border-radius: var(--r-control);
  background: var(--c-surface-2);
  width: 44px;
  height: 44px;
  color: var(--c-text-2);
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.empty {
  text-align: center;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 80px 32px;
  display: flex;
}
.empty__ic {
  background: var(--c-surface-2);
  width: 54px;
  height: 54px;
  color: var(--c-text-3);
  border-radius: 10px;
  justify-content: center;
  align-items: center;
  display: flex;
}
.empty h2 {
  font-size: var(--fs-headline);
  font-weight: var(--fw-regular);
  margin: 10px 0 0;
}
.empty p {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin: 0;
}
.foot {
  gap: 10px;
  margin-top: auto;
  padding: 12px 16px 30px;
  display: flex;
}
.foot__plan {
  height: var(--h-cta);
  border-radius: var(--r-control);
  background: var(--c-surface-2);
  font: inherit;
  font-size: var(--fs-body);
  color: var(--c-text-1);
  border: none;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 8px;
  display: flex;
}
</style>
