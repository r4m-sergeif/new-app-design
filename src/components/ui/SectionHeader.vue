<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    title?: string
    count?: string | number
    icon?: string
    tone?: string
  }>(),
  {
    tone: `neutral`,
  },
)
</script>

<template>
  <h3 class="section">
    <span v-if="icon" class="section__icon" :class="`section__icon--${tone}`">
      <Icon :name="icon" :size="18" :stroke="2.2" />
    </span>
    <span class="section__title">{{ title }}</span>
    <span v-if="!(count === undefined)" class="section__count">{{ count }}</span>
  </h3>
</template>

<style scoped>
.section {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-1);
  align-items: center;
  gap: 8px;
  margin: 0;
  font-weight: 700;
  display: flex;
}
.section__icon {
  flex: none;
  display: inline-flex;
}
.section__icon--primary {
  color: var(--c-primary);
}
.section__icon--warning {
  color: color-mix(in srgb, var(--c-warning) 72%, #000);
}
.section__icon--success {
  color: color-mix(in srgb, var(--c-success) 70%, #000);
}
.section__icon--neutral {
  color: var(--c-text-2);
}
.section__count {
  background: var(--c-surface-2);
  min-width: 22px;
  height: 22px;
  text-align: center;
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  border-radius: 11px;
  padding: 0 7px;
  font-family: var(--ts-overline-family);
  font-size: var(--ts-overline-size);
  font-weight: var(--ts-overline-weight);
  line-height: var(--ts-overline-lh);
  letter-spacing: var(--ts-overline-ls);
  text-transform: var(--ts-overline-tt);
}
</style>
