<script lang="ts">
const ITEM_HEIGHT = 44
</script>

<script setup lang="ts" generic="T extends string | number">
import { onMounted, ref, watch } from 'vue'

const props = defineProps<{
  options?: T[]
  label?: string
  unit?: string
}>()
const model = defineModel<T>({
  required: true,
})
const scroller = ref<HTMLElement>()
let settleTimer: ReturnType<typeof setTimeout> | undefined
function scrollToSelected(smooth = false) {
  const index = props.options.indexOf(model.value)
  if (scroller.value && index >= 0) {
    scroller.value.scrollTo({
      top: index * ITEM_HEIGHT,
      behavior: smooth ? `smooth` : `auto`,
    })
  }
}
function onScroll() {
  clearTimeout(settleTimer)
  settleTimer = setTimeout(() => {
    if (!scroller.value) return
    const index = Math.min(props.options.length - 1, Math.max(0, Math.round(scroller.value.scrollTop / ITEM_HEIGHT)))
    model.value = props.options[index]
  }, 80)
}
onMounted(() => scrollToSelected())
watch(model, () => {
  const index = props.options.indexOf(model.value)
  if (scroller.value && Math.round(scroller.value.scrollTop / ITEM_HEIGHT) !== index) scrollToSelected(true)
})
</script>

<template>
  <div class="wheel" role="listbox" :aria-label="label">
    <div ref="scroller" class="wheel__scroll" @scroll="onScroll">
      <button
        v-for="option in options"
        :key="option"
        class="wheel__item"
        :class="{ 'wheel__item--on': option === model }"
        type="button"
        role="option"
        :aria-selected="option === model"
        @click="model = option"
      >{{ option }}<small v-if="unit">{{ unit }}</small></button>
    </div>
  </div>
</template>

<style scoped>
.wheel {
  flex: 1;
  min-width: 0;
  height: 220px;
  position: relative;
  -webkit-mask-image: linear-gradient(#0000, #000 32% 68%, #0000);
  mask-image: linear-gradient(#0000, #000 32% 68%, #0000);
}
.wheel__scroll {
  scroll-snap-type: y mandatory;
  scrollbar-width: none;
  box-sizing: border-box;
  height: 100%;
  padding: 88px 0;
  overflow-y: auto;
}
.wheel__item {
  width: 100%;
  height: 44px;
  font-variant-numeric: tabular-nums;
  color: var(--c-text-3);
  scroll-snap-align: center;
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  gap: 4px;
  padding: 0;
  display: flex;
  font-family: var(--ts-body-xl-family);
  font-size: var(--ts-body-xl-size);
  font-weight: var(--ts-body-xl-weight);
  line-height: var(--ts-body-xl-lh);
  letter-spacing: var(--ts-body-xl-ls);
  text-transform: var(--ts-body-xl-tt);
}
.wheel__item small {
  font-size: var(--ts-body-size);
}
.wheel__item--on {
  color: var(--c-text-1);
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.wheel__item small {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.wheel__item--on small {
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
</style>
