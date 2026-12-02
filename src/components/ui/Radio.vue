<script setup lang="ts">
defineProps<{
  checked?: boolean
}>()
</script>

<template>
  <span class="radio" :class="{ 'radio--on': checked }" role="radio" :aria-checked="checked">
    <span class="radio__dot"></span>
  </span>
</template>

<style scoped>
.radio {
  border: 1.5px solid var(--c-line-strong);
  background: var(--c-surface);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 22px;
  height: 22px;
  transition:
    border-color 0.16s,
    background-color 0.16s;
  display: inline-flex;
}
.radio--on {
  border-color: var(--c-primary);
  background: var(--c-primary);
}
.radio__dot {
  background: var(--c-surface);
  border-radius: 50%;
  width: 8px;
  height: 8px;
  transition: transform 0.2s cubic-bezier(0.3, 1.5, 0.5, 1);
  transform: scale(0);
}
.radio--on .radio__dot {
  transform: scale(1);
}
</style>
