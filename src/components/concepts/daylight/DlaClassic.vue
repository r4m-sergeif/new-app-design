<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import DlaShell from '@/components/concepts/daylight/DlaShell.vue'
import type { DlaShellMap, IconLabel } from '@/types/daylight'

const props = defineProps<{
  screen?: 'list' | 'menu' | 'end' | 'ended'
}>()
const currentStop = demoDestinations[currentStopIndex]
const laterStops = demoDestinations.slice(4, 7)
const isEnded = computed(() => props.screen === `ended`)
const mapOptions = computed<DlaShellMap>(() => ({
  insetTop: 110,
  insetBottom: 560,
  pad: 24,
}))
/** `9:12 AM` → `9:12` */
const shortTime = (time: string) => time.replace(` AM`, ``).replace(` PM`, ``)
const stopMenuItems: IconLabel[] = [
  {
    icon: `navigate`,
    label: `Navigate`,
  },
  {
    icon: `info`,
    label: `Destination Info`,
  },
  {
    icon: `share`,
    label: `Share ETA`,
  },
  {
    icon: `note`,
    label: `Notes`,
  },
  {
    icon: `scan`,
    label: `Scan Barcode`,
  },
]
</script>

<template>
  <DlaShell
    :time="isEnded ? `10:15` : `9:50`"
    :map="mapOptions"
    :wash="screen === `menu` || screen === `end` ? `strong` : `soft`"
  >
    <header class="dla-top">
      <button class="dla-round dla-gl" type="button" aria-label="Menu">
        <Icon name="menu" :size="20" />
      </button>
      <span class="sum dla-gl">
        <span><Icon name="pin" :size="16" /> 15</span>
        <span><Icon name="route" :size="16" /> 17 mi</span>
        <span><Icon name="clock" :size="16" /> 3h 40m</span>
      </span>
      <button class="dla-round dla-gl" type="button" aria-label="Route actions">
        <Icon name="more" :size="20" />
      </button>
    </header>
    <section class="dla-card list dla-gl">
      <div class="tl tl--start">
        <span class="tl__rail">
          <Icon name="home" :size="16" />
        </span>
        <span class="dla-item__text">
          <b>{{ demoDepot.street }}</b>
          <small>Start · 9:00 AM · 3 delivered</small>
        </span>
      </div>
      <div class="tl tl--cur" :class="{ 'tl--muted': isEnded }">
        <span class="tl__rail">
          <i class="dot dot--now"></i>
        </span>
        <span class="tl__body">
          <span class="tl__top">
            <span class="dla-item__text">
              <b>{{ currentStop.street }}</b>
              <small>{{ currentStop.customer }} · {{ currentStop.window }}</small>
            </span>
            <button class="ib" type="button" aria-label="Destination info">
              <Icon name="info" :size="18" />
            </button>
            <button class="ib" type="button" aria-label="Destination menu">
              <Icon name="more" :size="18" />
            </button>
          </span>
          <span class="meta">
            <span class="dla-chip">Delivery</span>
            <span><Icon name="pin" :size="14" /> 0.9 mi</span>
            <span><Icon name="clock" :size="14" /> {{ isEnded ? `Pending` : `9:55 AM` }}</span>
            <span v-if="!isEnded" class="ok">on time</span>
          </span>
          <span v-if="!isEnded" class="acts">
            <AppButton class="dla-grow" size="small" icon="navigate">Navigate</AppButton>
            <button class="arr" type="button"><Icon name="check" :size="16" :stroke="2.6" /> Arrived</button>
          </span>
        </span>
      </div>
      <div v-for="stop in laterStops" :key="stop.id" class="tl" :class="{ 'tl--muted': isEnded }">
        <span class="tl__rail">
          <i class="dot"></i>
        </span>
        <span class="tl__body">
          <span class="tl__top">
            <span class="dla-item__text">
              <b>{{ stop.street }}</b>
              <small>Delivery · {{ stop.customer }}</small>
            </span>
            <span class="eta" :class="{ 'eta--off': isEnded }">{{ isEnded ? `Pending` : shortTime(stop.eta) }}<small v-if="!isEnded">on time</small></span>
          </span>
        </span>
      </div>
      <div class="foot">
        <template v-if="isEnded">
          <span class="foot__txt">
            <small>Route ended 10:14 AM</small>
            <b>3 completed · 12 pending</b>
          </span>
          <span class="dla-chip dla-chip--warn">Route Ended</span>
        </template>
        <template v-else>
          <span class="foot__txt">
            <small>Predicted route end</small>
            <b>12:40 PM · on time</b>
          </span>
          <button class="endb" type="button"><Icon name="flag" :size="18" /> End Route</button>
        </template>
      </div>
    </section>
    <section v-if="screen === `menu`" class="dla-card pop dla-gl">
      <p class="dla-cap pop__cap">{{ currentStop.street }}</p>
      <button v-for="(item, index) in stopMenuItems" :key="item.label" class="dla-item" type="button">
        <Icon :name="item.icon" :size="20" />
        <span class="dla-item__text">
          <b>{{ item.label }}</b>
        </span>
        <Icon v-if="index > 0" name="chevron-right" :size="16" class="dla-item__chev" />
      </button>
    </section>
    <section v-if="screen === `end`" class="dla-card dla-card--bottom dla-gl confirm">
      <span class="confirm__icon">
        <Icon name="flag" :size="24" />
      </span>
      <h1 class="dla-h2">End Route now?</h1>
      <p class="dla-sub">12 destinations stay Pending. You can reopen the route later.</p>
      <div class="dla-row">
        <button class="dla-ghost dla-gl dla-grow" type="button">Keep Going</button>
        <AppButton class="dla-grow" variant="danger">End Route</AppButton>
      </div>
    </section>
  </DlaShell>
