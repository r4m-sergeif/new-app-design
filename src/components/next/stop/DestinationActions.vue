<script setup lang="ts">
import { computed, ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import DestinationInfo from '@/components/next/stop/DestinationInfo.vue'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import ActionRow from '@/components/ui/ActionRow.vue'
import DriverDestinations from '@/components/next/route/DriverDestinations.vue'
import DestinationScreen from '@/components/next/stop/DestinationScreen.vue'

const props = withDefaults(
  defineProps<{
    index?: number
    classic?: boolean
  }>(),
  {
    index: 3,
    classic: false,
  },
)
const emit = defineEmits<{
  action: [action: string]
}>()
const destination = computed(() => demoDestinations[props.index] ?? demoDestinations[0])
const menuOpen = ref(true)
const infoOpen = ref(false)
function selectAction(action: string) {
  emit(`action`, action)
  menuOpen.value = false
  if (action === `info`) infoOpen.value = true
}
</script>

<template>
  <NextScope>
    <DriverDestinations v-if="classic" classic />
    <DestinationScreen v-else :index="index" @more="menuOpen = true" />
    <ModalSheet v-if="menuOpen" :title="destination.street" :subtitle="`${destination.city} · ${destination.customer}`" @close="menuOpen = false">
      <div class="main">
        <AppButton icon="navigate" block @click="selectAction(`navigate`)">Navigate</AppButton>
        <AppButton variant="secondary" icon="flag" block @click="selectAction(`arrived`)">Arrived</AppButton>
      </div>
      <div class="group">
        <ActionRow
          icon="info"
          label="Destination Info"
          hint="Order, receipt and contact"
          tone="primary"
          chevron
          @click="selectAction(`info`)"
        />
        <ActionRow
          icon="share"
          label="Share ETA"
          :hint="`Text the arrival time to ${destination.customer}`"
          tone="primary"
          @click="selectAction(`share`)"
        />
        <ActionRow
          icon="note"
          label="Add Note"
          hint="Visible to dispatch and reports"
          tone="primary"
          @click="selectAction(`notes`)"
        />
        <ActionRow
          icon="scan"
          label="Scan Label Code"
          hint="Match a package by its label"
          tone="primary"
          chevron
          @click="selectAction(`scan`)"
        />
      </div>
    </ModalSheet>
    <DestinationInfo v-if="infoOpen" class="info" :index="index" @close="infoOpen = false" />
  </NextScope>
</template>

<style scoped>
.info {
  z-index: 80;
}
.main {
  gap: 10px;
  margin-bottom: 18px;
  display: flex;
}
.group {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  margin-bottom: 14px;
  overflow: hidden;
}
</style>
