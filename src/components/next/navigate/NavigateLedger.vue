<script lang="ts">
const driveDurationMs = 6e3
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { useDriverSession } from '@/modules/stores/driver-session'

interface VehiclePosition {
  x: number
  y: number
  /** Heading in degrees, 0 = up. */
  angle: number
}

interface TurnDistance {
  value: string
  unit: string
}

const { actions, currentDestination, finish, flow } = useDriverSession()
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
const turnDistance = computed<TurnDistance>(() => {
  const feet = Math.round(900 * (1 - ((easeOut(progress.value) * 3) % 1)))
  return feet > 500
    ? {
        value: (feet / 5280).toFixed(1),
        unit: `mi`,
      }
    : {
        value: String(Math.max(50, Math.round(feet / 50) * 50)),
        unit: `ft`,
      }
})
</script>

<template>
  <div class="nv">
    <StatusBar dark />
    <MapView
      mode="nav"
      :statuses="flow.statuses"
      :current="flow.current"
      started
      :vehicle="vehicle"
      :inset-top="220"
      :inset-bottom="300"
      :pad="40"
    />
    <header class="ban" :class="{ 'ban--arrived': arrived }">
      <div class="ban__main">
        <span class="ban__turn">
          <Icon :name="arrived ? `flag` : `turn-right`" :size="40" :stroke="2.6" />
        </span>
        <div class="ban__text">
          <span v-if="arrived" class="ban__dist">Arrived</span>
          <span v-else class="ban__dist">{{ turnDistance.value }}<small>{{ turnDistance.unit }}</small></span>
          <span class="ban__street">{{ arrived ? currentDestination.street : currentDestination.street2 }}</span>
        </div>
      </div>
      <div class="ban__then">
        <template v-if="arrived">Destination is on the right</template>
        <template v-else>Then the destination is on the right</template>
      </div>
    </header>
    <div class="nv__side">
      <IconButton
        :icon="flow.muted ? `volume-off` : `volume`"
        :label="flow.muted ? `Unmute voice guidance` : `Mute voice guidance`"
        float
        :class="{ nv__muted: flow.muted }"
        @click="actions.toggleMute()"
      />
      <IconButton icon="route" label="Route overview" float @click="actions.openPage(`overview`)" />
      <IconButton icon="locate" label="Recenter" float />
    </div>
    <div class="nv__limit" aria-label="Speed limit 25 mph">
      <span class="nv__sign"><small>Limit</small>25</span>
      <span class="nv__now">{{ arrived ? 0 : 24 }} mph</span>
    </div>
    <section class="dock">
      <div class="dock__figs">
        <span class="dock__fig dock__fig--lead">
          <b>{{ arrived ? 0 : minutesLeft }}</b>
          <small>min</small>
        </span>
        <span class="dock__fig">
          <b>{{ milesLeft }}</b>
          <small>mi</small>
        </span>
        <span class="dock__fig">
          <b>{{ currentDestination.eta.replace(/ (AM|PM)/, ``) }}</b>
          <small>arrival</small>
        </span>
        <button class="dock__end" type="button" aria-label="End navigation" @click="actions.back()">
          <Icon name="close" :size="22" :stroke="2.6" />
        </button>
      </div>
      <div class="dock__dest">
        <span class="dock__street">{{ currentDestination.street }}</span>
        <span class="dock__meta">{{ currentDestination.customer }}</span>
        <span class="dock__meta" :class="{ 'dock__meta--late': finish.late }">Finish about {{ finish.time }} · {{ finish.delta }}</span>
      </div>
      <div class="dock__actions">
        <AppButton class="fail" variant="secondary" icon="box-x" block @click="actions.arrive(); actions.openFail()">Can't do</AppButton>
        <AppButton icon="flag" :variant="arrived ? `success` : `primary`" block @click="actions.arrive()">Arrived</AppButton>
      </div>
    </section>
  </div>
</template>

