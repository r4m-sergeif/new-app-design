<script setup lang="ts">
import CurrentIcon from '@/components/current/CurrentIcon.vue'
import CurrentStatusBar from '@/components/current/CurrentStatusBar.vue'
</script>

<template>
  <div class="scr">
    <CurrentStatusBar />
    <div class="search">
      <CurrentIcon name="back" :size="22" />
      <input value="350 5th Ave, New York" readonly />
      <CurrentIcon name="mic" :size="20" />
      <span class="cam">
        <CurrentIcon name="camera" :size="18" />
      </span>
    </div>
    <button class="sugg" type="button">
      <span class="sugg__pin">
        <CurrentIcon name="locate" :size="20" />
      </span>
      <b>Current Location</b>
    </button>
    <div class="imp">IMPORT ADDRESSES</div>
    <button class="sugg sugg--result" type="button">
      <span class="sugg__pin">
        <CurrentIcon name="locate" :size="20" />
      </span>
      <div>
        <b>Empire State Building</b>
        <small>350 5th Ave, New York, NY 10118, USA</small>
      </div>
    </button>
  </div>
</template>

<style scoped>
.scr {
  background: var(--c-bg);
  padding-top: 50px;
  position: absolute;
  inset: 0;
}
.search {
  border-radius: var(--r-card);
  background: var(--c-surface);
  height: 52px;
  box-shadow: var(--shadow-card);
  color: var(--c-text-2);
  align-items: center;
  gap: 12px;
  margin: 8px 16px;
  padding: 0 14px;
  display: flex;
}
.search input {
  min-width: 0;
  font-family: var(--font);
  font-size: var(--fs-body);
  color: var(--c-text-1);
  background: 0 0;
  border: none;
  outline: none;
  flex: 1;
}
.cam {
  background: var(--c-surface-2);
  border-radius: 6px;
  justify-content: center;
  align-items: center;
  width: 30px;
  height: 30px;
  display: inline-flex;
}
.sugg {
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 12px 18px;
  display: flex;
}
.sugg__pin {
  color: var(--c-text-3);
}
.sugg b {
  font-size: var(--fs-body);
  font-weight: var(--fw-regular);
}
.sugg small {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  display: block;
}
.sugg--result {
  border-top: 1px solid var(--c-line);
}
.imp {
  text-align: right;
  font-size: var(--fs-caption);
  font-weight: var(--fw-medium);
  letter-spacing: 0.04em;
  color: var(--c-text-2);
  border-bottom: 1px solid var(--c-line);
  padding: 8px 18px;
}
</style>
