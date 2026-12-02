<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver, demoRoute } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import GoButton from '@/components/ui/GoButton.vue'
import TodayBoard from '@/components/next/route/TodayBoard.vue'
import TodayLedger from '@/components/next/route/TodayLedger.vue'
import TodayPath from '@/components/next/route/TodayPath.vue'
import type { WeekDay } from '@/types/next-route'

interface PlanStep {
  icon: string
  title: string
  short: string
  text: string
}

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
    icon: `pin`,
    title: `Add destinations`,
    short: `Add destinations`,
    text: `Type, speak or import addresses`,
  },
  {
    icon: `clock`,
    title: `Set the start time`,
    short: `Set start`,
    text: `Pick when and where you begin`,
  },
  {
    icon: `route`,
    title: `Plan the route`,
    short: `Plan route`,
    text: `Get the fastest order in seconds`,
  },
]
const selectedDay = ref(12)
const dayPills = ref<HTMLElement>()
onMounted(() => {
  const activePill = dayPills.value?.querySelector<HTMLElement>(`.hx-pill--on`)
  if (dayPills.value && activePill) dayPills.value.scrollLeft = activePill.offsetLeft - 120
})
</script>

<template>
  <NextScope>
    <div v-if="designVariants.home === `deck`" class="deck">
      <StatusBar />
      <MapView :statuses="[]" bare :inset-top="140" :inset-bottom="310" />
      <div class="hx-top">
        <button class="hx-mod hx-btn" type="button" aria-label="Open menu">{{ currentDriver.initials }}</button>
        <div class="hx-mod hx-tile">
          <b>{{ selectedDay }}</b>
          <small>{{ weekDays.find(([, day]) => day === selectedDay)?.[0] }}</small>
        </div>
        <div class="hx-mod hx-card">
          <span class="hx-card__title">My Routes</span>
          <span class="hx-card__sub">No routes this day</span>
        </div>
      </div>
      <div class="hx-side">
        <IconButton icon="search" label="Search routes" float />
        <IconButton icon="calendar" label="Pick a date" float />
      </div>
      <div class="hx-bottom">
        <div class="hx-pills">
          <button class="hx-pill" type="button"><Icon name="calendar" :size="16" />November 2026<Icon name="chevron-down" :size="16" :stroke="2.4" /></button>
        </div>
        <div ref="dayPills" class="hx-pills">
          <button
            v-for="[dayName, day] in weekDays"
            :key="day"
            class="hx-pill"
            :class="{ 'hx-pill--on': day === selectedDay }"
            type="button"
            @click="selectedDay = day"
          >{{ day === 12 ? `Today` : `${dayName} ${day}` }}</button>
        </div>
        <div class="hx-rail">
          <article class="hx-panel hx-panel--full">
            <div class="hx-row">
              <div class="hx-main">
                <span class="hx-cap">{{ selectedDay === 12 ? demoRoute.date : `${weekDays.find(([, day]) => day === selectedDay)?.[0]}, November ${selectedDay}` }}</span>
                <span class="hx-title">No Routes Yet</span>
                <span class="hx-meta">{{ selectedDay < 12 ? `Expired routes are removed` : `Nothing scheduled for this day` }}</span>
              </div>
              <GoButton label="Plan Route" icon="plus" />
            </div>
            <ul class="dk-steps">
              <li v-for="step in planSteps" :key="step.title" class="dk-steps__item"><Icon :name="step.icon" :size="16" />{{ step.short }}</li>
            </ul>
          </article>
        </div>
      </div>
    </div>
    <TodayBoard v-else-if="designVariants.home === `board`" empty />
    <TodayLedger v-else-if="designVariants.home === `ledger`" empty />
    <TodayPath v-else-if="designVariants.home === `path`" empty />
    <div v-else class="routes">
      <StatusBar />
      <header class="routes__head">
        <div>
          <p class="routes__date">{{ demoRoute.date }}</p>
          <h1 class="routes__title">My Routes</h1>
        </div>
        <div class="routes__tools">
          <IconButton icon="search" label="Search routes" />
          <span class="routes__avatar" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
        </div>
      </header>
      <button class="month" type="button"> November 2026 <Icon name="chevron-down" :size="16" :stroke="2.4" /></button>
      <div class="days">
        <button
          v-for="[dayName, day] in weekDays"
          :key="day"
          class="days__day"
          :class="{ 'days__day--on': day === selectedDay }"
          type="button"
          @click="selectedDay = day"
        >
          <span class="days__name">{{ dayName }}</span>
          <span class="days__num">{{ day }}</span>
        </button>
      </div>
      <section class="empty">
        <svg class="empty__art" viewBox="0 0 200 150" width="176" height="132" aria-hidden="true">
          <circle cx="100" cy="78" r="66" fill="var(--c-primary-soft)"></circle>
          <g transform="rotate(-6 100 80)">
            <rect x="46" y="38" width="108" height="82" rx="14" fill="var(--c-surface)"></rect>
            <path d="M46 70h108M84 38v82M124 38v82" stroke="var(--c-line)" stroke-width="5"></path>
            <path
              d="M64 104c10-22 26-4 38-20s16-26 34-22"
              fill="none"
              stroke="var(--c-primary)"
              stroke-width="3.5"
              stroke-linecap="round"
              stroke-dasharray="1 8"
            ></path>
            <circle cx="64" cy="104" r="6" fill="var(--c-primary)" stroke="var(--c-surface)" stroke-width="3"></circle>
          </g>
          <path d="M140 30c-9 0-16 7-16 16 0 12 16 26 16 26s16-14 16-26c0-9-7-16-16-16z" fill="var(--c-pin)"></path>
          <circle cx="140" cy="46" r="6" fill="var(--c-surface)"></circle>
          <circle cx="62" cy="34" r="13" fill="var(--c-action)"></circle>
          <path d="M62 28v12M56 34h12" stroke="#fff" stroke-width="3" stroke-linecap="round"></path>
        </svg>
        <h2 class="empty__title">No Routes Yet</h2>
        <p class="empty__text">Nothing is scheduled for this day. Expired routes are removed automatically.</p>
      </section>
      <ol class="steps">
        <li v-for="step in planSteps" :key="step.title" class="steps__item">
          <span class="steps__icon">
            <Icon :name="step.icon" :size="18" />
          </span>
          <span class="steps__text">
            <span class="steps__title">{{ step.title }}</span>
            <span class="steps__sub">{{ step.text }}</span>
          </span>
        </li>
      </ol>
      <footer class="routes__footer">
        <AppButton icon="route" block>Plan New Route</AppButton>
      </footer>
    </div>
  </NextScope>
