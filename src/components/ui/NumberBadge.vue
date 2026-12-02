<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    value?: string | number
    status?: string
    large?: boolean
  }>(),
  {
    status: `pending`,
    large: false,
  },
)
</script>

<template>
  <span class="badge" :class="[`badge--${status}`, { 'badge--large': large }]">
    <Icon v-if="status === `completed`" name="check" :size="large ? 18 : 14" :stroke="2.8" />
    <Icon v-else-if="status === `failed`" name="close" :size="large ? 18 : 14" :stroke="2.8" />
    <span v-else-if="value === ``" class="badge__dot"></span>
    <template v-else>{{ value }}</template>
  </span>
</template>

<style scoped>
.badge {
  border-radius: var(--r-pin);
  background: var(--c-primary);
  color: #fff;
  font-variant-numeric: tabular-nums;
  flex: none;
  justify-content: center;
  align-items: center;
  min-width: 24px;
  height: 24px;
  padding: 0 5px;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
}
.badge--large {
  min-width: 36px;
  height: 36px;
  font-size: 17px;
}
.badge--completed {
  background: var(--c-success);
}
.badge--failed {
  background: var(--c-danger);
}
.badge__dot {
  background: currentColor;
  border-radius: 50%;
  width: 8px;
  height: 8px;
}
.badge--large .badge__dot {
  width: 12px;
  height: 12px;
}
</style>
