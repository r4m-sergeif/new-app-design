<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    label?: string
    hint?: string
    value?: string | number
    icon?: string
    chevron?: boolean
    disabled?: boolean
  }>(),
  {
    chevron: false,
    disabled: false,
  },
)
defineEmits<{ click: [] }>()
</script>

<template>
  <div class="row" :class="{ 'row--link': chevron, 'row--disabled': disabled }" @click="$emit(`click`)">
    <span v-if="icon" class="row__icon">
      <Icon :name="icon" :size="18" />
    </span>
    <span class="row__text">
      <span class="row__label">{{ label }}</span>
      <span v-if="hint" class="row__hint">{{ hint }}</span>
    </span>
    <span v-if="value" class="row__value">{{ value }}</span>
    <slot />
    <Icon v-if="chevron" name="chevron-right" :size="16" class="row__chev" />
  </div>
</template>

<style scoped>
.row {
  align-items: center;
  gap: 12px;
  min-height: 52px;
  padding: 10px 16px;
  display: flex;
  position: relative;
}
.row + .row:before {
  content: '';
  background: var(--c-line);
  height: 1px;
  position: absolute;
  top: 0;
  left: 16px;
  right: 0;
}
.row--link {
  cursor: pointer;
}
.row--link:active {
  background: var(--c-surface-2);
}
.row--disabled .row__text,
.row--disabled .row__value {
  opacity: 0.45;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.row__icon {
  background: var(--c-primary-soft);
  width: 30px;
  height: 30px;
  color: var(--c-primary);
  border-radius: 8px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.row__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.row__label {
  font-size: var(--ts-body-l-size);
  line-height: var(--ts-body-l-lh);
  font-weight: var(--ts-body-l-weight);
}
.row__hint {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.row__value {
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  flex: none;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.row__chev {
  color: var(--c-text-3);
  flex: none;
}
</style>
