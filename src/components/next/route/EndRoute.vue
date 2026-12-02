<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import DriverApp from '@/components/next/DriverApp.vue'
import EndRouteSheet from '@/components/next/route/EndRouteSheet.vue'

withDefaults(
  defineProps<{
    visited?: number
    failed?: number
  }>(),
  {
    visited: 3,
    failed: 0,
  },
)
const emit = defineEmits<{
  end: []
  keep: []
}>()
const sheetOpen = ref(true)
function onKeep() {
  emit(`keep`)
  sheetOpen.value = false
}
function onEnd() {
  emit(`end`)
  sheetOpen.value = false
}
</script>

<template>
  <NextScope>
    <DriverApp jump="next" />
    <EndRouteSheet v-if="sheetOpen" :visited="visited" :failed="failed" @keep="onKeep" @end="onEnd" />
  </NextScope>
</template>
