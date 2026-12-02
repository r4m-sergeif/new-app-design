<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import { ASSET_INTENT_COPY } from '@/modules/stores/driver-session'

defineProps<{
  intent?: string
}>()
</script>

<template>
  <span class="intent" :class="`intent--${intent}`"><Icon :name="ASSET_INTENT_COPY[intent].icon" :size="13" :stroke="2.4" /> {{ ASSET_INTENT_COPY[intent].label }}</span>
</template>

<style scoped>
.intent {
  border-radius: var(--r-md);
  height: 26px;
  font-size: var(--ts-caption-strong-size);
  white-space: nowrap;
  align-items: center;
  gap: 4px;
  padding: 0 9px 0 7px;
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  display: inline-flex;
}
.intent--drop {
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.intent--pickup {
  background: var(--c-warning-soft);
  color: color-mix(in srgb, var(--c-warning) 72%, #000);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
</style>