</template>

<style scoped>
.sum {
  height: 52px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  border-radius: 999px;
  flex: 1;
  justify-content: space-around;
  align-items: center;
  padding: 0 10px;
  display: flex;
}
.sum span {
  white-space: nowrap;
  align-items: center;
  gap: 4px;
  display: inline-flex;
}
.sum :deep(svg) {
  color: var(--c-text-3);
}
.list {
  flex-direction: column;
  padding: 12px 12px 12px 8px;
  display: flex;
  top: 286px;
  bottom: 16px;
}
.tl {
  gap: 8px;
  min-height: 56px;
  padding: 6px 0;
  display: flex;
}
.tl + .tl {
  border-top: 1px solid #14213d12;
}
.tl__rail {
  width: 32px;
  color: var(--c-text-2);
  flex: none;
  justify-content: center;
  padding-top: 6px;
  display: flex;
}
.tl--start {
  align-items: center;
}
.tl--start .tl__rail {
  padding-top: 0;
}
.tl--start .dla-item__text b {
  font-size: var(--fs-small);
}
.dot {
  background: var(--c-pin);
  border: 3px solid #fff;
  border-radius: 50%;
  width: 12px;
  height: 12px;
  box-shadow: 0 1px 4px #0003;
}
.dot--now {
  width: 16px;
  height: 16px;
  box-shadow: 0 0 0 5px color-mix(in srgb, var(--c-pin) 22%, transparent);
}
.tl__body {
  flex-direction: column;
  flex: 1;
  gap: 8px;
  min-width: 0;
  display: flex;
}
.tl__top {
  align-items: center;
  gap: 4px;
  display: flex;
}
.tl .dla-item__text b {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
  overflow: hidden;
}
.tl .dla-item__text small {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.tl--cur {
  box-shadow: inset 0 0 0 2px var(--c-pin);
  background: #ffffffb3;
  border-radius: 18px;
  margin: 2px 0;
  padding: 10px 4px 12px 0;
}
.dla--night .tl--cur {
  background: #ffffff14;
}
.tl--cur + .tl {
  border-top: none;
}
.tl--muted.tl--cur {
  box-shadow: none;
}
.tl--muted .dot {
  background: var(--c-text-3);
}
.ib {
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
  display: inline-flex;
}
.meta {
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  display: flex;
}
.meta span:not(.dla-chip) {
  align-items: center;
  gap: 4px;
  display: inline-flex;
}
.meta .dla-chip {
  height: 26px;
  padding: 0 10px;
}
.ok {
  color: var(--c-success);
}
.acts {
  gap: 8px;
  padding-right: 8px;
  display: flex;
}
.acts :deep(.btn) {
  height: 44px;
}
.arr {
  border: 2px solid var(--c-success);
  border-radius: var(--r-control);
  background: var(--c-success-soft);
  height: 44px;
  font-family: inherit;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-success);
  cursor: pointer;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 6px;
  display: inline-flex;
}
.eta {
  font-size: var(--fs-small);
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
  flex-direction: column;
  flex: none;
  align-items: flex-end;
  padding-right: 8px;
  display: flex;
}
.eta--off {
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-3);
}
.eta small {
  font-size: 12px;
  font-weight: var(--fw-strong);
  color: var(--c-success);
}
.foot {
  border-top: 1px solid #14213d12;
  align-items: center;
  gap: 12px;
  margin-top: auto;
  padding: 12px 4px 0 8px;
  display: flex;
}
.foot__txt {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.foot__txt small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.foot__txt b {
  font-size: var(--fs-small);
}
.endb {
  height: var(--h-button);
  border: 1px solid color-mix(in srgb, var(--c-danger) 40%, transparent);
  border-radius: var(--r-control);
  background: var(--c-danger-soft);
  font-family: inherit;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-danger);
  cursor: pointer;
  flex: none;
  align-items: center;
  gap: 6px;
  padding: 0 16px;
  display: inline-flex;
}
.pop {
  z-index: 6;
  border-radius: 22px;
  padding: 8px;
  top: 412px;
  left: 96px;
  right: 12px;
}
.pop__cap {
  padding: 6px 10px 4px;
}
.pop .dla-item {
  border-radius: 12px;
  min-height: 48px;
  padding: 4px 10px;
}
.pop .dla-item + .dla-item {
  border-top: none;
}
.pop .dla-item:first-of-type {
  background: color-mix(in srgb, var(--c-action) 20%, transparent);
}
.confirm {
  z-index: 6;
}
.confirm__icon {
  color: var(--c-danger);
  margin-bottom: 8px;
  display: inline-flex;
}
</style>
