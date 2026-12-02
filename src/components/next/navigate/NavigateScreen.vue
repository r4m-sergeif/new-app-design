<script lang="ts">
const driveDurationMs = 6e3
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { useDriverSession } from '@/modules/stores/driver-session'
import GoButton from '@/components/ui/GoButton.vue'
import NavBanner from '@/components/next/navigate/NavBanner.vue'
import NavigateLedger from '@/components/next/navigate/NavigateLedger.vue'
import { protoSettings } from '@/modules/proto/board-screens'

interface VehiclePosition {
  x: number
  y: number
  /** Heading in degrees, 0 = up. */
  angle: number
}

const { actions, counts, currentDestination, finish, flow } = useDriverSession()
const progress = ref(0)
let frameId = 0
let startTime = 0
function tick(timestamp: number) {
  startTime ||= timestamp
  progress.value = Math.min(1, (timestamp - startTime) / driveDurationMs)
  if (progress.value < 1) frameId = requestAnimationFrame(tick)
}
onMounted(() => (frameId = requestAnimationFrame(tick)))
onBeforeUnmount(() => cancelAnimationFrame(frameId))
const fromPoint = computed(() => {
  const visitedIndexes: number[] = flow.statuses
    .map((status, index) => (status === `pending` ? -1 : index))
    .filter((index) => index >= 0)
  return visitedIndexes.length ? demoDestinations[Math.max(...visitedIndexes)] : demoDepot
})
const easeOut = (fraction: number): number => 1 - (1 - fraction) ** 2
const vehicle = computed<VehiclePosition>(() => {
  const target = currentDestination.value
  const eased = easeOut(progress.value)
  const angle = (Math.atan2(target.y - fromPoint.value.y, target.x - fromPoint.value.x) * 180) / Math.PI + 90
  return {
    x: fromPoint.value.x + (target.x - fromPoint.value.x) * eased,
    y: fromPoint.value.y + (target.y - fromPoint.value.y) * eased,
    angle,
  }
})
const arrived = computed<boolean>(() => progress.value >= 0.98)
const milesLeft = computed<string>(() => (1.4 * (1 - easeOut(progress.value))).toFixed(1))
const minutesLeft = computed<number>(() => Math.max(0, Math.round(7 * (1 - easeOut(progress.value)))))
const turnDistanceLabel = computed<string>(() => {
  const feet = Math.round(900 * (1 - ((easeOut(progress.value) * 3) % 1)))
  return arrived.value
    ? `Arrived`
    : feet > 500
      ? `${(feet / 5280).toFixed(1)} mi`
      : `${Math.max(50, Math.round(feet / 50) * 50)} ft`
})
const currentStopNumber = computed<number>(() => counts.value.completed + counts.value.failed + 1)
</script>

