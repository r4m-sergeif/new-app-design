<script setup lang="ts">
import RouteOverview from '@/components/current/RouteOverview.vue'
</script>

<template>
  <div class="scr">
    <RouteOverview state="started" />
    <div class="scrim"></div><div class="dlg"><h2>End Route Now?</h2><p>Are you sure you want to end the route?</p><div class="dlg__row"><button class="no" type="button">No</button><button class="yes" type="button">Yes</button></div></div>
  </div>
</template>

<style scoped>
.scr {
  position: absolute;
  inset: 0;
}
.scrim {
  background: #00000073;
  position: absolute;
  inset: 0;
}
.dlg {
  background: var(--c-surface);
  border-radius: 6px;
  padding: 22px 22px 16px;
  position: absolute;
  top: 50%;
  left: 24px;
  right: 24px;
  transform: translateY(-60%);
}
.dlg h2 {
  font-size: var(--fs-headline);
  font-weight: var(--fw-regular);
  margin: 0 0 8px;
}
.dlg p {
  font-size: var(--fs-body);
  color: var(--c-text-2);
  margin: 0 0 18px;
}
.dlg__row {
  gap: 10px;
  display: flex;
}
.no,
.yes {
  height: var(--h-cta);
  border-radius: var(--r-control);
  font: inherit;
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
  border: none;
  flex: 1;
}
.no {
  background: var(--c-surface-2);
  color: var(--c-text-1);
}
.yes {
  background: var(--c-cta);
  color: #fff;
}
</style>