</template>

<style scoped>
.deck {
  position: absolute;
  inset: 0;
}
.dk-steps {
  border-top: 1px solid var(--hx-line);
  gap: 8px;
  margin: 0;
  padding: 12px 0 0;
  list-style: none;
  display: flex;
}
.dk-steps__item {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  color: var(--hx-ink-2);
  flex: 1;
  align-items: center;
  gap: 8px;
  display: flex;
}
.routes {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.routes__head {
  padding: 66px var(--sp-gutter) 6px;
  justify-content: space-between;
  align-items: flex-end;
  display: flex;
}
.routes__date {
  color: var(--c-text-2);
  margin: 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.routes__title {
  margin: 0;
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
.routes__tools {
  align-items: center;
  gap: 10px;
  margin-bottom: 2px;
  display: flex;
}
.routes__avatar {
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 40px;
  height: 40px;
  display: flex;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.month {
  height: 44px;
  margin: 0 0 0 calc(var(--sp-gutter) - 8px);
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: var(--r-md);
  align-self: flex-start;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  display: inline-flex;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.days {
  padding: 0 var(--sp-gutter) 8px;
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
  padding: 9px 0;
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
.empty {
  text-align: center;
  flex-direction: column;
  align-items: center;
  padding: 20px 36px 0;
  display: flex;
}
.empty__art {
  display: block;
}
.empty__title {
  margin: 14px 0 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.empty__text {
  color: var(--c-text-2);
  margin: 6px 0 0;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.steps {
  margin: 26px var(--sp-gutter) 0;
  padding: var(--sp-card);
  border: var(--card-border);
  box-shadow: var(--shadow-card);
  border-radius: var(--r-card);
  background: var(--c-surface);
  flex-direction: column;
  gap: 16px;
  list-style: none;
  display: flex;
}
.steps__item {
  align-items: center;
  gap: 14px;
  display: flex;
}
.steps__icon {
  background: var(--c-primary-soft);
  width: 38px;
  height: 38px;
  color: var(--c-primary);
  border-radius: 12px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.steps__text {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.steps__title {
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.steps__sub {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.routes__footer {
  padding: 30px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 36%);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>
