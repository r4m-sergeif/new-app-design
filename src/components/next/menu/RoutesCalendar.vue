<script lang="ts">
const today = 16
</script>

<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import StatusPill from '@/components/ui/StatusPill.vue'
import MapView from '@/components/shared/MapView.vue'
import type { DestinationStatus } from '@/modules/stores/driver-session'

const props = withDefaults(
  defineProps<{
    state?: string
    tabbed?: boolean
  }>(),
  {
    state: `month`,
    tabbed: false,
  },
)
const weekdayLabels = [`S`, `M`, `T`, `W`, `T`, `F`, `S`]
const monthDays: number[] = Array.from(
  {
    length: 30,
  },
  (_item, index) => index + 1,
)
const routeDays = [12]
const selectedDay = ref<number>(props.state === `day` ? 12 : today)
const routeStatuses: DestinationStatus[] = Array.from(
  {
    length: 15,
  },
  (_item, index) => (index < 3 ? `completed` : `pending`),
)
</script>

<template>
  <NextScope>
    <div class="rc">
      <StatusBar />
      <header class="rc__head">
        <IconButton :key="0" icon="menu" label="Menu" />
        <h1 class="rc__title">My Routes</h1>
        <IconButton :icon="tabbed ? `plus` : `search`" :label="tabbed ? `Plan new route` : `Search routes`" />
      </header>
      <section class="rc__cal">
        <div class="rc__month">
          <b>November 2026</b>
          <span>
            <IconButton icon="chevron-left" label="Previous month" />
            <IconButton icon="chevron-right" label="Next month" />
          </span>
        </div>
        <div class="rc__grid">
          <span v-for="(weekday, weekdayIndex) in weekdayLabels" :key="`w${weekdayIndex}`" class="rc__week">{{ weekday }}</span>
          <button
            v-for="day in monthDays"
            :key="day"
            class="rc__day"
            :class="{ 'rc__day--on': day === selectedDay, 'rc__day--today': day === today, 'rc__day--past': day < today }"
            type="button"
            @click="selectedDay = day"
          >{{ day }} <i v-if="routeDays.includes(day)" class="rc__dot"></i></button>
        </div>
      </section>
      <div class="rc__body">
        <template v-if="selectedDay === 12">
          <p class="rc__label">Thursday, Nov 12 · 1 route</p>
          <article class="rc__card">
            <div class="rc__card-top">
              <span class="rc__thumb">
                <MapView :statuses="routeStatuses" started :pad="8" dots />
              </span>
              <span class="rc__card-name">
                <b>Route 0001</b>
                <span>9:00 – 9:52 AM</span>
              </span>
              <StatusPill tone="outline">Ended early</StatusPill>
            </div>
            <div class="rc__facts">
              <span><b>3</b> completed</span>
              <span><b>12</b> pending</span>
              <span><b>15</b> destinations</span>
            </div>
            <div class="rc__bar">
              <i :style="{ width: `20%` }"></i>
            </div>
            <p class="rc__expiry">
              <Icon name="clock" :size="16" />
              <span><b>Expires in 4 days</b> · Upgrade to keep it</span>
            </p>
          </article>
        </template>
        <div v-else class="rc__empty">
          <span class="rc__empty-icon">
            <Icon name="calendar" :size="26" />
          </span>
          <b>No routes on Monday</b>
          <span>Routes you plan or get from dispatch show up on their day. Free routes are removed after 7 days.</span>
        </div>
      </div>
      <footer v-if="!tabbed" class="rc__foot" :class="{ 'rc__foot--pair': selectedDay === 12 }">
        <template v-if="selectedDay === 12">
          <AppButton variant="secondary" block icon="plus">New Route</AppButton>
          <AppButton block icon="route">Open Route</AppButton>
        </template>
        <AppButton v-else block icon="plus">Plan New Route</AppButton>
      </footer>
    </div>
  </NextScope>
</template>

<style scoped>
.rc {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.rc__head {
  align-items: center;
  gap: 10px;
  padding: 54px 12px 0;
  display: flex;
}
.rc__title {
  flex: 1;
  margin: 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.rc__cal {
  margin: 14px var(--sp-gutter) 0;
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  padding: 12px 10px 10px;
}
.rc__month {
  font-size: var(--fs-body);
  justify-content: space-between;
  align-items: center;
  padding: 0 6px 6px;
  display: flex;
}
.rc__month span {
  gap: 4px;
  display: flex;
}
.rc__grid {
  grid-template-columns: repeat(7, 1fr);
  row-gap: 2px;
  display: grid;
}
.rc__week {
  height: 24px;
  text-align: center;
  color: var(--c-text-3);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.rc__day {
  width: 44px;
  height: 44px;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 50%;
  justify-self: center;
  position: relative;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.rc__day--past {
  color: var(--c-text-2);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.rc__day--today {
  color: var(--c-primary);
  box-shadow: inset 0 0 0 1.5px var(--c-primary);
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.rc__day--on {
  background: var(--c-primary);
  color: #fff;
  box-shadow: none;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.rc__dot {
  background: var(--c-pin);
  border-radius: 50%;
  width: 5px;
  height: 5px;
  position: absolute;
  bottom: 4px;
  left: 50%;
  transform: translate(-50%);
}
.rc__day--on .rc__dot {
  background: currentColor;
}
.rc__body {
  min-height: 0;
  padding: 18px var(--sp-gutter) 110px;
  flex-direction: column;
  flex: 1;
  gap: 12px;
  display: flex;
  overflow-y: auto;
}
.rc__label {
  color: var(--c-text-2);
  margin: 0 4px;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.rc__card {
  padding: var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
}
.rc__card-top {
  align-items: center;
  gap: 12px;
  display: flex;
}
.rc__thumb {
  border-radius: var(--r-md);
  flex: none;
  width: 64px;
  height: 64px;
  position: relative;
  overflow: hidden;
}
.rc__expiry {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--c-text-2);
  align-items: flex-start;
  gap: 8px;
  margin: 12px 0 0;
  display: flex;
}
.rc__expiry b {
  color: var(--c-text-1);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.rc__expiry .icon,
.rc__expiry svg {
  color: var(--c-warning);
  flex: none;
  margin-top: 1px;
}
.rc__card-name {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.rc__card-name b {
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.rc__card-name span {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.rc__facts {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  gap: 18px;
  margin-top: 14px;
  display: flex;
}
.rc__facts b {
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.rc__bar {
  background: var(--c-surface-2);
  border-radius: 3px;
  height: 6px;
  margin-top: 10px;
}
.rc__bar i {
  background: var(--c-success);
  border-radius: 3px;
  height: 100%;
  display: block;
}
.rc__empty {
  text-align: center;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 28px 24px;
  display: flex;
}
.rc__empty-icon {
  background: var(--c-surface-2);
  width: 56px;
  height: 56px;
  color: var(--c-text-2);
  border-radius: var(--r-lg);
  justify-content: center;
  align-items: center;
  margin-bottom: 6px;
  display: inline-flex;
}
.rc__empty b {
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.rc__empty span {
  color: var(--c-text-2);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.rc__foot {
  padding: 24px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 36%);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.rc__foot--pair {
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  display: grid;
}
.rc__body > :deep(*) {
  flex-shrink: 0;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.rc__facts > span {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.rc__expiry > span {
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.rc__month > b {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
</style>
