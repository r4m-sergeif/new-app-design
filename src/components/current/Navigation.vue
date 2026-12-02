<script setup lang="ts">
import CurrentIcon from '@/components/current/CurrentIcon.vue'
import CurrentStatusBar from '@/components/current/CurrentStatusBar.vue'
import CurrentStreetView from '@/components/current/CurrentStreetView.vue'
import { classicRouteStops } from '@/modules/data/classic-route'
import CurrentMapView from '@/components/current/CurrentMapView.vue'

const stop = classicRouteStops[1]
</script>

<template>
  <div class="scr">
    <CurrentMapView :pins="false" />
    <CurrentStatusBar dark />
    <div class="banner"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21v-8a4 4 0 0 1 4-4h11M16 5l4 4-4 4"></path></svg><div><span class="banner__d">0.7 mi</span><span class="banner__s">Amphitheatre Pkwy</span></div></div>
    <div class="side">
      <span class="rnd">
        <CurrentIcon name="volume" :size="20" />
      </span>
      <span class="rnd">
        <CurrentIcon name="layers" :size="20" />
      </span>
    </div>
    <section class="dock">
      <div class="dock__eta">
        <b>42h 6m</b>
        <span>12:32 PM · 2954 mi</span>
      </div>
      <div class="dock__dest">
        <div class="dock__ph">
          <CurrentStreetView :seed="1" />
        </div>
        <div>
          <span class="cnt">1/2</span>
          <b>{{ stop.name }}</b>
          <p>{{ stop.city }}</p>
        </div>
      </div>
      <button class="arrived" type="button"><CurrentIcon name="flag" :size="18" />Arrived</button>
    </section>
  </div>
</template>

<style scoped>
.scr {
  position: absolute;
  inset: 0;
}
.banner {
  z-index: 10;
  background: linear-gradient(90deg, #25814a 0%, #259753 100%);
  color: #fff;
  box-shadow: var(--shadow-float);
  border-radius: 10px;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  display: flex;
  position: absolute;
  top: 50px;
  left: 12px;
  right: 12px;
}
.banner__d {
  font-size: var(--fs-small);
  opacity: 0.85;
  display: block;
}
.banner__s {
  font-size: var(--fs-title);
  font-weight: var(--fw-medium);
}
.side {
  z-index: 10;
  flex-direction: column;
  gap: 10px;
  display: flex;
  position: absolute;
  top: 160px;
  right: 12px;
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
.dock {
  background: var(--c-surface);
  border-radius: 14px 14px 0 0;
  padding: 14px 16px 30px;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  box-shadow: 0 -2px 10px #0000001a;
}
.dock__eta b {
  font-size: var(--fs-headline);
  font-weight: var(--fw-medium);
  color: var(--c-text-1);
}
.dock__eta span {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin-left: 10px;
}
.dock__dest {
  border-top: 1px solid var(--c-line);
  border-bottom: 1px solid var(--c-line);
  gap: 12px;
  margin: 12px 0;
  padding: 10px 0;
  display: flex;
}
.dock__ph {
  border-radius: 6px;
  flex: none;
  width: 76px;
  height: 48px;
  overflow: hidden;
}
.cnt {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
}
.dock__dest b {
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
  display: block;
}
.dock__dest p {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin: 0;
}
.arrived {
  width: 100%;
  height: var(--h-cta);
  border-radius: var(--r-control);
  background: var(--c-surface-2);
  font: inherit;
  font-size: var(--fs-body);
  color: var(--c-text-1);
  border: none;
  justify-content: center;
  align-items: center;
  gap: 8px;
  display: flex;
}
</style>
