<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    label?: string
    icon?: string
    size?: number
  }>(),
  {
    icon: `navigate`,
    size: 56,
  },
)
defineEmits<{ click: [] }>()
</script>

<template>
  <button class="go" type="button" @click="$emit(`click`)">
    <span class="go__disc" :style="{ width: `${size}px`, height: `${size}px` }">
      <Icon :name="icon" :size="Math.round(size * 0.42)" :stroke="2.4" />
    </span>
    <span class="go__label">{{ label }}</span>
  </button>
</template>

<style scoped>
.go {
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex-direction: column;
  flex: none;
  align-items: center;
  gap: 4px;
  padding: 0;
  display: flex;
}
.go__disc {
  background: var(--c-action);
  color: var(--c-on-action);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: flex;
}
.go:active .go__disc {
  background: var(--c-action-press);
}
.go__label {
  text-align: center;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 700;
  line-height: 14px;
}
</style>
