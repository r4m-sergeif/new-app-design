<script setup lang="ts">
import CurrentIcon from '@/components/current/CurrentIcon.vue'
import CurrentStatusBar from '@/components/current/CurrentStatusBar.vue'
import CtaButton from '@/components/current/CtaButton.vue'
import CurrentMapView from '@/components/current/CurrentMapView.vue'
</script>

<template>
  <div class="scr">
    <div class="mapstrip">
      <CurrentMapView :pins="true" :route="false" />
      <CurrentStatusBar />
      <span class="close">
        <CurrentIcon name="close" :size="20" />
      </span>
    </div>
    <section class="sheet">
      <span class="grab"></span>
      <div class="addr">
        <div>
          <b>200 Park Ave</b>
          <small>New York, NY 10166, USA</small>
        </div>
        <span class="rbtn">
          <CurrentIcon name="more" :size="20" />
        </span>
      </div>
      <button class="opt" type="button"><span class="opt__ic">
  <CurrentIcon name="home" :size="18" />
</span>Add Address 2</button>
      <button class="opt" type="button"><span class="opt__ic">
  <CurrentIcon name="note" :size="18" />
</span>Add Alias</button>
      <button class="opt" type="button"><span class="opt__ic">
  <CurrentIcon name="phone" :size="18" />
</span>Add Phone Number</button>
      <div class="opt opt--val"><span class="opt__ic">
  <CurrentIcon name="locate" :size="18" />
</span>Service Category<span class="val">Delivery <CurrentIcon name="chevron-down" :size="16" /></span></div>
      <div class="opt opt--val"><span class="opt__ic">
  <CurrentIcon name="info" :size="18" />
</span>Service Time<span class="val val--chip">5m</span></div>
    </section>
    <footer class="foot">
      <CtaButton variant="quiet">Go to Route</CtaButton>
      <CtaButton icon="plus">Add Next Destination</CtaButton>
    </footer>
  </div>
</template>

<style scoped>
.scr {
  background: var(--c-surface);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.mapstrip {
  flex: none;
  height: 300px;
  position: relative;
}
.close {
  background: var(--c-surface);
  width: 40px;
  height: 40px;
  color: var(--c-text-1);
  box-shadow: var(--shadow-float);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: absolute;
  top: 56px;
  left: 14px;
}
.sheet {
  flex: 1;
  padding: 0 0 8px;
  overflow-y: auto;
}
.grab {
  background: #cfd6de;
  border-radius: 3px;
  width: 36px;
  height: 5px;
  margin: 8px auto 6px;
  display: block;
}
.addr {
  border-bottom: 1px solid var(--c-line);
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px 14px;
  display: flex;
}
.addr b {
  font-size: var(--fs-title);
  font-weight: var(--fw-regular);
}
.addr small {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  display: block;
}
.opt {
  border: none;
  border-bottom: 1px solid var(--c-line);
  width: 100%;
  font-family: var(--font);
  font-size: var(--fs-body);
  color: var(--c-text-1);
  text-align: left;
  background: 0 0;
  align-items: center;
  gap: 14px;
  padding: 15px 16px;
  display: flex;
}
.opt__ic {
  color: var(--c-text-3);
}
.opt--val {
  justify-content: flex-start;
}
.val {
  color: var(--c-text-2);
  align-items: center;
  gap: 4px;
  margin-left: auto;
  display: inline-flex;
}
.val--chip {
  border-radius: var(--r-chip);
  background: var(--c-surface-2);
  color: var(--c-text-1);
  padding: 4px 12px;
}
.rbtn {
  width: 40px;
  height: 40px;
  color: var(--c-text-2);
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.foot {
  border-top: 1px solid var(--c-line);
  flex: none;
  gap: 10px;
  padding: 12px 16px 30px;
  display: flex;
}
.foot > :deep(*) {
  flex: 1;
}
</style>
