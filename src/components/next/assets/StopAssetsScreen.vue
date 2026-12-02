<script setup lang="ts">
import { computed, ref } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import ScreenHeader from '@/components/ui/ScreenHeader.vue'
import Banner from '@/components/ui/Banner.vue'
import { ASSET_INTENT_COPY, STOP_ASSETS, useDriverSession, type createDriverSession } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AssetRow from '@/components/next/assets/AssetRow.vue'
import SearchField from '@/components/ui/SearchField.vue'

type DriverSession = ReturnType<typeof createDriverSession>
type Asset = (typeof STOP_ASSETS)[number]

interface AssetGroup {
  key: string
  title: string
  icon: string
  tone: string
  items: Asset[]
}

const {
  assetActions,
  assetFlow,
  doneAssets,
  pendingAssets,
  STOP: stop,
} = useDriverSession() as DriverSession
const searchQuery = ref(``)
const matchesSearch = (asset: Asset) => {
  const query = searchQuery.value.trim().toLowerCase()
  return !query || asset.name.toLowerCase().includes(query) || asset.code.toLowerCase().includes(query)
}
const allGroups = computed<AssetGroup[]>(() => [
  ...[`drop`, `pickup`].map((intent) => ({
    key: intent,
    title: ASSET_INTENT_COPY[intent].section,
    icon: ASSET_INTENT_COPY[intent].icon,
    tone: intent === `drop` ? `primary` : `warning`,
    items: pendingAssets.value.filter((asset) => asset.intent === intent && matchesSearch(asset)),
  })),
  {
    key: `done`,
    title: `Done`,
    icon: `check`,
    tone: `success`,
    items: doneAssets.value.filter(matchesSearch),
  },
])
const visibleGroups = computed(() => allGroups.value.filter((group) => group.items.length))
const allHandled = computed(() => pendingAssets.value.length === 0)
</script>

<template>
  <div class="assets">
    <StatusBar />
    <ScreenHeader back="Destination" overline="Assets · Current destination" :title="stop.name" @back="assetActions.exit()">
      <div class="assets__progress">
        <ProgressBar class="assets__bar" :completed="doneAssets.length" :total="STOP_ASSETS.length" />
        <span class="assets__count"><b>{{ doneAssets.length }}</b> of {{ STOP_ASSETS.length }} done</span>
      </div>
    </ScreenHeader>
    <div class="assets__body">
      <SearchField v-model="searchQuery" placeholder="Find by name or label code" />
      <Banner
        v-if="allHandled && !searchQuery"
        class="assets__banner"
        tone="success"
        icon="check"
        title="All assets handled"
        text="Return to the destination to finish the visit"
      />
      <TransitionGroup name="group" tag="div" class="assets__groups">
        <section v-for="group in visibleGroups" :key="group.key" class="assets__group">
          <SectionHeader :title="group.title" :count="group.items.length" :icon="group.icon" :tone="group.tone" />
          <TransitionGroup name="row" tag="div" class="assets__rows">
            <AssetRow
              v-for="asset in group.items"
              :key="asset.id"
              :asset="asset"
              :done-at="assetFlow.done[asset.id]?.at"
              @click="assetActions.open(asset.id)"
            />
          </TransitionGroup>
        </section>
      </TransitionGroup>
      <p v-if="!visibleGroups.length" class="assets__empty">No assets match “{{ searchQuery }}”</p>
    </div>
    <footer class="assets__footer">
      <AppButton v-if="allHandled" icon="check" block @click="assetActions.exit()">Return to Destination</AppButton>
      <AppButton v-else icon="scan" block @click="assetActions.openScanner()">Scan Asset</AppButton>
    </footer>
  </div>
</template>

<style scoped>
.assets {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.assets__progress {
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  display: flex;
}
.assets__bar {
  flex: 1;
}
.assets__count {
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  flex: none;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.assets__count b {
  color: var(--c-text-1);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.assets__body {
  min-height: 0;
  padding: 20px var(--sp-gutter) 120px;
  scrollbar-width: none;
  flex: 1;
  overflow-y: auto;
}
.assets__banner {
  margin-top: 14px;
}
.assets__groups {
  flex-direction: column;
  gap: 26px;
  margin-top: 26px;
  display: flex;
}
.assets__rows {
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
  display: flex;
}
.assets__empty {
  font-size: var(--fs-small);
  text-align: center;
  color: var(--c-text-2);
  margin: 32px 0 0;
}
.assets__footer {
  padding: 28px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 34%);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.row-move,
.group-move {
  transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.row-enter-active {
  transition:
    opacity 0.28s,
    transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.row-enter-from {
  opacity: 0;
  transform: translateY(-8px);
}
.row-leave-active,
.group-leave-active {
  opacity: 0;
  position: absolute;
}
</style>
