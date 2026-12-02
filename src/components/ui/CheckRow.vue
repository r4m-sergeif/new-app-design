<script setup lang="ts">
import Checkbox from '@/components/ui/Checkbox.vue'

defineProps<{
  label?: string
  checked?: boolean
  value?: string | number
}>()
defineEmits<{ toggle: [] }>()
</script>

<template>
  <button class="check-row" type="button" @click="$emit(`toggle`)">
    <Checkbox :checked="checked" />
    <span class="check-row__label">{{ label }}</span>
    <span v-if="value" class="check-row__value">{{ value }}</span>
  </button>
</template>

<style scoped>
.check-row {
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 52px;
  padding: 0;
  display: flex;
}
.check-row + .check-row {
  border-top: 1px solid var(--c-line);
}
.check-row__label {
  flex: 1;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.check-row__value {
  color: var(--c-text-2);
  font-family: var(--ts-mono-family);
  font-size: var(--ts-mono-size);
  font-weight: var(--ts-mono-weight);
  line-height: var(--ts-mono-lh);
  letter-spacing: var(--ts-mono-ls);
  text-transform: var(--ts-mono-tt);
}
</style>
