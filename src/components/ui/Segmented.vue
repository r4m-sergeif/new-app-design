<script setup lang="ts" generic="T extends string | number">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { SegmentOption } from '@/types/ui'

const props = defineProps<{
  options?: SegmentOption<T>[]
}>()
const model = defineModel<T>({
  required: true,
})
const activeIndex = computed(() =>
  Math.max(
    0,
    props.options.findIndex((option) => option.value === model.value),
  ),
)
const track = ref<HTMLElement>()
const items = ref<HTMLButtonElement[]>([])
const thumbStyle = ref({
  left: `2px`,
  width: `0px`,
})
const thumbReady = ref(false)
let resizeObserver: ResizeObserver | undefined
function positionThumb() {
  const item = items.value[activeIndex.value]
  const trackEl = track.value
  if (item && trackEl && trackEl.offsetWidth) {
    thumbStyle.value = {
      left: `${(item.offsetLeft / trackEl.offsetWidth) * 100}%`,
      width: `${(item.offsetWidth / trackEl.offsetWidth) * 100}%`,
    }
  }
}
onMounted(() => {
  positionThumb()
  requestAnimationFrame(() => (thumbReady.value = true))
  resizeObserver = new ResizeObserver(positionThumb)
  if (track.value) resizeObserver.observe(track.value)
})
onBeforeUnmount(() => resizeObserver?.disconnect())
watch(activeIndex, () => nextTick(positionThumb))
</script>

<template>
  <div ref="track" class="seg" role="tablist">
    <span class="seg__thumb" :class="{ 'seg__thumb--ready': thumbReady }" :style="thumbStyle"></span>
    <button
      v-for="option in options"
      :key="option.value"
      ref="items"
      class="seg__item"
      :class="{ 'seg__item--on': option.value === model }"
      type="button"
      role="tab"
      :aria-selected="option.value === model"
      @click="model = option.value"
    >
      <span class="seg__label" :data-label="option.label">{{ option.label }}</span>
      <span v-if="!(option.count === undefined)" class="seg__count">{{ option.count }}</span>
    </button>
  </div>
</template>

<style scoped>
.seg {
  background: #7676801f;
  border-radius: var(--r-md);
  height: 36px;
  padding: 2px;
  display: flex;
  position: relative;
}
.seg__thumb {
  background: var(--c-surface);
  border-radius: var(--r-sm);
  position: absolute;
  top: 2px;
  bottom: 2px;
  box-shadow:
    0 3px 8px #0000001f,
    0 3px 1px #0000000a,
    0 0 0 0.5px #0000000a;
}
.seg__thumb--ready {
  transition:
    left 0.26s cubic-bezier(0.3, 1, 0.4, 1),
    width 0.26s cubic-bezier(0.3, 1, 0.4, 1);
}
.seg__item {
  min-width: 0;
  font-family: var(--font);
  font-size: var(--fs-caption);
  white-space: nowrap;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: auto;
  justify-content: center;
  align-items: center;
  gap: 5px;
  padding: 0 8px;
  font-weight: 500;
  display: inline-flex;
  position: relative;
}
.seg__item + .seg__item:before {
  content: '';
  background: #8e8e934d;
  width: 1px;
  transition: opacity 0.2s;
  position: absolute;
  top: 9px;
  bottom: 9px;
  left: 0;
}
.seg__label {
  text-overflow: ellipsis;
  min-width: 0;
  display: block;
  overflow: hidden;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.seg__label:after {
  content: attr(data-label);
  visibility: hidden;
  height: 0;
  font-weight: 600;
  display: block;
  overflow: hidden;
}
.seg__item--on {
  font-weight: 600;
}
.seg__item--on:before,
.seg__item--on + .seg__item:before {
  opacity: 0;
}
.seg__count {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}
</style>
