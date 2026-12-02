<script setup lang="ts">
import { computed } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver, demoDestinations, demoDrivers, demoRoute } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import MetricRow from '@/components/ui/MetricRow.vue'
import { useDriverSession } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AvatarStack from '@/components/ui/AvatarStack.vue'
import TodayBoard from '@/components/next/route/TodayBoard.vue'
import TodayDeck from '@/components/next/route/TodayDeck.vue'
import TodayLedger from '@/components/next/route/TodayLedger.vue'
import TodayPath from '@/components/next/route/TodayPath.vue'
import type { WeekDay } from '@/types/next-route'

const { actions, counts, finish, flow } = useDriverSession()
const weekDays: WeekDay[] = [
  [`Mon`, 9],
  [`Tue`, 10],
  [`Wed`, 11],
  [`Thu`, 12],
  [`Fri`, 13],
  [`Sat`, 14],
  [`Sun`, 15],
]
const routeState = computed(() => (flow.ended ? `ended` : flow.started ? `started` : `planned`))
</script>

<template>
  <TodayDeck v-if="designVariants.home === `deck`" />
  <TodayBoard v-else-if="designVariants.home === `board`" />
  <TodayLedger v-else-if="designVariants.home === `ledger`" />
  <TodayPath v-else-if="designVariants.home === `path`" />
  <div v-else class="today">
    <StatusBar />
    <header class="today__head">
      <div>
        <p class="today__date">{{ demoRoute.date }}</p>
        <h1 class="today__title">My Routes</h1>
      </div>
      <div class="today__tools">
        <IconButton icon="search" label="Search routes" />
        <button
          class="today__avatar"
          type="button"
          aria-label="Open menu"
          :style="{ background: currentDriver.color }"
          @click="actions.openMenu()"
        >{{ currentDriver.initials }}</button>
      </div>
    </header>
    <div class="days">
      <button
        v-for="[dayName, day] in weekDays"
        :key="day"
        class="days__day"
        :class="{ 'days__day--on': day === 12 }"
        type="button"
      >
        <span class="days__name">{{ dayName }}</span>
        <span class="days__num">{{ day }}</span>
        <span class="days__dot" :class="{ 'days__dot--on': day === 12 || day === 13 }"></span>
      </button>
    </div>
    <div class="today__list">
      <p v-if="designVariants.sections === `caption`" class="today__section">2 Routes</p>
      <article class="card">
        <button class="card__map" type="button" aria-label="Open route" @click="actions.openRoute()">
          <MapView :statuses="flow.statuses" :current="flow.current" :started="flow.started" :pad="14" dots />
          <span v-if="routeState === `started`" class="card__flag card__flag--live">In Progress</span>
          <span v-else-if="routeState === `ended`" class="card__flag card__flag--done">Completed</span>
          <span v-else class="card__flag">Next</span>
        </button>
        <div class="card__body">
          <div class="card__head">
            <h2 class="card__title">{{ demoRoute.name }}</h2>
            <IconButton class="card__more" icon="more" label="Route actions" @click="actions.openRouteActions()" />
          </div>
          <p class="card__sub">Starts {{ demoRoute.start }} · {{ demoDestinations.length }} destinations</p>
          <MetricRow
            v-if="routeState === `planned`"
            class="card__metrics"
            :items="[{ label: `Duration`, value: demoRoute.duration }, { label: `Distance`, value: demoRoute.distance }, { label: `Pieces`, value: `37` }]"
          />
          <template v-else>
            <div class="card__progress">
              <span>{{ counts.completed + counts.failed }} of {{ counts.total }} visited</span>
              <span v-if="counts.failed" class="card__failed">{{ counts.failed }} failed</span>
              <span v-if="routeState === `started`" class="card__finish" :class="{ 'card__finish--late': finish.late }">Finish about {{ finish.time }} · {{ finish.delta }}</span>
              <span class="card__expiry"><Icon name="clock" :size="14" />Expires in 7 days</span>
            </div>
            <ProgressBar :completed="counts.completed" :failed="counts.failed" :total="counts.total" />
          </template>
          <div class="card__crew">
            <AvatarStack :people="demoDrivers" />
            <span>Crew of {{ demoDrivers.length }}</span>
          </div>
          <AppButton v-if="routeState === `planned`" icon="route" block @click="actions.startRoute()">Start Route</AppButton>
          <AppButton v-else-if="routeState === `started`" icon="route" block @click="actions.openRoute()">Continue Route</AppButton>
          <AppButton v-else variant="secondary" block @click="actions.openRoute()">View Route</AppButton>
        </div>
      </article>
      <p v-if="designVariants.sections === `title`" class="today__later">Later Today</p>
      <article class="later">
        <span class="later__time">2:00 PM</span>
        <div class="later__main">
          <span class="later__name">Afternoon Pickups 0002</span>
          <span class="later__sub">8 destinations · 1h 40m</span>
        </div>
        <Icon name="chevron-right" :size="18" class="later__chev" />
      </article>
      <AppButton class="today__new" variant="quiet" icon="plus" block>Plan New Route</AppButton>
    </div>
  </div>
