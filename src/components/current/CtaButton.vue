<script setup lang="ts">
import CurrentIcon from '@/components/current/CurrentIcon.vue'

withDefaults(
  defineProps<{
    icon?: string
    variant?: string
    disabled?: boolean
  }>(),
  {
    variant: `cta`,
  },
)
</script>

<template>
  <button class="cta" :class="[`cta--${variant}`, { 'cta--disabled': disabled }]" type="button">
    <CurrentIcon v-if="icon" :name="icon" :size="20" />
    <span>
      <slot />
    </span>
  </button>
</template>

<style scoped>
.cta {
  width: 100%;
  height: var(--h-cta);
  border-radius: var(--r-control);
  font-family: var(--font);
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
  cursor: pointer;
  border: none;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  display: flex;
}
.cta--cta {
  background: var(--c-cta);
  color: var(--c-on-cta);
}
.cta--quiet {
  background: var(--c-surface-2);
  color: var(--c-text-1);
}
.cta--ghost {
  background: var(--c-surface);
  border: 1px solid var(--c-line);
  color: var(--c-text-1);
}
.cta--disabled {
  background: var(--c-surface-2);
  color: var(--c-text-3);
  pointer-events: none;
}
</style>
