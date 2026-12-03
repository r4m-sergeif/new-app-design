<script setup lang="ts">
import { computed } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver, demoDestinations, demoRoute } from '@/modules/data/demo-route'
import StatusPill from '@/components/ui/StatusPill.vue'
import MapView from '@/components/shared/MapView.vue'
import { estimateRouteFinish, useOptionalDriverSession } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import type { MarkedWeekDay } from '@/types/next-route'

withDefaults(
  defineProps<{
    empty?: boolean
  }>(),
  {
    empty: false,
  },
)
const session = useOptionalDriverSession()
const weekDays: MarkedWeekDay[] = [
  [`M`, 9, false],
  [`T`, 10, true],
  [`W`, 11, true],
  [`T`, 12, true],
  [`F`, 13, true],
  [`S`, 14, false],
  [`S`, 15, false],
]
const routeState = computed(() => (session?.flow.ended ? `ended` : session?.flow.started ? `started` : `planned`))
const statuses = computed(() => session?.flow.statuses ?? demoDestinations.map(() => `pending`))
const counts = computed(
  () =>
    session?.counts.value ?? {
      completed: 0,
      failed: 0,
      total: demoDestinations.length,
    },
)
const visitedCount = computed(() => counts.value.completed + counts.value.failed)
const nextDestination = computed(() => (session ? session.currentDestination.value : demoDestinations[0]))
const finish = computed(() => session?.finish.value ?? estimateRouteFinish(0))
const openRoute = () => session?.actions.openRoute()
const onPrimaryAction = () => (routeState.value === `planned` ? session?.actions.startRoute() : session?.actions.openRoute())
</script>

<template>
  <div class="td">
    <StatusBar />
    <div class="td__scroll">
      <header class="td__head">
        <div class="td__who">
          <button
            class="td__avatar"
            type="button"
            aria-label="Open menu"
            :style="{ background: currentDriver.color }"
            @click="session?.actions.openMenu()"
          >{{ currentDriver.initials }}</button>
          <span class="td__id">
            <b>{{ currentDriver.name }}</b>
            <span>Vehicle 104</span>
          </span>
          <IconButton icon="search" label="Search routes" />
        </div>
        <h1 class="td__title">Today</h1>
      </header>
      <div class="week" role="tablist" aria-label="Week">
        <button
          v-for="[dayName, day, hasRoutes] in weekDays"
          :key="day"
          class="week__day"
          :class="{ 'week__day--on': day === 12 }"
          type="button"
          role="tab"
          :aria-selected="day === 12"
        >
          <span class="week__name">{{ dayName }}</span>
          <span class="week__num">{{ day }}</span>
          <span class="week__dot" :class="{ 'week__dot--on': hasRoutes && !empty }"></span>
        </button>
      </div>
      <section v-if="empty" class="empty">
        <h2 class="empty__title">No routes for today</h2>
        <p class="empty__text">Plan a route from your own addresses, or wait for dispatch to assign one.</p>
      </section>
      <template v-else>
        <p class="td__cap">2 routes</p>
        <article class="rc">
          <div class="rc__top">
            <div class="rc__title">
              <h2 class="rc__name">{{ demoRoute.name }}</h2>
              <span class="rc__sub">Starts {{ demoRoute.start }}, {{ demoDestinations.length }} destinations, {{ demoRoute.distance }}</span>
              <span
                v-if="!(routeState === `ended`)"
                class="rc__finish"
                :class="{ 'rc__finish--late': routeState === `started` && finish.late }"
              >{{ routeState === `started` ? `Projected finish ${finish.time} · ${finish.delta}` : `Projected finish ${finish.time}` }}</span>
              <span class="rc__expiry">Expires in 7 days</span>
            </div>
            <StatusPill v-if="routeState === `ended`" tone="done" icon="check">Completed</StatusPill>
            <IconButton
              class="rc__more"
              icon="more"
              label="Route actions"
              @click="session?.actions.openRouteActions()"
            />
          </div>
          <button class="rc__map" type="button" aria-label="Open route" @click="openRoute()">
            <MapView :statuses="statuses" :current="nextDestination.id - 1" :started="routeState === `started`" :pad="16" dots />
          </button>
          <div v-if="routeState === `started`" class="rc__progress">
            <div class="rc__progress-text">
              <span><b>{{ visitedCount }}</b> of {{ counts.total }} visited</span>
              <span v-if="counts.failed" class="rc__failed">{{ counts.failed }} failed</span>
            </div>
            <ProgressBar :completed="counts.completed" :failed="counts.failed" :total="counts.total" />
            <div class="rc__next">
              <span class="rc__next-text">
                <small>Next destination</small>
                <b>{{ nextDestination.street }}</b>
              </span>
              <span class="rc__next-eta">{{ nextDestination.eta }}</span>
            </div>
          </div>
        </article>
        <article class="later">
          <span class="later__time">2:00 PM</span>
          <span class="later__main">
            <b>Afternoon Pickups 0002</b>
            <span>8 destinations, 9 mi</span>
          </span>
        </article>
        <AppButton class="td__new" variant="quiet" icon="plus" block>New Route</AppButton>
      </template>
    </div>
    <footer class="dock">
      <template v-if="empty">
        <AppButton variant="secondary" icon="export" block>Import</AppButton>
        <AppButton icon="plus" block>New Route</AppButton>
      </template>
      <template v-else>
        <AppButton variant="secondary" icon="scan" block>Load</AppButton>
        <AppButton v-if="routeState === `ended`" variant="secondary" block @click="openRoute()">Route Report</AppButton>
        <AppButton v-else icon="route" block @click="onPrimaryAction()">{{ routeState === `started` ? `Continue` : `Start Route` }}</AppButton>
      </template>
    </footer>
  </div>
