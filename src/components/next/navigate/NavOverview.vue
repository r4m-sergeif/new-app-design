<script setup lang="ts">
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import type { DestinationStatus } from '@/modules/stores/driver-session'

withDefaults(
  defineProps<{
    muted?: boolean
  }>(),
  {
    muted: true,
  },
)
defineEmits<{
  resume: []
}>()
const nextDestination = demoDestinations[3]
const statuses: DestinationStatus[] = demoDestinations.map((_destination, index) => (index < 3 ? `completed` : `pending`))
</script>

<template>
  <NextScope>
    <div class="no">
      <MapView class="no__map" :statuses="statuses" :current="3" started :inset-top="150" :inset-bottom="230" />
      <StatusBar />
      <header class="no__top">
        <span class="no__turn">
          <Icon name="turn-right" :size="26" />
        </span>
        <span>
          <b>0.1 mi</b>
          <small>then Park Ave</small>
        </span>
        <span class="no__muted" :aria-label="muted ? `Voice guidance muted` : `Voice guidance on`">
          <Icon :name="muted ? `volume-off` : `volume`" :size="18" />
        </span>
      </header>
      <section class="no__sheet">
        <p class="no__cap">Route overview · Next destination</p>
        <p class="no__next">
          <b>{{ nextDestination.street }}</b>
          <span>{{ nextDestination.customer }} · {{ nextDestination.window }}</span>
        </p>
        <div class="no__facts">
          <span>
            <b>5 min</b>
            <small>to next destination</small>
          </span>
          <span>
            <b>12</b>
            <small>destinations left</small>
          </span>
          <span>
            <b>12:40 PM</b>
            <small>finish · on plan</small>
          </span>
        </div>
        <AppButton block icon="navigate" @click="$emit(`resume`)">Resume Navigation</AppButton>
      </section>
    </div>
  </NextScope>
</template>

<style scoped>
.no {
  background: var(--c-map-land);
  position: absolute;
  inset: 0;
}
.no__map {
  position: absolute;
  inset: 0;
}
.no__top {
  border-radius: var(--r-card);
  background: var(--c-nav-bg);
  color: var(--c-nav-ink);
  box-shadow: var(--shadow-float);
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  display: flex;
  position: absolute;
  top: 54px;
  left: 12px;
  right: 12px;
}
.no__top > span:nth-child(2) {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.no__top b {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
}
.no__top small {
  font-size: var(--fs-small);
  color: var(--c-nav-ink-2);
}
.no__turn,
.no__muted {
  background: color-mix(in srgb, var(--c-nav-ink) 12%, transparent);
  border-radius: 12px;
  justify-content: center;
  align-items: center;
  width: 44px;
  height: 44px;
  display: inline-flex;
}
.no__sheet {
  padding: 18px var(--sp-gutter) 34px;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.no__cap {
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-3);
  margin: 0;
}
.no__next {
  border-bottom: 1px solid var(--c-line);
  flex-direction: column;
  margin: 4px 0 0;
  padding-bottom: 12px;
  display: flex;
}
.no__next b {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  font-weight: var(--fw-heavy);
}
.no__next span {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
}
.no__facts {
  justify-content: space-between;
  margin: 12px 0 16px;
  display: flex;
}
.no__facts span {
  flex-direction: column;
  display: flex;
}
.no__facts b {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
}
.no__facts small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
</style>
