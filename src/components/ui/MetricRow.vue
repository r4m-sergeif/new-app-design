<script setup lang="ts">
import type { MetricItem } from '@/types/ui'

defineProps<{
  items?: MetricItem[]
}>()
</script>

<template>
  <dl class="metrics">
    <div v-for="item in items" :key="item.label" class="metrics__item">
      <dt class="metrics__label">{{ item.label }}</dt>
      <dd class="metrics__value" :class="item.tone && `metrics__value--${item.tone}`">{{ item.value }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.metrics {
  grid-auto-columns: minmax(max-content, 1fr);
  grid-auto-flow: column;
  gap: 12px;
  margin: 0;
  display: grid;
}
.metrics__item {
  min-width: 0;
}
.metrics__label {
  color: var(--c-text-3);
  font-family: var(--ts-overline-family);
  font-size: var(--ts-overline-size);
  font-weight: var(--ts-overline-weight);
  line-height: var(--ts-overline-lh);
  letter-spacing: var(--ts-overline-ls);
  text-transform: var(--ts-overline-tt);
}
.metrics__value {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  margin: 2px 0 0;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.metrics__value--success {
  color: color-mix(in srgb, var(--c-success) 72%, #000);
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.metrics__value--danger {
  color: var(--c-danger);
}
.metrics__value--warning {
  color: var(--c-warning);
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
</style>