<template>
  <NavigateLedger v-if="designVariants.navDock === `ledger`" />
  <div v-else class="nav">
    <StatusBar />
    <MapView
      mode="nav"
      :statuses="flow.statuses"
      :current="flow.current"
      started
      :vehicle="vehicle"
      :inset-top="190"
      :inset-bottom="designVariants.navDock === `split` ? 300 : designVariants.navDock === `bar` ? 250 : 280"
      :pad="40"
    />
    <div class="nav__top">
      <NavBanner
        :distance="turnDistanceLabel"
        :street="arrived ? currentDestination.street : currentDestination.street2"
        :turn="arrived ? `flag` : `turn-right`"
        :then="(designVariants.navBanner === `tile` || designVariants.navBanner === `board`) && !arrived ? `arrive on the right` : undefined"
      />
      <span v-if="designVariants.navDock !== `bar` && designVariants.navDock !== `board`" class="nav__eta-chip"><Icon name="flag" :size="14" />{{ currentDestination.eta }}</span>
    </div>
    <template v-if="protoSettings.design === `next`">
      <div class="nx-group">
        <button
          class="nx-group__btn"
          :class="{ 'nx-group__btn--off': flow.muted }"
          type="button"
          :aria-label="flow.muted ? `Unmute voice guidance` : `Mute voice guidance`"
          @click="actions.toggleMute()"
        >
          <Icon :name="flow.muted ? `volume-off` : `volume`" :size="22" />
        </button>
        <button class="nx-group__btn" type="button" aria-label="Route overview" @click="actions.openPage(`overview`)">
          <Icon name="route" :size="22" />
        </button>
      </div>
      <div class="nx-speed">
        <span class="limit__sign nx-speed__limit" aria-label="Speed limit 25 mph">25</span>
        <span class="nx-speed__now">
          <b>{{ arrived ? 0 : 24 }}</b>
          <span>mph</span>
        </span>
      </div>
      <span class="nx-attrib">©2026 Google</span>
    </template>
    <div v-else class="nav__side">
      <IconButton
        :icon="flow.muted ? `volume-off` : `volume`"
        :label="flow.muted ? `Unmute voice guidance` : `Mute voice guidance`"
        float
        :class="{ nav__muted: flow.muted }"
        @click="actions.toggleMute()"
      />
      <IconButton icon="route" label="Route overview" float @click="actions.openPage(`overview`)" />
      <IconButton icon="layers" label="Map layers" float />
      <IconButton icon="locate" label="Recenter" float />
    </div>
    <div v-if="protoSettings.design === `next`"></div>
    <div v-else-if="designVariants.navDock === `bar`" class="limit">
      <span class="limit__sign">25</span>
      <b class="limit__now">{{ arrived ? 0 : 24 }}</b>
    </div>
    <template v-else>
      <span class="limit__sign nav__limit" aria-label="Speed limit 25 mph">25</span>
      <div class="nav__speed">
        <b>{{ arrived ? 0 : 24 }}</b>
        <span>mph</span>
      </div>
    </template>
    <section v-if="designVariants.navDock === `split`" class="dock dock--circuit">
      <div class="dock__card">
        <h2 class="dock__street">{{ currentDestination.street }}</h2>
        <div class="dock__chips">
          <span :class="{ dock__late: finish.late }"><i class="dock__dot"></i>Finish {{ finish.time }} · {{ finish.delta }}</span>
          <span><Icon name="clock" :size="16" />{{ currentDestination.window }}</span>
          <span><Icon name="box" :size="16" />{{ currentDestination.pieces }}</span>
        </div>
        <div class="dock__big">
          <button
            class="dock__big-btn"
            type="button"
            aria-label="Can't complete"
            @click="actions.arrive(); actions.openFail()"
          >
            <Icon name="box-x" :size="26" />
            <span>Can't Complete</span>
          </button>
          <button
            class="dock__big-btn dock__big-btn--ok"
            :class="{ 'dock__big-btn--ready': arrived }"
            type="button"
            @click="actions.arrive()"
          >
            <Icon name="box-check" :size="26" />
            <span>Arrived</span>
          </button>
        </div>
      </div>
      <div class="dock__bar">
        <IconButton icon="close" label="End navigation" dark @click="actions.back()" />
        <div class="dock__eta">
          <b>{{ arrived ? `Arrived` : `${minutesLeft} min` }}</b>
          <span>{{ currentDestination.eta }} · {{ milesLeft }} mi</span>
        </div>
        <IconButton icon="list" label="Destinations" dark @click="actions.back()" />
      </div>
    </section>
    <section v-else-if="designVariants.navDock === `board`" class="nd">
      <div class="nd__figs">
        <span class="nd__fig">
          <b>{{ currentDestination.eta.replace(/ (AM|PM)/, ``) }}</b>
          <small>Arrive</small>
        </span>
        <span class="nd__fig">
          <b>{{ arrived ? 0 : minutesLeft }}</b>
          <small>Min</small>
        </span>
        <span class="nd__fig">
          <b>{{ milesLeft }}</b>
          <small>Mi</small>
        </span>
        <button class="nd__end" type="button" aria-label="End navigation" @click="actions.back()">
          <Icon name="close" :size="22" :stroke="2.8" />
        </button>
      </div>
      <div class="nd__dest">
        <span class="nd__no">
          <Icon name="flag" :size="22" />
        </span>
        <div class="nd__where">
          <span class="nd__street">{{ currentDestination.street }}</span>
          <span class="nd__meta">{{ currentDestination.window }} · {{ currentDestination.pieces }} pcs · Finish {{ finish.time }} · {{ finish.delta }}</span>
        </div>
      </div>
      <div class="nd__actions">
        <AppButton variant="secondary" class="nd__fail" block @click="actions.arrive(); actions.openFail()">Can't Complete</AppButton>
        <AppButton icon="flag" :variant="arrived ? `success` : `primary`" block @click="actions.arrive()">Arrived</AppButton>
      </div>
    </section>
    <section v-else-if="designVariants.navDock === `bar`" class="hbar">
      <span class="hx-pill hbar__street">{{ arrived ? currentDestination.street2 : `Lexington Ave` }}</span>
      <article class="hx-panel hx-panel--full hbar__dest">
        <div class="hx-row">
          <div class="hx-main">
            <span class="hx-cap" :class="finish.late ? `nav__late` : `nav__onplan`">Finish {{ finish.time }} · {{ finish.delta }}</span>
            <span class="hx-title">{{ currentDestination.street }}</span>
            <span class="hx-meta">{{ currentDestination.window }} · {{ currentDestination.pieces }}{{ currentDestination.pieces === 1 ? ` piece` : ` pieces` }}</span>
          </div>
          <GoButton label="Arrived" icon="flag" @click="actions.arrive()" />
        </div>
        <div class="hx-acts">
          <button class="hx-act hbar__wide" type="button" @click="actions.arrive(); actions.openFail()"><Icon name="box-x" :size="16" />Can't Complete</button>
          <button class="hx-act hbar__call" type="button" @click="actions.call()"><Icon name="phone" :size="18" />Call</button>
        </div>
      </article>
      <div class="hbar__bar">
        <div class="hbar__figs">
          <span class="hbar__fig">
            <b>{{ currentDestination.eta.replace(/ (AM|PM)/, ``) }}</b>
            <small>arrival</small>
          </span>
          <span class="hbar__fig">
            <b>{{ arrived ? 0 : minutesLeft }}</b>
            <small>min</small>
          </span>
          <span class="hbar__fig">
            <b>{{ milesLeft }}</b>
            <small>mi</small>
          </span>
        </div>
        <button class="hbar__close" type="button" aria-label="End navigation" @click="actions.back()">
          <Icon name="close" :size="20" />
        </button>
      </div>
      <div class="hbar__line">
        <div class="hbar__track">
          <span class="hbar__done" :style="{ width: `${(currentStopNumber - 1) / counts.total * 100}%` }"></span>
          <span
            v-for="stopNumber in counts.total"
            :key="stopNumber"
            class="hbar__dot"
            :class="{ 'hbar__dot--done': stopNumber < currentStopNumber, 'hbar__dot--now': stopNumber === currentStopNumber }"
            :style="{ left: `${(stopNumber - 0.5) / counts.total * 100}%` }"
          ></span>
        </div>
      </div>
    </section>
    <section v-else class="dock">
      <div class="dock__row">
        <div class="dock__eta">
          <b>{{ arrived ? `Arrived` : `${minutesLeft} min` }}</b>
          <span>{{ milesLeft }} mi · ETA {{ currentDestination.eta }}</span>
          <span :class="finish.late ? `nav__late` : `nav__onplan`">Finish about {{ finish.time }} · {{ finish.delta }}</span>
        </div>
        <AppButton variant="secondary" size="small" icon="close" @click="actions.back()">End</AppButton>
      </div>
      <div class="dock__dest">
        <div class="dock__thumb" aria-label="Street view">
          <StreetView />
        </div>
        <div class="dock__text">
          <span class="dock__caption">Next destination · {{ currentDestination.window }}</span>
          <h2 class="dock__street">{{ currentDestination.street }}</h2>
          <p class="dock__city">{{ currentDestination.customer }} · {{ currentDestination.pieces }}{{ currentDestination.pieces === 1 ? ` piece` : ` pieces` }}</p>
        </div>
      </div>
      <div class="dock__actions">
        <AppButton variant="secondary" block @click="actions.arrive(); actions.openFail()">Can't Complete</AppButton>
        <AppButton icon="flag" :variant="arrived ? `success` : `primary`" block @click="actions.arrive()">Arrived</AppButton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.nav {
  position: absolute;
  inset: 0;
}
.nav__top {
  z-index: 10;
  top: 56px;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  display: flex;
  position: absolute;
}
.nav__top > :deep(:first-child) {
  align-self: stretch;
}
.nav__eta-chip {
  border-radius: var(--r-control);
  background: var(--c-surface);
  box-shadow: var(--shadow-float);
  font-size: var(--fs-small);
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  display: inline-flex;
}
.nx-group {
  z-index: 10;
  background: var(--c-surface);
  box-shadow: var(--shadow-float);
  border-radius: 16px;
  flex-direction: column;
  display: flex;
  position: absolute;
  top: 320px;
  right: 20px;
  overflow: hidden;
}
.nx-group__btn {
  width: 48px;
  height: 48px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  display: flex;
}
.nx-group__btn + .nx-group__btn {
  border-top: 1px solid var(--c-line);
}
.nx-group__btn--off {
  color: var(--c-danger);
}
.nx-speed {
  z-index: 10;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  display: flex;
  position: absolute;
  bottom: 312px;
  left: 20px;
}
.nx-speed__limit {
  position: static;
}
.nx-speed__now {
  background: var(--c-surface);
  width: 52px;
  height: 52px;
  box-shadow: var(--shadow-float);
  border-radius: 50%;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  line-height: 1;
  display: flex;
}
.nx-speed__now b {
  font-variant-numeric: tabular-nums;
  font-size: 19px;
}
.nx-speed__now span {
  color: var(--c-text-2);
  margin-top: 2px;
  font-size: 12px;
}
.nx-attrib {
  z-index: 10;
  color: #5f6368;
  background: #ffffffbf;
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 11px;
  line-height: 14px;
  position: absolute;
  bottom: 312px;
  right: 20px;
}
.nav__side {
  z-index: 10;
  flex-direction: column;
  gap: 10px;
  display: flex;
  position: absolute;
  top: 330px;
  right: 12px;
}
.nav__speed {
  z-index: 10;
  border: 3px solid var(--c-line);
  background: var(--c-surface);
  width: 56px;
  height: 56px;
  box-shadow: var(--shadow-float);
  border-radius: 50%;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  line-height: 1;
  display: flex;
  position: absolute;
  top: 446px;
  left: 14px;
}
.nav__speed b {
  font-variant-numeric: tabular-nums;
  font-size: 20px;
}
.nav__speed span {
  color: var(--c-text-2);
  font-size: 12px;
}
.dock {
  z-index: 20;
  padding: 16px var(--sp-gutter) 34px;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  flex-direction: column;
  gap: 14px;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.dock__row {
  border-bottom: 1px solid var(--c-line);
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  display: flex;
}
.dock__eta {
  flex-direction: column;
  display: flex;
}
.dock__eta b {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  color: var(--c-success);
  font-variant-numeric: tabular-nums;
}
.dock__eta span {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
}
.dock__dest {
  align-items: center;
  gap: 12px;
  display: flex;
}
.dock__thumb {
  border-radius: var(--r-control);
  width: 60px;
  height: 60px;
  box-shadow: 0 0 0 1px var(--c-line);
  flex: none;
  overflow: hidden;
}
.dock__text {
  flex: 1;
  min-width: 0;
}
.dock__caption {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-3);
}
.dock__street {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 0;
}
.dock__city {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 0;
}
.dock__actions {
  gap: 8px;
  display: flex;
}
.dock--circuit {
  background: var(--c-nav-bg);
  box-shadow: none;
  border-radius: 0;
  gap: 0;
  padding: 0;
}
.dock__card {
  padding: 22px var(--sp-gutter) var(--sp-gutter);
  border-radius: 0 0 var(--r-sheet) var(--r-sheet);
  background: var(--c-surface);
  border-top-left-radius: var(--r-sheet);
  border-top-right-radius: var(--r-sheet);
  flex-direction: column;
  gap: 14px;
  display: flex;
  box-shadow: 0 -4px 24px #141a261a;
}
.dock__chips {
  font-size: var(--fs-small);
  font-weight: var(--fw-medium);
  color: var(--c-text-1);
  flex-wrap: wrap;
  gap: 8px;
  margin-top: -2px;
  display: flex;
}
.dock__chips span {
  background: var(--c-surface-2);
  font-variant-numeric: tabular-nums;
  border-radius: 16px;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  display: inline-flex;
}
.dock__chips span:first-child {
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.dock__chips :deep(.icon) {
  color: var(--c-text-2);
}
.dock__dot {
  background: var(--c-pin);
  width: 8px;
  height: 8px;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--c-pin) 22%, transparent);
  border-radius: 50%;
}
.dock__big {
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 4px;
  display: grid;
}
.dock__big-btn {
  border: 1px solid var(--c-line);
  border-radius: var(--r-card);
  background: var(--c-surface);
  height: 84px;
  color: var(--c-danger);
  font-family: var(--font);
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  cursor: pointer;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 6px;
  transition:
    background-color 0.2s,
    transform 0.12s;
  display: flex;
}
.dock__big-btn span {
  color: var(--c-text-1);
}
.dock__big-btn:active {
  transform: scale(0.97);
}
.dock__big-btn--ok {
  color: var(--c-success);
}
.dock__big-btn--ready {
  border-color: var(--c-action);
  background: var(--c-action);
  box-shadow: var(--shadow-action);
  color: var(--c-on-action);
}
.dock__big-btn--ready span {
  color: #fff;
}
.dock__bar {
  color: #fff;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px 34px;
  display: flex;
}
.dock--circuit .dock__eta {
  align-items: center;
}
.dock--circuit .dock__eta b {
  color: #fff;
}
.dock--circuit .dock__eta span {
  color: var(--c-nav-ink-2);
}
.limit {
  z-index: 10;
  left: var(--sp-gutter);
  flex-direction: column;
  align-items: center;
  gap: 2px;
  display: flex;
  position: absolute;
  top: 470px;
}
.limit__sign {
  border: 5px solid var(--c-danger);
  width: 48px;
  height: 48px;
  box-shadow: var(--shadow-float);
  font-size: 18px;
  font-weight: var(--fw-heavy);
  color: var(--c-text-1);
  background: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: flex;
}
.limit__now {
  background: var(--c-surface);
  box-shadow: var(--shadow-float);
  font-size: var(--fs-small);
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
  border-radius: 999px;
  padding: 0 8px;
  line-height: 20px;
}
.hbar {
  z-index: 20;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.hbar__dest {
  align-self: stretch;
}
.hbar__bar {
  padding: 14px var(--sp-gutter) 8px;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--hx-surface);
  box-shadow: var(--shadow-sheet);
  color: var(--hx-ink);
  align-self: stretch;
  align-items: center;
  gap: 12px;
  display: flex;
}
.hbar__figs {
  flex: 1;
  gap: 22px;
  display: flex;
}
.hbar__fig {
  flex-direction: column;
  display: flex;
}
.hbar__fig b {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
}
.hbar__fig small {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--hx-ink-2);
}
.hbar__fig:first-child b {
  color: var(--hx-accent);
}
.hbar__close {
  background: var(--hx-ghost);
  width: 44px;
  height: 44px;
  color: var(--hx-ink);
  cursor: pointer;
  border: none;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: flex;
}
.hbar__line {
  background: var(--hx-surface);
  align-self: stretch;
  height: 34px;
  margin-top: -8px;
  position: relative;
}
.hbar__track {
  top: 8px;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  background: var(--hx-line);
  border-radius: 2px;
  height: 4px;
  position: absolute;
}
.hbar__done {
  background: var(--hx-accent);
  border-radius: 2px;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}
