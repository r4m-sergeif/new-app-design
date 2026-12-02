<script setup lang="ts">
import { computed } from 'vue'

interface Bar {
  x: number
  w: number
}

const props = withDefaults(
  defineProps<{
    code?: string
    width?: number
    height?: number
    color?: string
  }>(),
  {
    width: 180,
    height: 56,
    color: `#111`,
  },
)
const bars = computed(() => {
  let seed = [...props.code].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7)
  const random = () => ((seed = (seed * 1103515245 + 12345) >>> 0) >>> 16) / 65536
  const result: Bar[] = []
  result.push(
    {
      x: 0,
      w: 2,
    },
    {
      x: 3,
      w: 1,
    },
  )
  for (let x = 6; x < 190; ) {
    const barWidth = 1 + Math.floor(random() * 3)
    result.push({
      x: x,
      w: barWidth,
    })
    x += barWidth + 1 + Math.floor(random() * 3)
  }
  result.push(
    {
      x: 196,
      w: 1,
    },
    {
      x: 198,
      w: 2,
    },
  )
  return result
})
</script>

<template>
  <svg
    class="barcode"
    :width="width"
    :height="height"
    viewBox="0 0 200 60"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <rect v-for="(bar, index) in bars" :key="index" :x="bar.x" y="0" :width="bar.w" height="60" :fill="color"></rect>
  </svg>
</template>

<style scoped>
.barcode {
  display: block;
}
</style>
