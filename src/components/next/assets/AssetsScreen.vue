<script setup lang="ts">
import { computed, type Component } from 'vue'
import Toast from '@/components/ui/Toast.vue'
import { useDriverSession, type createDriverSession } from '@/modules/stores/driver-session'
import AssetDetailScreen from '@/components/next/assets/AssetDetailScreen.vue'
import ScannerScreen from '@/components/next/assets/ScannerScreen.vue'
import StopAssetsScreen from '@/components/next/assets/StopAssetsScreen.vue'

type DriverSession = ReturnType<typeof createDriverSession>

const { assetActions, assetFlow } = useDriverSession() as DriverSession
const screens: Record<string, Component> = {
  list: StopAssetsScreen,
  detail: AssetDetailScreen,
  scanner: ScannerScreen,
}
const currentScreen = computed(() => screens[assetFlow.screen])
const screenKey = computed(() => (assetFlow.screen === `detail` ? `detail-${assetFlow.selected}` : assetFlow.screen))
</script>

<template>
  <div class="assets-host">
    <Transition name="asset-screen" mode="out-in">
      <component :is="currentScreen" :key="screenKey" />
    </Transition>
    <div v-if="assetFlow.toast" class="assets-host__toast">
      <Toast :text="assetFlow.toast.text" :action="assetFlow.toast.undo ? `Undo` : undefined" @action="assetActions.undo()" />
    </div>
  </div>
</template>

<style scoped>
.assets-host {
  position: absolute;
  inset: 0;
}
.assets-host__toast {
  z-index: 70;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  position: absolute;
  bottom: 120px;
}
.asset-screen-enter-active,
.asset-screen-leave-active {
  transition:
    opacity 0.16s,
    transform 0.16s;
}
.asset-screen-enter-from {
  opacity: 0;
  transform: translate(12px);
}
.asset-screen-leave-to {
  opacity: 0;
  transform: translate(-12px);
}
</style>
