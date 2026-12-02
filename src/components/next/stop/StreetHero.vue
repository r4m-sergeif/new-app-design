<script setup lang="ts">
import StreetView from '@/components/shared/StreetView.vue'

defineProps<{
  step?: string
  street?: string
  city?: string
}>()
</script>

<template>
  <div class="hero" aria-label="Street view">
    <StreetView class="hero__img" />
    <div class="hero__shade"></div>
    <header class="hero__bar">
      <slot name="left" />
      <span class="hero__step">{{ step }}</span>
      <slot name="right" />
    </header>
    <div class="hero__text">
      <slot />
      <h1 class="hero__street">{{ street }}</h1>
      <p class="hero__city">{{ city }}</p>
    </div>
  </div>
</template>

<style scoped>
.hero {
  color: #fff;
  flex: none;
  height: 292px;
  position: relative;
  overflow: hidden;
}
.hero__img {
  position: absolute;
  inset: 0;
}
.hero__shade {
  background:
    linear-gradient(#0f17298c 0%, #0f172900 34%), linear-gradient(#0f172900 30%, #0f17294d 54%, #0f1729e0 100%);
  position: absolute;
  inset: 0;
}
.hero__bar {
  top: 50px;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  justify-content: space-between;
  align-items: center;
  display: flex;
  position: absolute;
}
.hero__bar :deep(.icon-btn) {
  color: #fff;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  background: #0f172966;
  border-color: #ffffff2e;
}
.hero__step {
  font-variant-numeric: tabular-nums;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  background: #0f172966;
  border-radius: 999px;
  padding: 4px 12px;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.hero__text {
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  position: absolute;
  bottom: 40px;
}
.hero__text :deep(.hero__badge) {
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  background: #ffffff29;
  border-radius: var(--r-sm);
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  padding: 4px 10px;
  display: inline-flex;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.hero__street {
  text-shadow: 0 1px 8px #0000004d;
  margin: 0;
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
.hero__city {
  color: #ffffffd1;
  margin: 2px 0 0;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
</style>
