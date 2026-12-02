<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver, demoDestinations, demoDrivers, demoRoute } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { createDriverSession, useOptionalDriverSession } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AvatarStack from '@/components/ui/AvatarStack.vue'
import type { WeekDay } from '@/types/next-route'

interface PlanStep {
  title: string
  text: string
}

interface BoardFact {
  value: string
  label: string
  tone?: string
}

const props = withDefaults(
  defineProps<{
    empty?: boolean
  }>(),
  {
    empty: false,
  },
)
const { actions, counts, flow } = useOptionalDriverSession() ?? createDriverSession()
const weekDays: WeekDay[] = [
  [`Mon`, 9],
  [`Tue`, 10],
  [`Wed`, 11],
  [`Thu`, 12],
  [`Fri`, 13],
  [`Sat`, 14],
  [`Sun`, 15],
]
const planSteps: PlanStep[] = [
  {
    title: `Add destinations`,
    text: `Type, speak or import addresses`,
  },
  {
    title: `Set the start`,
    text: `When and where the day begins`,
  },
  {
    title: `Plan the route`,
    text: `Fastest order in seconds`,
  },
]
const routeState = computed(() => (flow.ended ? `ended` : flow.started ? `started` : `planned`))
const visitedCount = computed(() => counts.value.completed + counts.value.failed)
const routeTitle = demoRoute.name.replace(/\s*\d+$/, ``)
const routeNumber = demoRoute.name.match(/\d+$/)?.[0] ?? ``
const boardFacts = computed<BoardFact[]>(() =>
  props.empty
    ? [
        {
          value: `0`,
          label: `Destinations`,
        },
        {
          value: `—`,
          label: `Miles`,
        },
        {
          value: `—`,
          label: `Drive`,
        },
      ]
    : routeState.value === `started`
      ? [
          {
            value: `${visitedCount.value}/${counts.value.total}`,
            label: `Visited`,
          },
          {
            value: String(counts.value.total - visitedCount.value),
            label: `Left`,
          },
          {
            value: `12:40`,
            label: `Finish ≈`,
          },
        ]
      : routeState.value === `ended`
        ? [
            {
              value: String(counts.value.completed),
              label: `Delivered`,
            },
            {
              value: String(counts.value.failed),
              label: `Failed`,
              tone: counts.value.failed ? `danger` : undefined,
            },
            {
              value: demoRoute.distance.replace(` mi`, ``),
              label: `Miles`,
            },
          ]
        : [
            {
              value: String(demoDestinations.length),
              label: `Destinations`,
            },
            {
              value: demoRoute.distance.replace(` mi`, ``),
              label: `Miles`,
            },
            {
              value: demoRoute.duration.replace(`h `, `:`).replace(`m`, ``),
              label: `Drive`,
            },
          ],
)
</script>

<template>
  <div class="tb">
    <StatusBar dark />
    <header class="tb__board">
      <div class="tb__top">
        <span class="tb__cap">{{ demoRoute.date }}</span>
        <span class="tb__avatar">{{ currentDriver.initials }}</span>
      </div>
      <h1 class="tb__title">My Routes</h1>
      <dl class="tb__facts">
        <div v-for="fact in boardFacts" :key="fact.label" class="tb__fact" :class="fact.tone && `tb__fact--${fact.tone}`">
          <dd class="tb__num">{{ fact.value }}</dd>
          <dt class="tb__label">{{ fact.label }}</dt>
        </div>
      </dl>
      <nav class="tb__days" aria-label="Day">
        <button v-for="[dayName, day] in weekDays" :key="day" class="tb__day" :class="{ 'tb__day--on': day === 12 }" type="button">
          <span class="tb__day-name">{{ dayName }}</span>
          <span class="tb__day-num">{{ day }}</span>
          <span class="tb__day-mark" :class="{ 'tb__day-mark--on': !props.empty && (day === 12 || day === 13) }"></span>
        </button>
      </nav>
    </header>
    <main v-if="props.empty" class="tb__body">
      <p class="tb__section">Nothing scheduled</p>
      <h2 class="tb__empty-title">No routes for Thursday</h2>
      <ol class="tb__steps">
        <li v-for="(step, index) in planSteps" :key="step.title" class="tb__step">
          <span class="tb__step-num">{{ String(index + 1).padStart(2, `0`) }}</span>
          <span class="tb__step-main">
            <b>{{ step.title }}</b>
            <span>{{ step.text }}</span>
          </span>
        </li>
      </ol>
      <AppButton icon="plus" block>Plan New Route</AppButton>
      <AppButton variant="secondary" icon="export" block>Import Addresses</AppButton>
    </main>
    <main v-else class="tb__body">
      <p class="tb__section">Routes · 2</p>
      <article class="ticket" :class="`ticket--${routeState}`">
        <div class="ticket__head">
          <span v-if="routeState === `started`" class="ticket__plate ticket__plate--live">In Progress</span>
          <span v-else-if="routeState === `ended`" class="ticket__plate ticket__plate--done"><Icon name="check" :size="14" :stroke="3" /> Completed </span>
          <span v-else class="ticket__plate">Next · {{ demoRoute.start }}</span>
          <span class="ticket__code">#{{ routeNumber }}</span>
        </div>
        <button class="ticket__name" type="button" @click="actions.openRoute()">
          <span>{{ routeTitle }}</span>
          <Icon name="chevron-right" :size="22" :stroke="2.6" />
        </button>
        <button class="ticket__map" type="button" aria-label="Open route" @click="actions.openRoute()">
          <MapView :statuses="flow.statuses" :current="flow.current" :started="flow.started" :pad="16" dots />
        </button>
        <div v-if="routeState === `started`" class="ticket__progress">
          <div class="ticket__progress-text">
            <b>{{ visitedCount }}</b>
            <span>of {{ counts.total }} visited</span>
            <span v-if="counts.failed" class="ticket__failed">{{ counts.failed }} failed</span>
          </div>
          <ProgressBar :completed="counts.completed" :failed="counts.failed" :total="counts.total" />
        </div>
        <dl class="ticket__grid">
          <div>
            <dt>Start</dt>
            <dd>{{ demoRoute.start }}</dd>
          </div>
          <div>
            <dt>{{ routeState === `ended` ? `Ended` : `Finish ≈` }}</dt>
            <dd>12:40 PM</dd>
          </div>
          <div>
            <dt>Pieces</dt>
            <dd>37</dd>
          </div>
        </dl>
        <div class="ticket__crew">
          <AvatarStack :people="demoDrivers" />
          <span>Crew of {{ demoDrivers.length }}</span>
        </div>
        <div class="ticket__cta">
          <AppButton v-if="routeState === `planned`" icon="route" block @click="actions.startRoute()">Start Route</AppButton>
          <AppButton v-else-if="routeState === `started`" icon="route" block @click="actions.openRoute()">Continue Route</AppButton>
          <AppButton v-else variant="secondary" block @click="actions.openRoute()">View Route</AppButton>
        </div>
      </article>
      <article class="later">
        <span class="later__time">2:00<small>PM</small></span>
        <span class="later__main">
          <b>Afternoon Pickups</b>
          <span>8 destinations · 9 mi · 1h 40m</span>
        </span>
        <span class="later__code">#0002</span>
      </article>
    </main>
  </div>
