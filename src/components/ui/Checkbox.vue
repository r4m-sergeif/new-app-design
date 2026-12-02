<script setup lang="ts">
defineProps<{
  checked?: boolean
}>()
</script>

<template>
  <span class="checkbox" :class="{ 'checkbox--on': checked }" role="checkbox" :aria-checked="checked">
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="3.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M20 6 9 17l-5-5"></path>
    </svg>
  </span>
</template>

<style scoped>
.checkbox {
  border: 1.5px solid var(--c-line-strong);
  background: var(--c-surface);
  color: #0000;
  border-radius: var(--r-sm);
  flex: none;
  justify-content: center;
  align-items: center;
  width: 24px;
  height: 24px;
  transition:
    background-color 0.14s,
    border-color 0.14s;
  display: inline-flex;
}
.checkbox--on {
  border-color: var(--c-primary);
  background: var(--c-primary);
  color: #fff;
}
.checkbox svg {
  stroke-dasharray: 24;
  stroke-dashoffset: 24px;
  transition: stroke-dashoffset 0.22s;
}
.checkbox--on svg {
  stroke-dashoffset: 0;
}
</style>
