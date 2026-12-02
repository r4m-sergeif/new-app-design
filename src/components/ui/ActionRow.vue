<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    label?: string
    hint?: string
    icon?: string
    tone?: string
    chevron?: boolean
  }>(),
  {
    tone: `neutral`,
    chevron: false,
  },
)
defineEmits<{ click: [] }>()
</script>

<template>
  <button class="action" :class="`action--${tone}`" type="button" @click="$emit(`click`)">
    <span class="action__icon">
      <Icon :name="icon" :size="20" />
    </span>
    <span class="action__text">
      <span class="action__label">{{ label }}</span>
      <span v-if="hint" class="action__hint">{{ hint }}</span>
    </span>
    <Icon v-if="chevron" name="chevron-right" :size="18" class="action__chev" />
  </button>
</template>

<style scoped>
.action {
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 14px;
  width: 100%;
  min-height: 64px;
  padding: 10px 16px;
  display: flex;
}
.action + .action {
  border-top: 1px solid var(--c-line);
}
.action:active {
  background: var(--c-surface-2);
}
.action__icon {
  background: var(--c-surface-2);
  width: 40px;
  height: 40px;
  color: var(--c-text-1);
  border-radius: 12px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.action--primary .action__icon {
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.action--danger .action__icon {
  background: var(--c-danger-soft);
  color: var(--c-danger);
}
.action__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.action__label {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.action--danger .action__label {
  color: var(--c-danger);
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.action__hint {
  color: var(--c-text-3);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.action__chev {
  color: var(--c-text-3);
}
</style>
