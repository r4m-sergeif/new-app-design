<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    variant?: string
    icon?: string
    block?: boolean
    disabled?: boolean
    size?: string
  }>(),
  {
    variant: `primary`,
    size: `regular`,
  },
)
defineEmits<{ click: [] }>()
</script>

<template>
  <button
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block }]"
    type="button"
    :disabled="disabled"
    @click="$emit(`click`)"
  >
    <Icon v-if="icon" :name="icon" :size="size === `small` ? 16 : 20" />
    <span class="btn__label">
      <slot />
    </span>
  </button>
</template>

<style scoped>
.btn {
  min-width: 0;
  height: var(--h-button);
  min-height: var(--h-button);
  border-radius: var(--r-control);
  font-family: var(--font);
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  font-weight: var(--fw-strong);
  white-space: nowrap;
  cursor: pointer;
  border: 1px solid #0000;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  transition:
    background-color 0.12s,
    transform 0.12s,
    opacity 0.12s;
  display: inline-flex;
}
.btn:active:not(:disabled) {
  transform: scale(0.98);
}
.btn--small {
  height: 44px;
  min-height: 44px;
  font-size: var(--fs-small);
  gap: 6px;
  padding: 0 12px;
}
.btn:not(.btn--block) {
  flex-shrink: 0;
}
.btn--block {
  flex: 1 1 0;
  width: 100%;
  padding: 0 12px;
  display: flex;
}
.btn__label {
  text-overflow: ellipsis;
  overflow: hidden;
}
.btn--primary {
  background: var(--c-action);
  box-shadow: var(--shadow-action);
  color: var(--c-on-action);
}
.btn--primary:active:not(:disabled) {
  background: var(--c-action-press);
}
.btn--success {
  background: var(--c-success);
  color: #fff;
}
.btn--danger {
  background: var(--c-danger);
  color: #fff;
}
.btn--secondary {
  background: var(--btn-2-bg);
  border-color: var(--btn-2-border);
  color: var(--btn-2-ink);
  box-shadow: 0 1px 2px #00000008;
}
.btn--quiet {
  color: var(--c-primary);
  background: 0 0;
  padding: 0 8px;
}
.btn:disabled {
  cursor: default;
}
.btn--primary:disabled,
.btn--danger:disabled,
.btn--success:disabled {
  box-shadow: none;
  background: var(--c-surface-2);
  border-color: var(--c-line);
  color: var(--c-text-3);
}
.btn--secondary:disabled {
  color: var(--c-text-3);
}
.btn__label {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.btn--small .btn__label {
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
</style>
