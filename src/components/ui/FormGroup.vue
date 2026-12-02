<script setup lang="ts">
defineProps<{
  title?: string
  footer?: string
}>()
</script>

<template>
  <section class="group">
    <h3 v-if="title" class="group__title">{{ title }}</h3>
    <div class="group__card">
      <slot />
    </div>
    <p v-if="footer" class="group__footer">{{ footer }}</p>
  </section>
</template>

<style scoped>
.group__title {
  color: var(--c-text-1);
  margin: 0 0 8px;
  font-family: var(--ts-overline-family);
  font-size: var(--ts-overline-size);
  font-weight: var(--ts-overline-weight);
  line-height: var(--ts-overline-lh);
  letter-spacing: var(--ts-overline-ls);
  text-transform: var(--ts-overline-tt);
}
.group__card {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}
.group__footer {
  color: var(--c-text-2);
  margin: 8px 0 0;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
</style>
