<script setup lang="ts">
withDefaults(
  defineProps<{
    selected?: boolean
  }>(),
  {
    selected: false,
  },
)
defineEmits<{ click: [] }>()
</script>

<template>
  <button
    class="chip"
    :class="{ 'chip--selected': selected }"
    type="button"
    :aria-pressed="selected"
    @click="$emit(`click`)"
  >
    <slot />
  </button>
</template>

<style scoped>
.chip {
  height: var(--h-chip);
  border: 1px solid var(--c-line);
  background: var(--c-surface);
  font-family: var(--font);
  font-size: var(--fs-small);
  font-weight: var(--fw-medium);
  color: var(--c-text-1);
  white-space: nowrap;
  cursor: pointer;
  border-radius: 999px;
  align-items: center;
  padding: 0 14px;
  display: inline-flex;
}
.chip--selected {
  border-color: var(--c-primary);
  background: var(--c-primary);
  box-shadow: 0 6px 14px color-mix(in srgb, var(--c-primary) 28%, transparent);
  color: #fff;
}
</style>
