<script setup lang="ts">
import { ref } from 'vue'
import CurrentIcon from '@/components/current/CurrentIcon.vue'
import CurrentStatusBar from '@/components/current/CurrentStatusBar.vue'
import CtaButton from '@/components/current/CtaButton.vue'

const isOptimizationEnabled = ref(true)
</script>

<template>
  <div class="scr">
    <CurrentStatusBar />
    <header class="bar">
      <CurrentIcon name="back" :size="22" />
      <h1>New Route</h1>
    </header>
    <div class="body">
      <p class="grp">General</p><div class="card"><div class="field"><span>Route Name</span><b>New Route</b></div><div class="field field--row"><span>Start</span><span class="chips"><i>12 Nov 2026</i><i>06:13 PM</i></span></div></div><p class="grp">Optimization</p>
      <div class="card">
        <div class="toggle">
          <div>
            <b>Enable Optimization</b>
            <small>Reorder destinations to minimize total travel time</small>
          </div>
          <span class="sw" :class="{ 'sw--on': isOptimizationEnabled }" @click="isOptimizationEnabled = !isOptimizationEnabled">
            <i></i>
          </span>
        </div>
        <div class="field field--link">
          <div>
            <b>Route End</b>
            <small>End Anywhere</small>
          </div>
          <CurrentIcon name="chevron-right" :size="18" />
        </div>
      </div>
      <p class="grp">Multiple Routes</p>
      <div class="card">
        <div class="toggle toggle--dim">
          <div>
            <b>Split into Multiple Routes</b>
            <small>The system may divide the route into two or more smaller routes</small>
          </div>
          <span class="sw sw--on">
            <i></i>
          </span>
        </div>
      </div>
    </div>
    <footer class="foot">
      <CtaButton>Confirm</CtaButton>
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
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  display: flex;
}
.bar h1 {
  font-size: var(--fs-headline);
  font-weight: var(--fw-regular);
  margin: 0;
}
.body {
  flex: 1;
  padding: 4px 16px;
  overflow-y: auto;
}
.grp {
  font-size: var(--fs-caption);
  font-weight: var(--fw-medium);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--c-text-3);
  margin: 16px 4px 6px;
}
.card {
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
}
.field {
  border-bottom: 1px solid var(--c-line);
  padding: 12px 16px;
}
.field:last-child {
  border-bottom: none;
}
.field span {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
}
.field b {
  font-size: var(--fs-body);
  font-weight: var(--fw-regular);
  display: block;
}
.field--row {
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.chips {
  gap: 8px;
  display: flex;
}
.chips i {
  border-radius: var(--r-chip);
  background: var(--c-surface-2);
  font-size: var(--fs-small);
  color: var(--c-text-1);
  padding: 6px 10px;
  font-style: normal;
}
.toggle {
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  display: flex;
}
.toggle--dim {
  opacity: 0.5;
}
.toggle b,
.field--link b {
  font-size: var(--fs-body);
}
.toggle small,
.field--link small {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  display: block;
}
.sw {
  background: #c7ccd3;
  border-radius: 999px;
  flex: none;
  width: 42px;
  height: 24px;
  padding: 2px;
}
.sw i {
  background: #fff;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  transition: transform 0.15s;
  display: block;
}
.sw--on {
  background: var(--c-brand);
}
.sw--on i {
  transform: translate(18px);
}
.field--link {
  color: var(--c-text-3);
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  display: flex;
}
.foot {
  padding: 12px 16px 30px;
}
</style>
