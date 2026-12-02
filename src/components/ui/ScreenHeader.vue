<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { isOptionOn } from '@/options'

defineProps<{
  back?: string
  title?: string
  overline?: string
  subtitle?: string
}>()
defineEmits<{ back: [] }>()

/* Option "Back chevron ink starts at the title's left edge": the drawn chevron (not its 24px box) starts at the same x
   as the title. Measured from the glyph geometry, so it works for every icon set (Typeface may repaint the svg). */
const backButton = ref<HTMLButtonElement>()
function alignBackInk(): void {
  const svg = backButton.value?.querySelector<SVGSVGElement>(':scope > svg')
  if (!svg) return
  if (!isOptionOn('back-chevron-ink-aligned')) {
    svg.style.removeProperty('margin-left')
    return
  }
  const width = parseFloat(getComputedStyle(svg).width)
  const viewBox = svg.viewBox?.baseVal
  if (!width || !viewBox || !viewBox.width) return
  let inkLeft = Infinity
  svg.querySelectorAll<SVGGraphicsElement>('path,circle,rect,line,polyline,polygon,ellipse').forEach((shape) => {
    const box = shape.getBBox()
    if (box.width || box.height) inkLeft = Math.min(inkLeft, box.x)
  })
  if (!isFinite(inkLeft)) return
  const stroke = svg.getAttribute('stroke')
  const halfStroke = stroke && stroke !== 'none' ? (parseFloat(svg.getAttribute('stroke-width') ?? '') || 0) / 2 : 0
  const ink = Math.max(0, (inkLeft - viewBox.x - halfStroke) * (width / viewBox.width))
  svg.style.marginLeft = `${-Math.round(ink * 100) / 100}px`
}
let observer: MutationObserver | undefined
onMounted(() => {
  alignBackInk()
  if (backButton.value) {
    observer = new MutationObserver(() => alignBackInk())
    observer.observe(backButton.value, { childList: true, subtree: true, attributes: true, attributeFilter: ['viewBox', 'd'] })
  }
})
onBeforeUnmount(() => observer?.disconnect())
watch(() => isOptionOn('back-chevron-ink-aligned'), alignBackInk)
</script>

<template>
  <header class="screen-header">
    <button ref="backButton" class="screen-header__back" type="button" @click="$emit(`back`)"><Icon name="chevron-left" :size="20" :stroke="2.4" /> {{ back }}</button>
    <p v-if="overline" class="screen-header__overline">{{ overline }}</p>
    <h1 class="screen-header__title">{{ title }}</h1>
    <p v-if="subtitle" class="screen-header__subtitle">{{ subtitle }}</p>
    <slot />
  </header>
</template>

<style scoped>
.screen-header {
  padding: 58px var(--sp-gutter) 0;
}
.screen-header__back {
  height: 36px;
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: var(--r-md);
  align-items: center;
  gap: 2px;
  margin-left: -8px;
  padding: 0 10px 0 4px;
  display: inline-flex;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.screen-header__back:active {
  background: var(--c-primary-soft);
}
.screen-header__overline {
  color: var(--c-text-2);
  margin: 10px 0 0;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.screen-header__title {
  margin: 2px 0 0;
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
.screen-header__overline + .screen-header__title {
  margin-top: 0;
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
.screen-header__subtitle {
  color: var(--c-text-2);
  margin: 4px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
</style>
