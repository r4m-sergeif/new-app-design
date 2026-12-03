<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

const props = withDefaults(
  defineProps<{
    label?: string
    placeholder?: string
    icon?: string
    type?: string
    hint?: string
  }>(),
  {
    type: `text`,
  },
)
const model = defineModel<string>({
  default: ``,
})
</script>

<template>
  <label class="field" :class="{ 'field--filled': model }">
    <Icon v-if="icon" :name="icon" :size="18" class="field__icon" />
    <span class="field__body">
      <span class="field__label">{{ label }}</span>
      <input
        class="field__input"
        :type="type"
        :placeholder="placeholder"
        v-model="model"
      />
    </span>
    <button v-if="model" class="field__clear" type="button" aria-label="Clear" @click.prevent="model = ``">
      <Icon name="close" :size="10" :stroke="3" />
    </button>
    <slot name="trailing" />
  </label>
</template>

<style scoped>
.field {
  border: 1px solid var(--c-line-strong);
  border-radius: var(--r-control);
  background: var(--c-surface);
  cursor: text;
  align-items: center;
  gap: 12px;
  min-height: 58px;
  padding: 8px 12px 8px 14px;
  transition:
    border-color 0.14s,
    box-shadow 0.14s;
  display: flex;
}
.field:focus-within {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3px var(--c-primary-soft);
}
.field__icon {
  color: var(--c-text-3);
}
.field:focus-within .field__icon {
  color: var(--c-primary);
}
.field__body {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.field__label {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.field:focus-within .field__label {
  color: var(--c-primary);
}
.field__input {
  width: 100%;
  height: 22px;
  font-family: var(--font);
  font-size: var(--fs-body);
  color: var(--c-text-1);
  background: 0 0;
  border: none;
  outline: none;
  padding: 0;
}
.field__input::placeholder {
  /* lighter than the label (--c-text-2) so a hint never reads as a value or a caption */
  color: color-mix(in srgb, var(--c-text-3) 62%, var(--c-surface));
}
.field__clear {
  color: #fff;
  cursor: pointer;
  background: #c4c7ce;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 18px;
  height: 18px;
  padding: 0;
  display: inline-flex;
}
</style>
