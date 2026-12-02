<script setup lang="ts">
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
</script>

<template>
  <NextScope>
    <div class="sc">
      <StatusBar dark />
      <div class="sc__top">
        <IconButton icon="close" label="Close" dark />
        <span class="sc__mode"><Icon name="scan" :size="16" /> Manual </span>
        <IconButton icon="flash-off" label="Flashlight" dark />
      </div>
      <div class="sc__scene">
        <div class="sc__parcel">
          <p class="sc__to">SHIP TO</p>
          <p class="sc__addr">Empire State Building<br />350 5th Ave<br />New York, NY 10118</p>
          <span class="sc__bars"></span>
        </div>
        <div class="sc__frame">
          <span></span>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
      <div class="sc__panel">
        <p class="sc__title">Point at the address</p>
        <p class="sc__hint">Fit the label inside the frame, then tap capture. Works with printed and handwritten labels.</p>
        <div class="sc__actions">
          <button class="sc__side" type="button">
            <Icon name="keyboard" :size="22" />
            <span>Type</span>
          </button>
          <button class="sc__shutter" type="button" aria-label="Capture"></button>
          <button class="sc__side" type="button">
            <Icon name="image" :size="22" />
            <span>Photo</span>
          </button>
        </div>
      </div>
    </div>
  </NextScope>
</template>

<style scoped>
.sc {
  color: #fff;
  background: radial-gradient(120% 70% at 50% 40%, #4a4f57 0%, #1d2025 70%);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.sc__top {
  justify-content: space-between;
  align-items: center;
  padding: 50px 16px 0;
  display: flex;
}
.sc__top :deep(.icon-btn) {
  color: #fff !important;
  box-shadow: none !important;
  background: #00000073 !important;
  border-color: #0000 !important;
}
.sc__mode {
  height: 32px;
  background: #00000073;
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  display: inline-flex;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.sc__scene {
  flex: 1;
  justify-content: center;
  align-items: center;
  display: flex;
  position: relative;
}
.sc__parcel {
  color: #2b2b2b;
  background: var(--c-success-soft);
  border-radius: var(--r-sm);
  width: 250px;
  padding: 18px 20px;
  transform: rotate(-4deg);
  box-shadow: var(--shadow-lift);
}
.sc__to {
  color: var(--c-text-3);
  margin: 0 0 6px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.sc__addr {
  margin: 0;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.sc__bars {
  background: repeating-linear-gradient(90deg, #2b2b2b 0 2px, #0000 2px 4px, #2b2b2b 4px 7px, #0000 7px 9px);
  height: 26px;
  margin-top: 14px;
  display: block;
}
.sc__frame {
  width: 300px;
  height: 200px;
  position: absolute;
}
.sc__frame span {
  border: 4px solid var(--c-action);
  width: 34px;
  height: 34px;
  position: absolute;
}
.sc__frame span:first-child {
  border-bottom: none;
  border-right: none;
  border-radius: var(--r-md) 0 0 0;
  top: 0;
  left: 0;
}
.sc__frame span:nth-child(2) {
  border-bottom: none;
  border-left: none;
  border-radius: 0 var(--r-md) 0 0;
  top: 0;
  right: 0;
}
.sc__frame span:nth-child(3) {
  border-top: none;
  border-right: none;
  border-radius: 0 0 0 var(--r-md);
  bottom: 0;
  left: 0;
}
.sc__frame span:nth-child(4) {
  border-top: none;
  border-left: none;
  border-radius: 0 0 var(--r-md) 0;
  bottom: 0;
  right: 0;
}
.sc__panel {
  padding: 22px var(--sp-gutter) 44px;
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  background: #0a0c10d1;
}
.sc__title {
  margin: 0;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.sc__hint {
  color: #ffffffb3;
  margin: 4px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.sc__actions {
  justify-content: space-between;
  align-items: center;
  margin-top: 22px;
  padding: 0 18px;
  display: flex;
}
.sc__side {
  width: 64px;
  font-size: var(--fs-caption);
  color: #fff;
  cursor: pointer;
  background: 0 0;
  border: none;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  display: flex;
}
.sc__shutter {
  cursor: pointer;
  background: var(--c-surface);
  border: 5px solid var(--c-surface);
  border-radius: 50%;
  width: 74px;
  height: 74px;
  box-shadow:
    0 0 0 4px #fff3,
    inset 0 0 0 3px #00000059;
}
.sc__side > span {
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.sc__addr {
  color: var(--c-text-1);
}
</style>
