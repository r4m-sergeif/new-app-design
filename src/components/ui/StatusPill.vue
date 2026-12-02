<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    tone?: string
    icon?: string
  }>(),
  {
    tone: `neutral`,
  },
)
</script>

<template>
  <span class="pill" :class="`pill--${tone}`">
    <Icon v-if="icon" :name="icon" :size="14" :stroke="2.6" />
    <slot />
  </span>
</template>

<style scoped>
.pill {
  height: 26px;
  white-space: nowrap;
  border-radius: var(--r-sm);
  flex: none;
  align-items: center;
  gap: 5px;
  padding: 0 10px;
  display: inline-flex;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.pill--live {
  background: var(--c-primary);
  color: #fff;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.pill--done {
  background: var(--c-success);
  color: #fff;
}
.pill--failed {
  background: var(--c-danger);
  color: #fff;
}
.pill--late {
  background: var(--c-warning);
  color: #fff;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.pill--neutral {
  background: var(--c-text-1);
  color: #fff;
}
.pill--outline {
  box-shadow: inset 0 0 0 1px var(--c-line-strong);
  background: var(--c-surface);
  color: var(--c-text-1);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
</style>