</template>

<style scoped>
.tb {
  background: var(--c-bg);
  scrollbar-width: none;
  position: absolute;
  inset: 0;
  overflow-y: auto;
}
.tb__board {
  padding: 58px var(--sp-gutter) 0;
  background: var(--c-nav-bg);
  color: var(--c-nav-ink);
}
.tb__top {
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.tb__cap {
  font-size: var(--fs-caption);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-nav-ink-2);
  font-weight: 700;
  line-height: 16px;
}
.tb__avatar {
  border-radius: var(--r-control);
  background: var(--c-nav-ink);
  width: 40px;
  height: 40px;
  color: var(--c-nav-bg);
  justify-content: center;
  align-items: center;
  font-size: 15px;
  font-weight: 800;
  display: flex;
}
.tb__title {
  letter-spacing: -0.01em;
  text-transform: uppercase;
  margin: 4px 0 18px;
  font-size: 52px;
  font-weight: 800;
  font-stretch: 75%;
  line-height: 50px;
}
.tb__facts {
  border-top: 1px solid #ffffff38;
  grid-template-columns: repeat(3, 1fr);
  margin: 0;
  display: grid;
}
.tb__fact {
  border-left: 1px solid #ffffff38;
  flex-direction: column;
  padding: 12px 0 14px 12px;
  display: flex;
}
.tb__fact:first-child {
  border-left: none;
  padding-left: 0;
}
.tb__num {
  font-variant-numeric: tabular-nums;
  margin: 0;
  font-size: 40px;
  font-weight: 800;
  font-stretch: 75%;
  line-height: 40px;
}
.tb__fact--danger .tb__num {
  color: #ff7a70;
}
.tb__label {
  font-size: var(--fs-caption);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-nav-ink-2);
  margin-top: 4px;
  font-weight: 700;
  line-height: 14px;
}
.tb__days {
  margin: 0 calc(var(--sp-gutter) * -1);
  border-top: 1px solid #ffffff38;
  grid-template-columns: repeat(7, 1fr);
  display: grid;
}
.tb__day {
  height: 64px;
  color: var(--c-nav-ink);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  padding-top: 9px;
  display: flex;
}
.tb__day-name {
  font-size: var(--fs-caption);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--c-nav-ink-2);
  font-weight: 700;
  line-height: 14px;
}
.tb__day-num {
  font-size: var(--fs-headline);
  font-variant-numeric: tabular-nums;
  font-weight: 800;
  font-stretch: 75%;
  line-height: 26px;
}
.tb__day-mark {
  width: 14px;
  height: 3px;
}
.tb__day-mark--on {
  background: var(--c-nav-ink-2);
}
.tb__day--on {
  background: var(--c-action);
  color: var(--c-on-action);
}
.tb__day--on .tb__day-name {
  color: var(--c-on-action);
}
.tb__day--on .tb__day-mark--on {
  background: var(--c-on-action);
}
.tb__body {
  padding: 22px var(--sp-gutter) 40px;
  flex-direction: column;
  gap: 12px;
  display: flex;
}
.tb__section {
  font-size: var(--fs-caption);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-text-2);
  margin: 0;
  font-weight: 800;
  line-height: 16px;
}
.ticket {
  border: 2px solid var(--c-text-1);
  border-radius: var(--r-card);
  background: var(--c-surface);
  overflow: clip;
}
.ticket--started {
  border-top: 8px solid var(--c-action);
}
.ticket__head {
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px 0;
  display: flex;
}
.ticket__plate {
  border: 2px solid var(--c-text-1);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  border-radius: 3px;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 8px;
  font-size: 12px;
  font-weight: 800;
  display: inline-flex;
}
.ticket__plate--live {
  border-color: var(--c-action);
  background: var(--c-action);
  color: var(--c-on-action);
}
.ticket__plate--done {
  border-color: var(--c-text-1);
  background: var(--c-text-1);
  color: var(--c-surface);
}
.ticket__code {
  font-size: var(--fs-headline);
  font-variant-numeric: tabular-nums;
  color: var(--c-text-3);
  font-weight: 800;
  font-stretch: 75%;
}
.ticket__name {
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 16px 14px;
  font-size: 26px;
  font-weight: 800;
  font-stretch: 85%;
  line-height: 28px;
  display: flex;
}
.ticket__map {
  border: none;
  border-top: 2px solid var(--c-text-1);
  border-bottom: 2px solid var(--c-text-1);
  cursor: pointer;
  width: 100%;
  height: 132px;
  padding: 0;
  display: block;
  position: relative;
}
.ticket__progress {
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px 0;
  display: flex;
}
.ticket__progress-text {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  align-items: baseline;
  gap: 6px;
  display: flex;
}
.ticket__progress-text b {
  color: var(--c-text-1);
  font-size: 30px;
  font-weight: 800;
  font-stretch: 75%;
  line-height: 30px;
}
.ticket__failed {
  color: var(--c-danger);
  margin-left: auto;
  font-weight: 800;
}
.ticket__grid {
  border-top: 1px solid var(--c-line);
  border-bottom: 1px solid var(--c-line);
  grid-template-columns: repeat(3, 1fr);
  margin: 14px 16px 0;
  display: grid;
}
.ticket__grid div {
  border-left: 1px solid var(--c-line);
  padding: 10px 0 10px 10px;
}
.ticket__grid div:first-child {
  border-left: none;
  padding-left: 0;
}
.ticket__grid dt {
  font-size: var(--fs-caption);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--c-text-3);
  font-weight: 800;
  line-height: 16px;
}
.ticket__grid dd {
  white-space: nowrap;
  font-size: var(--fs-title);
  font-variant-numeric: tabular-nums;
  margin: 2px 0 0;
  font-weight: 800;
  line-height: 24px;
}
.ticket__crew {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  align-items: center;
  gap: 10px;
  padding: 12px 16px 0;
  font-weight: 600;
  display: flex;
}
.ticket__cta {
  z-index: 2;
  border-top: 2px solid var(--c-text-1);
  background: var(--c-surface);
  margin-top: 14px;
  padding: 12px 16px 26px;
  position: sticky;
  bottom: 0;
}
.later {
  border: 2px solid var(--c-text-1);
  border-radius: var(--r-card);
  background: var(--c-surface);
  grid-template-columns: 64px 1fr auto;
  align-items: center;
  gap: 14px;
  min-height: 76px;
  padding: 12px 16px;
  display: grid;
}
.later__time {
  font-variant-numeric: tabular-nums;
  flex-direction: column;
  font-size: 28px;
  font-weight: 800;
  font-stretch: 75%;
  line-height: 28px;
  display: flex;
}
.later__time small {
  font-size: var(--fs-caption);
  letter-spacing: 0.08em;
  color: var(--c-text-3);
  line-height: 16px;
}
.later__main {
  min-width: 0;
  font-size: var(--fs-small);
  color: var(--c-text-2);
  flex-direction: column;
  display: flex;
}
.later__main b {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--c-text-1);
}
.later__code {
  font-size: var(--fs-title);
  color: var(--c-text-3);
  font-weight: 800;
  font-stretch: 75%;
}
.tb__empty-title {
  margin: -6px 0 4px;
  font-size: 32px;
  font-weight: 800;
  font-stretch: 80%;
  line-height: 34px;
}
.tb__steps {
  border-top: 2px solid var(--c-text-1);
  margin: 0 0 8px;
  padding: 0;
  list-style: none;
}
.tb__step {
  border-bottom: 1px solid var(--c-line);
  grid-template-columns: 52px 1fr;
  align-items: center;
  min-height: 72px;
  display: grid;
}
.tb__step-num {
  color: var(--c-action);
  -webkit-text-stroke: 0.5px var(--c-text-1);
  font-size: 34px;
  font-weight: 800;
  font-stretch: 75%;
}
.tb__step-main {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  flex-direction: column;
  display: flex;
}
.tb__step-main b {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--c-text-1);
}
</style>
