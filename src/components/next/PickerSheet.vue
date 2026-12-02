<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Backdrop from '@/components/next/Backdrop.vue'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import Radio from '@/components/ui/Radio.vue'
import type { PickerOption } from '@/types/models'

const props = withDefaults(
  defineProps<{
    bg?: string
    title?: string
    subtitle?: string
    options?: PickerOption[]
    selected?: number
  }>(),
  {
    selected: 0,
  },
)
const selectedIndex = ref(props.selected)
</script>

<template>
  <NextScope>
    <Backdrop :bg="bg" />
    <ModalSheet :title="title" :subtitle="subtitle">
      <div class="pk group__card">
        <button
          v-for="(option, index) in options"
          :key="option.label"
          class="pk__row row"
          :class="{ 'pk__row--on': selectedIndex === index }"
          type="button"
          @click="selectedIndex = index"
        >
          <span class="pk__text">
            <span class="pk__label row__label">{{ option.label }}</span>
            <span v-if="option.hint" class="pk__hint">{{ option.hint }}</span>
          </span>
          <Radio :checked="selectedIndex === index" />
        </button>
      </div>
    </ModalSheet>
  </NextScope>
</template>

<style scoped>
.pk {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  margin-bottom: 14px;
  overflow: hidden;
}
.pk__row {
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  padding: 10px 16px;
  display: flex;
  position: relative;
}
.pk__row + .pk__row:before {
  content: '';
  background: var(--c-line);
  height: 1px;
  position: absolute;
  top: 0;
  left: 16px;
  right: 0;
}
.pk__row:active {
  background: var(--c-surface-2);
}
.pk__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.pk__label {
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.pk__row--on .pk__label {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.pk__hint {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
</style>
