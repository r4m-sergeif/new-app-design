<script setup lang="ts">
defineProps<{
  title?: string
}>()
</script>

<template>
  <div class="none">
    <p class="none__title">{{ title ?? `Not in the Current App` }}</p>
    <p class="none__text">This screen exists only in the R4M Next redesign. Switch Design to see it.</p>
  </div>
</template>

<style scoped>
.none {
  background: repeating-linear-gradient(135deg, var(--c-bg) 0 14px, var(--c-surface-2) 14px 28px);
  text-align: center;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 32px;
  display: flex;
  position: absolute;
  inset: 0;
}
.none__title {
  font-size: var(--fs-title);
  font-weight: var(--fw-bold);
  color: var(--c-text-1);
  margin: 0;
}
.none__text {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin: 0;
  line-height: 20px;
}
</style>
