<script lang="ts">
const ringRadius = 30
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver, demoDestinations, demoRoute } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { estimateRouteFinish, useOptionalDriverSession } from '@/modules/stores/driver-session'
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
  [`Mon`, 9, false],
  [`Tue`, 10, true],
  [`Wed`, 11, true],
  [`Thu`, 12, true],
  [`Fri`, 13, true],
  [`Sat`, 14, false],
  [`Sun`, 15, false],
]
const ringCircumference = 2 * Math.PI * ringRadius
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
const progress = computed(() => (routeState.value === `ended` ? 1 : visitedCount.value / counts.value.total))
const firstName = currentDriver.name.split(` `)[0]
const finish = computed(() => session?.finish.value ?? estimateRouteFinish(0))
const openRoute = () => session?.actions.openRoute()
const onPrimaryAction = () => (routeState.value === `planned` ? session?.actions.startRoute() : session?.actions.openRoute())
</script>

<template>
  <div class="tp">
    <StatusBar />
    <div class="tp__scroll">
      <header class="tp__head">
        <div class="tp__who">
          <button
            class="tp__avatar"
            type="button"
            aria-label="Open menu"
            :style="{ background: currentDriver.color }"
            @click="session?.actions.openMenu()"
          >{{ currentDriver.initials }}</button>
          <span class="tp__id">
            <b>{{ currentDriver.name }}</b>
            <span>Vehicle 104</span>
          </span>
          <IconButton icon="search" label="Search routes" />
        </div>
        <h1 class="tp__title">Good morning, {{ firstName }}</h1>
        <p class="tp__date">{{ demoRoute.date }}</p>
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
      <section v-if="empty" class="card empty">
        <span class="empty__badge">
          <Icon name="route" :size="30" />
        </span>
        <h2 class="empty__title">No routes for today</h2>
        <p class="empty__text">Plan a route from your own addresses, or wait for dispatch to assign one.</p>
      </section>
      <template v-else>
        <article class="card route">
          <button class="route__top" type="button" @click="openRoute()">
            <span class="ring" :class="{ 'ring--done': routeState === `ended` }">
              <svg viewBox="0 0 72 72" aria-hidden="true">
                <circle cx="36" cy="36" :r="ringRadius" class="ring__track"></circle>
                <circle
                  cx="36"
                  cy="36"
                  :r="ringRadius"
                  class="ring__fill"
                  :stroke-dasharray="ringCircumference"
                  :stroke-dashoffset="ringCircumference * (1 - progress)"
                ></circle>
              </svg>
              <span v-if="routeState === `ended`" class="ring__text">
                <Icon name="check" :size="26" :stroke="3.4" />
              </span>
              <span v-else-if="routeState === `started`" class="ring__text">{{ visitedCount }}<small>/{{ counts.total }}</small></span>
              <span v-else class="ring__text">{{ counts.total }}<small>destinations</small></span>
            </span>
            <span class="route__text">
              <b>{{ demoRoute.name }}</b>
              <span v-if="routeState === `ended`">Completed at 12:40 PM</span>
              <span v-else-if="routeState === `started`" :class="{ route__late: finish.late }">Finish {{ finish.time }} · {{ finish.delta }}</span>
              <span v-else>Starts at {{ demoRoute.start }}, {{ demoRoute.distance }}</span>
            </span>
          </button>
          <button class="route__map" type="button" aria-label="Open route" @click="openRoute()">
            <MapView :statuses="statuses" :current="nextDestination.id - 1" :started="routeState === `started`" :pad="16" dots />
          </button>
          <div v-if="!(routeState === `ended`)" class="nextup">
            <span class="nextup__text">
              <small>{{ routeState === `started` ? `Next destination` : `First destination` }}</small>
              <b>{{ nextDestination.street }}</b>
            </span>
            <span class="nextup__eta">{{ nextDestination.eta }}</span>
          </div>
          <div class="route__foot">
            <span class="route__expiry"><Icon name="clock" :size="16" />Expires in 7 days</span>
            <IconButton
              class="route__more"
              icon="more"
              label="Route actions"
              @click="session?.actions.openRouteActions()"
            />
          </div>
        </article>
        <article class="card later">
          <span class="later__time">2:00 PM</span>
          <span class="later__main">
            <b>Afternoon Pickups 0002</b>
            <span>8 destinations, 9 mi</span>
          </span>
          <Icon name="chevron-right" :size="20" class="later__chev" />
        </article>
        <AppButton class="tp__new" variant="quiet" icon="plus" block>New Route</AppButton>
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
.tp {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.tp__scroll {
  scrollbar-width: none;
  flex: 1;
  min-height: 0;
  padding-bottom: 20px;
  overflow-y: auto;
}
.tp__head {
  padding: 58px var(--sp-gutter) 6px;
}
.tp__who {
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  display: flex;
}
.tp__avatar {
  color: #fff;
  cursor: pointer;
  border: none;
  border-radius: 14px;
  justify-content: center;
  align-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  font-size: 15px;
  font-weight: 800;
  display: flex;
  box-shadow: 0 3px #1a244040;
}
.tp__id {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  flex-direction: column;
  flex: 1;
  font-weight: 600;
  line-height: 17px;
  display: flex;
}
.tp__id b {
  font-size: var(--fs-body);
  color: var(--c-text-1);
  font-weight: 800;
  line-height: 20px;
}
.tp__title {
  font-family: 'Nunito Variable', var(--font);
  letter-spacing: -0.015em;
  margin: 0;
  font-size: 30px;
  font-weight: 900;
  line-height: 36px;
}
.tp__date {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 2px 0 0;
  font-weight: 600;
}
.week {
  padding: 14px var(--sp-gutter) 18px;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  display: grid;
}
.week__day {
  border: 2px solid var(--c-line);
  background: var(--c-surface);
  height: 62px;
  box-shadow: 0 3px 0 var(--c-line);
  cursor: pointer;
  border-radius: 14px;
  flex-direction: column;
  align-items: center;
  padding: 7px 0 0;
  display: flex;
}
.week__name {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  font-weight: 700;
  line-height: 15px;
}
.week__num {
  font-family: 'Nunito Variable', var(--font);
  font-size: var(--fs-body);
  font-weight: 900;
  line-height: 22px;
}
.week__dot {
  border-radius: 50%;
  width: 6px;
  height: 6px;
  margin-top: 2px;
}
.week__dot--on {
  background: var(--c-primary);
}
.week__day--on {
  border-color: var(--c-primary);
  background: var(--c-primary);
  box-shadow: 0 3px 0 color-mix(in srgb, var(--c-primary) 65%, #000);
  color: #fff;
}
.week__day--on .week__name {
  color: #ffffffd9;
}
.week__day--on .week__dot--on {
  background: #fff;
}
.card {
  margin: 0 var(--sp-gutter);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}
.route__foot {
  padding: 0 var(--sp-card) 14px;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  display: flex;
}
.route__expiry {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: color-mix(in srgb, var(--c-warning) 72%, #000);
  align-items: center;
  gap: 6px;
  font-weight: 800;
  display: flex;
}
.tp__new {
  width: auto;
  margin: 10px var(--sp-gutter) 0;
}
.route__top {
  width: 100%;
  padding: 14px var(--sp-card);
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 10px 14px;
  display: grid;
}
.ring {
  flex: none;
  width: 72px;
  height: 72px;
  position: relative;
}
.ring svg {
  width: 100%;
  height: 100%;
  display: block;
  transform: rotate(-90deg);
}
.ring__track {
  fill: none;
  stroke: var(--c-line);
  stroke-width: 9px;
}
.ring__fill {
  fill: none;
  stroke: var(--c-success);
  stroke-width: 9px;
  stroke-linecap: round;
}
.ring__text {
  font-family: 'Nunito Variable', var(--font);
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-size: 20px;
  font-weight: 900;
  line-height: 20px;
  display: flex;
  position: absolute;
  inset: 0;
}
.ring__text small {
  color: var(--c-text-2);
  font-size: 12px;
  font-weight: 800;
  line-height: 13px;
}
.ring--done .ring__text {
  color: var(--c-success);
}
.route__text {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  font-weight: 600;
  display: contents;
}
.route__text b {
  font-family: 'Nunito Variable', var(--font);
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--c-text-1);
  grid-area: 1/1 / auto/-1;
  font-weight: 900;
}
.route__map {
  border: none;
  border-top: 2px solid var(--c-line);
  cursor: pointer;
  width: 100%;
  height: 150px;
  padding: 0;
  display: block;
  position: relative;
}
.nextup {
  background: var(--c-pin);
  box-shadow: 0 3px 0 color-mix(in srgb, var(--c-pin) 70%, #000);
  border-radius: 14px;
  align-items: center;
  gap: 12px;
  margin: 12px;
  padding: 12px 16px;
  display: flex;
}
.nextup__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.nextup__text small {
  font-size: var(--fs-caption);
  color: var(--c-nav-ink-2);
  font-weight: 800;
  line-height: 16px;
}
.nextup__text b {
  font-family: 'Nunito Variable', var(--font);
  font-size: var(--fs-title);
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 900;
  line-height: 24px;
  overflow: hidden;
}
.nextup__eta {
  font-family: 'Nunito Variable', var(--font);
  font-size: var(--fs-body);
  font-weight: 900;
}
.later {
  padding: 14px var(--sp-card);
  align-items: center;
  gap: 14px;
  margin-top: 14px;
  display: flex;
}
.later__time {
  width: 74px;
  font-family: 'Nunito Variable', var(--font);
  font-size: var(--fs-body);
  flex: none;
  font-weight: 900;
}
.later__main {
  min-width: 0;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  flex-direction: column;
  flex: 1;
  font-weight: 600;
  display: flex;
}
.later__main b {
  font-size: var(--fs-body);
  color: var(--c-text-1);
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  font-weight: 800;
  line-height: 22px;
  display: -webkit-box;
  overflow: hidden;
}
.later__chev {
  color: var(--c-text-2);
}
.empty {
  padding: 22px var(--sp-card);
}
.empty__badge {
  background: var(--c-pin);
  width: 56px;
  height: 56px;
  box-shadow: 0 3px 0 color-mix(in srgb, var(--c-pin) 70%, #000);
  color: var(--c-text-1);
  border-radius: 16px;
  justify-content: center;
  align-items: center;
  display: flex;
}
.empty__title {
  font-family: 'Nunito Variable', var(--font);
  font-size: var(--fs-title);
  margin: 16px 0 4px;
  font-weight: 900;
  line-height: 30px;
}
.empty__text {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin: 0;
  font-weight: 600;
  line-height: 21px;
}
.dock {
  padding: 12px var(--sp-gutter) 34px;
  border-top: 2px solid var(--c-line);
  background: var(--c-surface);
  flex: none;
  gap: 10px;
  display: flex;
}
.route__text .route__late {
  color: var(--c-danger);
  font-weight: 800;
}
</style>