.hbar__dot {
  border: 2px solid var(--hx-surface);
  background: var(--c-text-3);
  border-radius: 50%;
  width: 8px;
  height: 8px;
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
}
.hbar__dot--done {
  background: var(--hx-accent);
}
.hbar__dot--now {
  background: var(--c-pin);
  width: 14px;
  height: 14px;
}
.nd {
  z-index: 20;
  padding: 0 var(--sp-gutter) 34px;
  background: var(--c-nav-bg);
  color: var(--c-nav-ink);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.nd__figs {
  margin: 0 calc(var(--sp-gutter) * -1);
  border-bottom: 1px solid #ffffff38;
  grid-template-columns: 1.3fr 1fr 1fr auto;
  align-items: stretch;
  display: grid;
}
.nd__fig {
  padding: 12px 0 12px var(--sp-gutter);
  border-left: 1px solid #ffffff38;
  flex-direction: column;
  display: flex;
}
.nd__fig:first-child {
  border-left: none;
}
.nd__fig b {
  font-variant-numeric: tabular-nums;
  font-size: 36px;
  font-weight: 800;
  font-stretch: 72%;
  line-height: 38px;
}
.nd__fig small {
  font-size: var(--fs-caption);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-nav-ink-2);
  font-weight: 800;
  line-height: 14px;
}
.nd__end {
  background: var(--c-danger);
  color: #fff;
  cursor: pointer;
  border: none;
  border-left: 1px solid #ffffff38;
  justify-content: center;
  align-items: center;
  width: 72px;
  display: flex;
}
.nd__dest {
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
  display: grid;
}
.nd__no {
  border: 2px solid var(--c-action);
  border-radius: var(--r-control);
  min-width: 64px;
  color: var(--c-action);
  flex-direction: column;
  align-items: center;
  padding: 4px 6px 6px;
  font-size: 38px;
  font-weight: 800;
  font-stretch: 70%;
  line-height: 36px;
  display: flex;
}
.nd__no small {
  font-size: var(--fs-caption);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  line-height: 14px;
}
.nd__where {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.nd__street {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 26px;
  font-weight: 800;
  font-stretch: 80%;
  line-height: 30px;
  overflow: hidden;
}
.nd__meta {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-nav-ink-2);
}
.nd__actions {
  gap: 8px;
  display: flex;
}
.nd__fail {
  border-color: var(--c-nav-ink);
  background: var(--c-nav-bg);
  color: var(--c-nav-ink);
}
.nav__limit {
  z-index: 10;
  position: absolute;
  top: 386px;
  left: 18px;
}
.nav__muted {
  color: var(--c-danger);
}
.nav__late,
.dock__late {
  color: var(--c-danger);
  font-weight: var(--fw-strong);
}
.nav__onplan {
  color: var(--c-success);
}
.hbar__wide {
  white-space: nowrap;
}
</style>