</template>

<style scoped>
.td {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.td__scroll {
  scrollbar-width: none;
  flex: 1;
  min-height: 0;
  padding-bottom: 20px;
  overflow-y: auto;
}
.td__head {
  padding: 58px var(--sp-gutter) 4px;
}
.td__who {
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  display: flex;
}
.td__avatar {
  color: #fff;
  cursor: pointer;
  border: none;
  border-radius: 10px;
  justify-content: center;
  align-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  font-size: 14px;
  font-weight: 700;
  display: flex;
}
.td__id {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  flex-direction: column;
  flex: 1;
  line-height: 17px;
  display: flex;
}
.td__id b {
  font-size: var(--fs-small);
  color: var(--c-text-1);
  font-weight: 600;
  line-height: 19px;
}
.td__title {
  letter-spacing: -0.025em;
  margin: 0;
  font-size: 34px;
  font-weight: 700;
  line-height: 40px;
}
.week {
  padding: 10px var(--sp-gutter) 14px;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  display: grid;
}
.week__day {
  border-radius: var(--r-control);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex-direction: column;
  align-items: center;
  height: 56px;
  padding: 6px 0 0;
  display: flex;
}
.week__name {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  font-weight: 600;
  line-height: 16px;
}
.week__num {
  font-size: var(--fs-body);
  font-weight: 600;
  line-height: 24px;
}
.week__dot {
  border-radius: 50%;
  width: 5px;
  height: 5px;
  margin-top: 1px;
}
.week__dot--on {
  background: var(--c-primary);
}
.week__day--on {
  background: var(--c-text-1);
  color: #fff;
}
.week__day--on .week__name {
  color: #ffffffc7;
}
.week__day--on .week__dot--on {
  background: #fff;
}
.td__cap {
  margin: 10px var(--sp-gutter) 10px;
  font-size: var(--fs-small);
  color: var(--c-text-2);
  font-weight: 600;
  line-height: 20px;
}
.rc {
  margin: 0 var(--sp-gutter);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}
.rc__top {
  padding: 14px var(--sp-card);
  align-items: flex-start;
  gap: 12px;
  display: flex;
}
.rc__title {
  flex-direction: column;
  flex: 1;
  gap: 2px;
  min-width: 0;
  display: flex;
}
.rc__name {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  letter-spacing: var(--ls-title);
  margin: 0;
  font-weight: 700;
}
.rc__sub {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
}
.rc__map {
  cursor: pointer;
  border: none;
  width: 100%;
  height: 160px;
  padding: 0;
  display: block;
  position: relative;
}
.rc__progress {
  padding: 14px var(--sp-card) 16px;
  flex-direction: column;
  gap: 8px;
  display: flex;
}
.rc__progress-text {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  justify-content: space-between;
  display: flex;
}
.rc__failed {
  color: var(--c-danger);
  font-weight: 600;
}
.rc__next {
  align-items: flex-end;
  gap: 12px;
  margin-top: 6px;
  display: flex;
}
.rc__next-text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.rc__next-text small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  font-weight: 600;
  line-height: 16px;
}
.rc__next-text b {
  font-size: var(--fs-body);
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 600;
  line-height: 22px;
  overflow: hidden;
}
.rc__next-eta {
  font-size: var(--fs-body);
  font-weight: 600;
  line-height: 22px;
}
.later {
  margin: var(--sp-gap) var(--sp-gutter) 0;
  padding: 14px var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  align-items: center;
  gap: 14px;
  display: flex;
}
.later__time {
  width: 72px;
  font-size: var(--fs-body);
  flex: none;
  font-weight: 600;
  line-height: 22px;
}
.later__main {
  min-width: 0;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  flex-direction: column;
  flex: 1;
  display: flex;
}
.later__main b {
  font-size: var(--fs-body);
  color: var(--c-text-1);
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 600;
  line-height: 22px;
  overflow: hidden;
}
.empty {
  margin: 8px var(--sp-gutter) 0;
  padding: 20px var(--sp-card);
  border-radius: var(--r-card);
  background: var(--c-surface);
}
.empty__title {
  font-size: var(--fs-title);
  letter-spacing: -0.015em;
  margin: 0 0 4px;
  font-weight: 700;
  line-height: 28px;
}
.empty__text {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin: 0;
  line-height: 21px;
}
.dock {
  padding: 12px var(--sp-gutter) 34px;
  border-top: 1px solid var(--c-line);
  background: var(--c-surface);
  flex: none;
  gap: 10px;
  display: flex;
}
.rc__finish {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
  margin-top: 2px;
  font-weight: 600;
  display: block;
}
.rc__expiry {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: color-mix(in srgb, var(--c-warning) 72%, #000);
  font-weight: 600;
}
.rc__more {
  color: var(--c-text-2);
  background: 0 0;
  border-color: #0000;
  margin: -6px -10px 0 0;
}
.td__new {
  width: auto;
  margin: 10px var(--sp-gutter) 0;
}
.rc__finish--late {
  color: var(--c-danger);
}
</style>