</template>

<style scoped>
.today {
  background: var(--c-bg);
  scrollbar-width: none;
  padding-bottom: 40px;
  position: absolute;
  inset: 0;
  overflow-y: auto;
}
.today__head {
  padding: 66px var(--sp-gutter) 14px;
  justify-content: space-between;
  align-items: flex-end;
  display: flex;
}
.today__date {
  color: var(--c-text-2);
  margin: 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.today__title {
  margin: 0;
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
.today__avatar {
  color: #fff;
  cursor: pointer;
  border: none;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  display: flex;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.days {
  padding: 4px var(--sp-gutter) 22px;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
  display: grid;
}
.days__day {
  border-radius: var(--r-control);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 9px 0 7px;
  display: flex;
}
.days__name {
  color: var(--c-text-3);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.days__num {
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.days__dot {
  border-radius: 50%;
  width: 4px;
  height: 4px;
}
.days__dot--on {
  background: var(--c-primary);
}
.days__day--on {
  background: var(--c-primary);
  box-shadow: var(--shadow-float);
  color: #fff;
}
.days__day--on .days__name {
  color: #ffffffbf;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.days__day--on .days__dot {
  background: #fff;
}
.today__list {
  gap: var(--sp-gap);
  padding: 0 var(--sp-gutter);
  flex-direction: column;
  display: flex;
}
.today__section {
  color: var(--c-text-3);
  margin: 0;
  font-family: var(--ts-overline-family);
  font-size: var(--ts-overline-size);
  font-weight: var(--ts-overline-weight);
  line-height: var(--ts-overline-lh);
  letter-spacing: var(--ts-overline-ls);
  text-transform: var(--ts-overline-tt);
}
.card {
  border: var(--card-border);
  box-shadow: var(--shadow-card);
  border-radius: var(--r-card);
  background: var(--c-surface);
  overflow: hidden;
}
.card__map {
  cursor: pointer;
  background: var(--c-map-land);
  border: none;
  width: 100%;
  height: 184px;
  padding: 0;
  display: block;
  position: relative;
}
.card__flag {
  background: var(--c-text-1);
  color: #fff;
  border-radius: 999px;
  padding: 5px 11px;
  position: absolute;
  top: 12px;
  left: 12px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.card__flag--live {
  background: var(--c-primary);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.card__flag--done {
  background: var(--c-success);
}
.card__body {
  padding: var(--sp-card);
  flex-direction: column;
  gap: 18px;
  display: flex;
}
.card__title {
  margin: 0;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.card__sub {
  color: var(--c-text-2);
  margin: -15px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.card__progress {
  white-space: nowrap;
  font-size: var(--fs-small);
  font-weight: var(--fw-medium);
  flex-direction: column;
  gap: 2px;
  margin-bottom: -8px;
  display: flex;
}
.card__failed {
  color: var(--c-danger);
}
.card__crew {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  align-items: center;
  gap: 10px;
  display: flex;
}
.today__later {
  margin: calc(var(--sp-section) - var(--sp-gap)) 0 -4px;
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
}
.card__metrics {
  border-radius: var(--r-control);
  background: var(--c-surface-2);
  padding: 16px;
}
.later {
  padding: 18px var(--sp-card);
  box-shadow: var(--shadow-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  align-items: center;
  gap: 14px;
  display: flex;
}
.later__time {
  width: 64px;
  font-variant-numeric: tabular-nums;
  flex: none;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.later__main {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.later__name {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.later__sub {
  color: var(--c-text-2);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.later__chev {
  color: var(--c-text-3);
}
.today__tools {
  align-items: center;
  gap: 10px;
  display: flex;
}
.card__head {
  align-items: flex-start;
  gap: 8px;
  display: flex;
}
.card__head .card__title {
  flex: 1;
  min-width: 0;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.card__more {
  color: var(--c-text-2);
  background: 0 0;
  border-color: #0000;
  margin: -6px -8px 0 0;
}
.card__expiry {
  color: color-mix(in srgb, var(--c-warning) 72%, #000);
  align-items: center;
  gap: 5px;
  display: inline-flex;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.card__finish {
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.card__finish--late {
  color: var(--c-danger);
  font-weight: var(--fw-strong);
}
.card__progress > span {
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.card__crew > span {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
</style>
