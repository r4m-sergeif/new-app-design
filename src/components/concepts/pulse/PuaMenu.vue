<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { currentDriver, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import PuaFrame from '@/components/concepts/pulse/PuaFrame.vue'

interface MenuLink {
  icon: string
  label: string
}

const props = defineProps<{
  screen?: string
}>()
const stopStatuses = demoDestinations.map((destination, index) => (index < 3 ? `completed` : `pending`))
const monthDays = Array.from(
  {
    length: 30,
  },
  (value, index) => index + 1,
)
const appLinks: MenuLink[] = [
  {
    icon: `pin`,
    label: `Locations`,
  },
  {
    icon: `sliders`,
    label: `Settings`,
  },
  {
    icon: `shield`,
    label: `Help`,
  },
  {
    icon: `message`,
    label: `Share feedback`,
  },
]
const selectedDay = computed(() => (props.screen === `day` ? 12 : 16))
</script>

<template>
  <PuaFrame :time="screen === `menu` ? `9:50` : `9:51`">
    <template v-if="screen === `menu`">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Close">
          <Icon name="close" :size="20" />
        </button>
        <span class="pua-push__t">
          <b>Menu</b>
        </span>
      </header>
      <section class="pua-card pum-acct">
        <div class="pum-acct__top">
          <span class="pua-me" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
          <span class="pua-row__b">
            <b>{{ currentDriver.name }}</b>
            <small>Mobile Free plan</small>
          </span>
          <button class="pum-up" type="button">Upgrade</button>
        </div>
        <div class="pua-row pum-acct__row">
          <Icon name="user" :size="20" />
          <span class="pua-row__b">
            <b>Switch account</b>
          </span>
          <Icon class="pua-chev" name="chevron-right" :size="18" />
        </div>
      </section>
      <p class="pua-cap">Routes</p>
      <section class="pua-card">
        <div class="pua-row">
          <Icon name="route" :size="20" />
          <span class="pua-row__b">
            <b>Current route</b>
            <small>Route 0001 · 3 of 15 done</small>
          </span>
          <span class="pua-row__v pua-row__v--ok">−5 min</span>
        </div>
        <div class="pua-row">
          <Icon name="calendar" :size="20" />
          <span class="pua-row__b">
            <b>All routes</b>
          </span>
          <Icon class="pua-chev" name="chevron-right" :size="18" />
        </div>
        <div class="pua-row">
          <Icon name="plus" :size="20" />
          <span class="pua-row__b">
            <b>Add new route</b>
          </span>
          <Icon class="pua-chev" name="chevron-right" :size="18" />
        </div>
      </section>
      <p class="pua-cap">App</p>
      <section class="pua-card">
        <div v-for="link in appLinks" :key="link.label" class="pua-row">
          <Icon :name="link.icon" :size="20" />
          <span class="pua-row__b">
            <b>{{ link.label }}</b>
          </span>
          <Icon class="pua-chev" name="chevron-right" :size="18" />
        </div>
      </section>
    </template>
    <template v-else>
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>My routes</b>
        </span>
        <button class="pum-month" type="button">November 2026 <Icon name="chevron-down" :size="16" /></button>
      </header>
      <section class="pum-cal">
        <span
          v-for="(weekday, index) in [`S`, `M`, `T`, `W`, `T`, `F`, `S`]"
          :key="`h${index}`"
          class="pum-cal__h"
          :class="{ 'pum-cal__h--now': index === 4 }"
        >{{ weekday }}</span>
        <button
          v-for="day in monthDays"
          :key="day"
          type="button"
          class="pum-cal__d"
          :class="{ on: day === selectedDay, today: day === 12 }"
        >{{ day }}<i v-if="day === 12"></i></button>
      </section>
      <section v-if="screen === `month`" class="pua-card pum-empty">
        <span class="pum-empty__k">Mon, Nov 16</span>
        <b>No routes yet</b>
        <p>Routes were not scheduled or have expired and were removed.</p>
      </section>
      <section v-else class="pua-card pum-route">
        <div class="pum-route__map">
          <MapView class="pua-map" :statuses="stopStatuses" :current="3" started dots :pad="12" />
          <span class="pum-route__tag">Current</span>
        </div>
        <div class="pum-route__b">
          <span class="pua-k">Planned start</span>
          <span class="pum-route__v">Thu, Nov 12 · 9:00</span>
          <span class="pua-m">Route 0001 · 15 destinations · 17 mi · back by 12:40</span>
          <div class="pum-route__bar">
            <div class="pua-bar">
              <i :style="{ width: `20%` }"></i>
            </div>
            <span>3 of 15 · 20%</span>
          </div>
        </div>
        <div class="pua-row pum-route__exp">
          <Icon name="clock" :size="20" />
          <span class="pua-row__b">
            <b>Expiring in 4 days</b>
            <small>Subscribe to remove limitations</small>
          </span>
          <Icon class="pua-chev" name="chevron-right" :size="18" />
        </div>
      </section>
      <div class="pua-cta">
        <div class="pua-pair">
          <button class="pua-go" type="button"><Icon name="plus" :size="22" /> Plan new route</button>
          <button class="pua-sec pua-sec--sq pum-search" type="button" aria-label="Search routes">
            <Icon name="search" :size="22" />
          </button>
        </div>
      </div>
    </template>
  </PuaFrame>
</template>

<style scoped>
.pum-acct {
  margin-top: 20px;
}
.pum-acct__top {
  border-bottom: 1px solid var(--p-line);
  align-items: center;
  gap: 12px;
  padding: 16px;
  display: flex;
}
.pum-up {
  background: var(--p-go);
  height: 44px;
  color: var(--p-go-ink);
  cursor: pointer;
  border: none;
  border-radius: 12px;
  flex: none;
  padding: 0 16px;
  font-size: 13px;
  font-weight: 800;
}
.pum-month {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  height: 44px;
  color: var(--p-ink);
  cursor: pointer;
  border-radius: 12px;
  flex: none;
  align-items: center;
  gap: 4px;
  padding: 0 12px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
}
.pum-cal {
  margin: 16px var(--p-g) 0;
  grid-template-columns: repeat(7, 1fr);
  row-gap: 4px;
  display: grid;
}
.pum-cal__h {
  text-align: center;
  height: 24px;
  color: var(--p-ink-3);
  font-size: 12px;
  font-weight: 700;
  line-height: 24px;
}
.pum-cal__h--now {
  color: var(--p-blue);
}
.pum-cal__d {
  width: 44px;
  height: 44px;
  color: var(--p-ink);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 50%;
  justify-self: center;
  font-size: 15px;
  font-weight: 600;
  position: relative;
}
.pum-cal__d:first-of-type {
  grid-column-start: 1;
}
.pum-cal__d.today {
  box-shadow: inset 0 0 0 2px var(--p-blue);
}
.pum-cal__d.on {
  background: var(--p-blue);
  color: #0f1830;
  font-weight: 800;
}
.pum-cal__d i {
  background: var(--p-pin);
  border-radius: 50%;
  width: 5px;
  height: 5px;
  margin-left: -2.5px;
  position: absolute;
  bottom: 5px;
  left: 50%;
}
.pum-empty {
  flex-direction: column;
  gap: 4px;
  margin-top: 16px;
  padding: 20px;
  display: flex;
}
.pum-empty__k {
  color: var(--p-ink-3);
  font-size: 13px;
  font-weight: 700;
}
.pum-empty b {
  font-size: 22px;
  line-height: 28px;
}
.pum-empty p {
  color: var(--p-ink-2);
  margin: 0;
  font-size: 13px;
  line-height: 20px;
}
.pum-route {
  margin-top: 12px;
}
.pum-route__map {
  border-bottom: 1px solid var(--p-line);
  height: 116px;
  position: relative;
  overflow: hidden;
}
.pum-route__map .pua-map {
  position: absolute;
  inset: 0;
}
.pum-route__tag {
  background: var(--p-go);
  color: var(--p-go-ink);
  border-radius: 8px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 800;
  position: absolute;
  top: 12px;
  left: 12px;
}
.pum-route__b {
  flex-direction: column;
  padding: 16px;
  display: flex;
}
.pum-route__v {
  letter-spacing: -0.02em;
  margin-top: 4px;
  font-size: 28px;
  font-weight: 700;
  line-height: 34px;
}
.pum-route__bar {
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  display: flex;
}
.pum-route__bar .pua-bar {
  flex: 1;
}
.pum-route__bar span {
  color: var(--p-ink-2);
  font-size: 12px;
  font-weight: 700;
}
.pum-route__exp {
  border-top: 1px solid var(--p-line);
  background: color-mix(in srgb, var(--p-warn) 12%, transparent);
}
.pum-route__exp > svg {
  color: var(--p-warn);
}
.pum-search {
  width: 60px;
  padding: 0;
}
</style>