<style scoped>
.nv {
  background: var(--c-map-land);
  position: absolute;
  inset: 0;
}
.ban {
  z-index: 30;
  padding: 58px var(--sp-gutter) 0;
  border-radius: 0 0 var(--r-sheet) var(--r-sheet);
  background: var(--c-nav-bg);
  color: var(--c-nav-ink);
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  box-shadow: 0 8px 24px #0b122038;
}
.ban__main {
  align-items: center;
  gap: 14px;
  padding-bottom: 14px;
  display: flex;
}
.ban__turn {
  background: var(--c-primary);
  border-radius: 14px;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 68px;
  height: 68px;
  display: flex;
}
.ban--arrived .ban__turn {
  background: var(--c-success);
}
.ban__text {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.ban__dist {
  letter-spacing: -0.03em;
  font-size: 42px;
  font-weight: 700;
  line-height: 46px;
}
.ban__dist small {
  letter-spacing: 0;
  color: var(--c-nav-ink-2);
  margin-left: 4px;
  font-size: 20px;
  font-weight: 600;
}
.ban__street {
  font-size: var(--fs-title);
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 600;
  line-height: 28px;
  overflow: hidden;
}
.ban__then {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-nav-ink-2);
  border-top: 1px solid #ffffff24;
  padding: 11px 0 13px;
  font-weight: 500;
}
.nv__side {
  z-index: 10;
  top: 240px;
  right: var(--sp-gutter);
  flex-direction: column;
  gap: 10px;
  display: flex;
  position: absolute;
}
.nv__side :deep(.icon-btn--float) {
  width: 48px;
  height: 48px;
}
.dock {
  z-index: 30;
  padding: 14px var(--sp-gutter) 34px;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.dock__figs {
  border-bottom: 1px solid var(--c-line);
  align-items: center;
  gap: 18px;
  padding-bottom: 12px;
  display: flex;
}
.dock__fig {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  align-items: baseline;
  gap: 4px;
  font-weight: 600;
  display: flex;
}
.dock__fig small {
  font-size: var(--fs-caption);
}
.dock__fig b {
  font-size: var(--fs-title);
  color: var(--c-text-1);
  font-weight: 700;
  line-height: 28px;
}
.dock__fig--lead b {
  color: var(--c-success);
  font-size: 28px;
}
.dock__end {
  border: 1px solid var(--btn-2-border);
  border-radius: var(--r-control);
  background: var(--c-surface);
  width: 48px;
  height: 48px;
  color: var(--c-danger);
  cursor: pointer;
  justify-content: center;
  align-items: center;
  margin-left: auto;
  padding: 0;
  display: flex;
}
.dock__dest {
  flex-direction: column;
  min-width: 0;
  padding: 12px 0 14px;
  display: flex;
}
.dock__street {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  letter-spacing: var(--ls-title);
  font-weight: 700;
}
.dock__meta {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.dock__actions {
  gap: 10px;
  display: flex;
}
.nv__muted {
  color: var(--c-danger);
}
.nv__limit {
  z-index: 10;
  top: 240px;
  left: var(--sp-gutter);
  flex-direction: column;
  align-items: center;
  gap: 4px;
  display: flex;
  position: absolute;
}
.nv__sign {
  border: 3px solid var(--c-text-1);
  width: 52px;
  height: 60px;
  box-shadow: var(--shadow-float);
  color: #111;
  background: #fff;
  border-radius: 8px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-size: 24px;
  font-weight: 800;
  line-height: 26px;
  display: flex;
}
.nv__sign small {
  text-transform: uppercase;
  font-size: 12px;
  font-weight: 700;
  line-height: 14px;
}
.nv__now {
  background: var(--c-surface);
  box-shadow: var(--shadow-float);
  font-variant-numeric: tabular-nums;
  border-radius: 999px;
  padding: 0 8px;
  font-size: 12px;
  font-weight: 700;
  line-height: 20px;
}
.dock__meta--late {
  color: var(--c-danger);
  font-weight: 700;
}
.dock .fail.btn--secondary {
  color: var(--c-danger);
}
</style>
