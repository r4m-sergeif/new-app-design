<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    eyebrow?: string
    title?: string
    subtitle?: string
    back?: boolean
    size?: string
  }>(),
  {
    back: true,
    size: `bar`,
  },
)
defineEmits<{
  back: []
}>()
</script>

<template>
  <header class="lh" :class="`lh--${size}`">
    <div class="lh__row">
      <button v-if="back" class="lh__back" type="button" aria-label="Back" @click="$emit(`back`)">
        <Icon name="chevron-left" :size="24" :stroke="2.4" />
      </button>
      <div class="lh__text">
        <span v-if="eyebrow" class="lh__eyebrow">{{ eyebrow }}</span>
        <h1 class="lh__title">{{ title }}</h1>
        <span v-if="subtitle" class="lh__sub">{{ subtitle }}</span>
      </div>
      <div class="lh__right">
        <slot name="right" />
      </div>
    </div>
    <slot />
  </header>
</template>

<style scoped>
.lh {
  padding: 54px var(--sp-gutter) 12px;
  background: var(--c-surface);
  flex: none;
}
.lh__row {
  align-items: center;
  gap: 12px;
  min-height: 48px;
  display: flex;
}
.lh__back {
  border-radius: var(--r-control);
  width: 48px;
  height: 48px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: none;
  justify-content: center;
  align-items: center;
  margin-left: -6px;
  padding: 0;
  display: flex;
}
.lh__back:active {
  background: var(--c-surface-2);
}
.lh__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.lh__eyebrow {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 600;
  line-height: 16px;
  overflow: hidden;
}
.lh__title {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  letter-spacing: var(--ls-title);
  white-space: nowrap;
  text-overflow: ellipsis;
  margin: 0;
  font-weight: 700;
  overflow: hidden;
}
.lh--page .lh__title {
  letter-spacing: -0.02em;
  font-size: 30px;
  line-height: 36px;
}
.lh__right {
  flex: none;
  gap: 8px;
  display: flex;
}
.lh__sub {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  display: block;
}
</style>
