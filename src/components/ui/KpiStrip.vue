<script setup lang="ts">
import type { MetricItem } from '@/types/ui'

defineProps<{
  items?: MetricItem[]
  cols?: number
}>()
</script>

<template>
  <dl class="kpi" :style="{ gridTemplateColumns: `repeat(${cols ?? items.length}, 1fr)` }">
    <div v-for="item in items" :key="item.label" class="kpi__cell">
      <dt class="kpi__label">{{ item.label }}</dt>
      <dd class="kpi__value" :class="item.tone && `kpi__value--${item.tone}`">{{ item.value }}<small v-if="item.unit">{{ item.unit }}</small></dd>
    </div>
  </dl>
</template>

<style scoped>
.kpi {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  margin: 0;
  display: grid;
  overflow: hidden;
}
.kpi__cell {
  background: var(--c-surface);
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 12px 12px 11px;
  display: flex;
}
.kpi__label {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 600;
  line-height: 16px;
  overflow: hidden;
}
.kpi__value {
  font-size: var(--fs-title);
  letter-spacing: -0.01em;
  white-space: nowrap;
  margin: 0;
  font-weight: 700;
  line-height: 26px;
}
.kpi__value small {
  font-size: var(--fs-caption);
  letter-spacing: 0;
  color: var(--c-text-2);
  margin-left: 3px;
  font-weight: 600;
}
.kpi__value--success {
  color: var(--c-success);
}
.kpi__value--danger {
  color: var(--c-danger);
}
.kpi__value--primary {
  color: var(--c-primary);
}
</style>
