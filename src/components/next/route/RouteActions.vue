<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import RouteActionsSheet from '@/components/next/route/RouteActionsSheet.vue'
import DriverApp from '@/components/next/DriverApp.vue'

withDefaults(
  defineProps<{
    state?: string
  }>(),
  {
    state: `started`,
  },
)
const emit = defineEmits<{
  action: [id: string]
}>()
const sheetOpen = ref(true)
function onPick(id: string) {
  emit(`action`, id)
  sheetOpen.value = false
}
</script>

<template>
  <NextScope>
    <DriverApp v-if="state === `ended`" jump="summary-early" />
    <DriverApp v-else-if="state === `planned`" jump="overview" />
    <DriverApp v-else jump="next" />
    <RouteActionsSheet v-if="sheetOpen" :state="state" @pick="onPick" @close="sheetOpen = false" />
  </NextScope>
</template>
