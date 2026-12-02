<script setup lang="ts">
import CurrentIcon from '@/components/current/CurrentIcon.vue'
import CurrentStatusBar from '@/components/current/CurrentStatusBar.vue'
import { classicRouteStops, classicRouteSummary } from '@/modules/data/classic-route'

const depot = classicRouteStops.find((stop) => stop.isDepot)
const stops = classicRouteStops.filter((stop) => !stop.isDepot)
</script>

<template>
  <div class="scr">
    <CurrentStatusBar />
    <header class="bar">
      <CurrentIcon name="menu" :size="22" />
      <div class="bar__t">
        <b>{{ classicRouteSummary.name }}</b>
        <small>Starting: {{ classicRouteSummary.start }}</small>
      </div>
      <CurrentIcon name="search" :size="22" />
    </header>
    <div class="list">
      <div class="row row--depot">
        <span class="home">
          <CurrentIcon name="home" :size="16" />
        </span>
        <div class="row__main">
          <b>Origin</b>
          <small>{{ depot.city }}</small>
        </div>
      </div>
      <div v-for="stop in stops" :key="stop.seq" class="row">
        <span class="num">{{ stop.seq }}</span>
        <div class="row__main">
          <b>{{ stop.name }}</b>
          <small>{{ stop.city }}</small>
          <span class="chip">{{ stop.type }}</span>
        </div>
        <CurrentIcon name="more" :size="20" class="row__more" />
      </div>
    </div>
    <footer class="foot">
      <button class="plan" type="button"><CurrentIcon name="route" :size="18" />HOLD TO PLAN ROUTE</button>
    </footer>
  </div>
</template>

<style scoped>
.scr {
  background: var(--c-bg);
  flex-direction: column;
  padding-top: 50px;
  display: flex;
  position: absolute;
  inset: 0;
}
.bar {
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  display: flex;
}
.bar__t {
  flex: 1;
}
.bar__t b {
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
}
.bar__t small {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  display: block;
}
.list {
  flex: 1;
  padding: 10px 0;
  overflow-y: auto;
}
.row {
  background: var(--c-surface);
  border-bottom: 1px solid var(--c-line);
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  display: flex;
}
.row--depot {
  background: var(--c-text-1);
  color: #fff;
}
.home {
  justify-content: center;
  align-items: center;
  width: 28px;
  height: 28px;
  display: inline-flex;
}
.num {
  background: var(--c-pin);
  color: #fff;
  width: 26px;
  height: 26px;
  font-size: var(--fs-small);
  font-weight: var(--fw-bold);
  border-radius: 4px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.row__main {
  flex: 1;
  min-width: 0;
}
.row__main b {
  font-size: var(--fs-body);
  font-weight: var(--fw-regular);
}
.row__main small {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  display: block;
}
.row--depot .row__main small {
  color: #ffffffb3;
}
.chip {
  border-radius: var(--r-chip);
  background: var(--c-surface-2);
  font-size: var(--fs-caption);
  font-weight: var(--fw-medium);
  letter-spacing: 0.03em;
  color: var(--c-text-2);
  margin-top: 6px;
  padding: 3px 8px;
  display: inline-block;
}
.row__more {
  color: var(--c-text-3);
}
.foot {
  padding: 12px 16px 30px;
}
.plan {
  width: 100%;
  height: var(--h-cta);
  border-radius: var(--r-control);
  background: var(--c-cta);
  color: var(--c-on-cta);
  font-family: var(--font);
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
  letter-spacing: 0.03em;
  border: none;
  justify-content: center;
  align-items: center;
  gap: 8px;
  display: flex;
}
</style>
