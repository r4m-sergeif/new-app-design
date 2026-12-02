<script setup lang="ts">
import CurrentIcon from '@/components/current/CurrentIcon.vue'
import CurrentStatusBar from '@/components/current/CurrentStatusBar.vue'
import CurrentStreetView from '@/components/current/CurrentStreetView.vue'
import { classicRouteStops } from '@/modules/data/classic-route'

const stop = classicRouteStops[1]
</script>

<template>
  <div class="scr">
    <div class="photo">
      <CurrentStreetView :seed="1" />
    </div>
    <CurrentStatusBar dark />
    <div class="top">
      <span class="rnd rnd--dark">
        <CurrentIcon name="back" :size="22" />
      </span>
      <span class="rnd rnd--dark">
        <CurrentIcon name="map" :size="20" />
      </span>
    </div>
    <span class="count">1/{{ classicRouteStops.length - 1 }}</span>
    <div class="title">
      <h2>{{ stop.name }}</h2>
      <p>{{ stop.city }}</p>
    </div>
    <section class="sheet">
      <span class="fab">
        <CurrentIcon name="navigate" :size="24" />
      </span>
      <div class="meta">
        <div>
          <span>ETA</span>
          <b>{{ stop.eta }} <i>{{ stop.late }}</i></b>
        </div>
        <div>
          <span>Service Time</span>
          <b>{{ stop.service }}</b>
        </div>
      </div>
      <div class="row">
        <button class="info" type="button"><CurrentIcon name="info" :size="18" />Destination Info</button>
        <span class="rbtn">
          <CurrentIcon name="more" :size="20" />
        </span>
      </div>
    </section>
  </div>
</template>

<style scoped>
.scr {
  background: #2b3642;
  position: absolute;
  inset: 0;
}
.photo {
  height: 560px;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.top {
  z-index: 10;
  justify-content: space-between;
  display: flex;
  position: absolute;
  top: 56px;
  left: 14px;
  right: 14px;
}
.rnd--dark {
  color: #fff;
  background: #00000059;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 40px;
  height: 40px;
  display: inline-flex;
}
.count {
  z-index: 10;
  font-size: var(--fs-small);
  font-weight: var(--fw-medium);
  background: #ffffffd9;
  border-radius: 6px;
  padding: 3px 10px;
  position: absolute;
  bottom: 236px;
  left: 16px;
}
.title {
  z-index: 10;
  color: #fff;
  position: absolute;
  bottom: 196px;
  left: 16px;
  right: 16px;
}
.title h2 {
  font-size: var(--fs-headline);
  font-weight: var(--fw-regular);
  margin: 0;
}
.title p {
  font-size: var(--fs-small);
  opacity: 0.9;
  margin: 2px 0 0;
}
.sheet {
  background: var(--c-surface);
  border-radius: 14px 14px 0 0;
  padding: 18px 16px 30px;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.fab {
  background: var(--c-cta);
  color: #fff;
  width: 56px;
  height: 56px;
  box-shadow: var(--shadow-float);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: absolute;
  top: -28px;
  right: 20px;
}
.meta {
  border-bottom: 1px solid var(--c-line);
  gap: 40px;
  padding-bottom: 14px;
  display: flex;
}
.meta span {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
}
.meta b {
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
  display: block;
}
.meta i {
  color: var(--c-danger);
  font-style: normal;
  font-weight: var(--fw-regular);
}
.row {
  align-items: center;
  gap: 10px;
  margin-top: 12px;
  display: flex;
}
.info {
  height: var(--h-cta);
  border-radius: var(--r-control);
  background: var(--c-surface-2);
  font: inherit;
  font-size: var(--fs-body);
  color: var(--c-text-1);
  border: none;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 8px;
  display: flex;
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
