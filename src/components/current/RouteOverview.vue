<script setup lang="ts">
import CurrentIcon from '@/components/current/CurrentIcon.vue'
import CurrentStatusBar from '@/components/current/CurrentStatusBar.vue'
import { classicRouteSummary } from '@/modules/data/classic-route'
import CtaButton from '@/components/current/CtaButton.vue'
import CurrentMapView from '@/components/current/CurrentMapView.vue'
import type { RouteState } from '@/types/current'

withDefaults(
  defineProps<{
    state?: RouteState
  }>(),
  {
    state: `started`,
  },
)
</script>

<template>
  <div class="scr">
    <CurrentMapView />
    <CurrentStatusBar />
    <div class="top">
      <span class="rnd">
        <CurrentIcon name="menu" :size="22" />
      </span>
      <span class="rnd">
        <CurrentIcon name="locate" :size="22" />
      </span>
    </div>
    <section class="sheet">
      <span class="grab"></span>
      <div class="sheet__head">
        <h2>{{ classicRouteSummary.name }}</h2>
        <span class="rbtn">
          <CurrentIcon name="info" :size="20" />
        </span>
      </div>
      <p class="sub">
        <template v-if="state === `planned`">Starting: {{ classicRouteSummary.start }}</template>
        <template v-else-if="state === `ended`">Finished: {{ classicRouteSummary.finishing }} <i>{{ classicRouteSummary.late }}</i></template>
        <template v-else>Finishing: {{ classicRouteSummary.finishing }} <i>{{ classicRouteSummary.late }}</i></template>
      </p>
      <div v-if="state === `planned`" class="metrics">
        <div>
          <span>Duration</span>
          <b>{{ classicRouteSummary.duration }}</b>
        </div>
        <div>
          <span>Distance</span>
          <b>{{ classicRouteSummary.distance }}</b>
        </div>
        <div>
          <span>Destinations</span>
          <b>{{ classicRouteSummary.count }}</b>
        </div>
      </div>
      <template v-else>
        <p class="cap">Destinations</p>
        <b class="big">{{ classicRouteSummary.count }}</b>
      </template>
      <div class="actions">
        <CtaButton v-if="state === `planned`" icon="route">Start Route</CtaButton>
        <CtaButton v-else-if="state === `ended`" variant="quiet">Route Ended</CtaButton>
        <CtaButton v-else icon="navigate">Navigate</CtaButton>
        <span class="rbtn">
          <CurrentIcon name="list" :size="20" />
        </span>
        <span class="rbtn">
          <CurrentIcon name="more" :size="20" />
        </span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.scr {
  position: absolute;
  inset: 0;
}
.top {
  z-index: 10;
  justify-content: space-between;
  display: flex;
  position: absolute;
  top: 56px;
  left: 16px;
  right: 16px;
}
.rnd {
  background: var(--c-surface);
  width: 44px;
  height: 44px;
  color: var(--c-text-1);
  box-shadow: var(--shadow-float);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.sheet {
  background: var(--c-surface);
  border-radius: 14px 14px 0 0;
  padding: 6px 16px 30px;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  box-shadow: 0 -2px 10px #0000001a;
}
.grab {
  background: #cfd6de;
  border-radius: 3px;
  width: 36px;
  height: 5px;
  margin: 6px auto 10px;
  display: block;
}
.sheet__head {
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.sheet__head h2 {
  font-size: var(--fs-headline);
  font-weight: var(--fw-regular);
  margin: 0;
}
.sub {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin: 2px 0 10px;
}
.sub i {
  color: var(--c-danger);
  font-style: normal;
}
.cap {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
  margin: 6px 0 0;
}
.big {
  font-size: var(--fs-headline);
  font-weight: var(--fw-medium);
}
.metrics {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin: 4px 0 14px;
  display: grid;
}
.metrics span {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
}
.metrics b {
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
  display: block;
}
.actions {
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  display: flex;
}
.actions > :deep(:first-child) {
  flex: 1;
}
.rbtn {
  border-radius: var(--r-control);
  background: var(--c-surface-2);
  width: 44px;
  height: 44px;
  color: var(--c-text-2);
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
</style>
