<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

const props = withDefaults(
  defineProps<{
    min?: number
    max?: number
    step?: number
  }>(),
  {
    min: 0,
    max: 999,
    step: 1,
  },
)
const model = defineModel<number>({
  required: true,
})
const decrease = () => (model.value = Math.max(props.min, model.value - props.step))
const increase = () => (model.value = Math.min(props.max, model.value + props.step))
</script>

<template>
  <div class="stepper">
    <button class="stepper__btn" type="button" aria-label="Decrease" :disabled="model <= min" @click="decrease">
      <Icon name="minus" :size="16" :stroke="2.6" />
    </button>
    <span class="stepper__sep"></span>
    <button class="stepper__btn" type="button" aria-label="Increase" :disabled="model >= max" @click="increase">
      <Icon name="plus" :size="16" :stroke="2.6" />
    </button>
  </div>
</template>

<style scoped>
.stepper {
  background: #7676801f;
  border-radius: var(--r-sm);
  flex: none;
  align-items: center;
  height: 32px;
  display: inline-flex;
}
.stepper__btn {
  width: 47px;
  height: 32px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: var(--r-sm);
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.stepper__btn:active:not(:disabled) {
  background: #76768029;
}
.stepper__btn:disabled {
  color: var(--c-text-3);
  cursor: default;
}
.stepper__sep {
  background: #8e8e9359;
  width: 1px;
  height: 18px;
}
</style>
