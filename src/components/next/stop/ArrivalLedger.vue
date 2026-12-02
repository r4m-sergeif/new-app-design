<script setup lang="ts">
import { computed, ref } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { DELIVERY_TASKS } from '@/modules/data/demo-route'
import { STOP_ASSETS, useDriverSession } from '@/modules/stores/driver-session'
import TaskRow from '@/components/next/stop/TaskRow.vue'
import AssetIcon from '@/components/shared/AssetIcon.vue'
import FailSheet from '@/components/next/stop/FailSheet.vue'
import TaskSheet from '@/components/next/stop/TaskSheet.vue'
import LedgerHeader from '@/components/next/stop/LedgerHeader.vue'
import StreetFrame from '@/components/next/stop/StreetFrame.vue'
import type { DeliveryTask } from '@/modules/data/demo-route'

const { pendingAssets, actions, currentDestination, flow, requiredLeft } = useDriverSession()
const unloaded = ref(false)
const requiredTasks: DeliveryTask[] = DELIVERY_TASKS.filter((task) => task.required)
const optionalTasks: DeliveryTask[] = DELIVERY_TASKS.filter((task) => !task.required)
const dropCount = computed<number>(() => pendingAssets.value.filter((asset) => asset.intent === `drop`).length)
const pickupCount = computed<number>(() => pendingAssets.value.filter((asset) => asset.intent === `pickup`).length)
const assetsSummary = computed<string>(() =>
  pendingAssets.value.length
    ? [
        dropCount.value && `${dropCount.value} ${dropCount.value === 1 ? `drop-off` : `drop-offs`}`,
        pickupCount.value && `${pickupCount.value} ${pickupCount.value === 1 ? `pickup` : `pickups`}`,
      ]
        .filter(Boolean)
        .join(` · `)
    : `All ${STOP_ASSETS.length} handled`,
)
const activeTask = computed<DeliveryTask | undefined>(() =>
  flow.sheet?.kind === `task` ? DELIVERY_TASKS.find((task) => task.id === flow.sheet.taskId) : undefined,
)
</script>

<template>
  <div class="ar">
    <StatusBar />
    <LedgerHeader eyebrow="Arrived 9:55 AM" :title="currentDestination.street" @back="actions.back()">
      <template #right>
        <button class="ar__more" type="button" aria-label="More actions">
          <Icon name="more" :size="22" :stroke="2.4" />
        </button>
      </template>
    </LedgerHeader>
    <div class="ar__scroll">
      <StreetFrame
        v-if="designVariants.streetView === `plate`"
        class="ar__plate"
        :street="currentDestination.street"
        :hint="currentDestination.note ?? `Entrance faces the street`"
      />
      <section v-else class="card spot">
        <span class="spot__thumb" aria-label="Street view">
          <StreetView />
        </span>
        <span class="spot__text">{{ currentDestination.note ?? `Entrance faces the street` }}</span>
      </section>
      <section class="card info">
        <div class="who">
          <span class="who__main">
            <span class="who__name">{{ currentDestination.customer }}</span>
            <span class="who__ids">Order {{ currentDestination.orderId }} · Receipt {{ currentDestination.receipt }}</span>
          </span>
          <button class="who__call" type="button" aria-label="Call customer" @click="actions.call()">
            <Icon name="phone" :size="22" />
          </button>
        </div>
        <div class="who">
          <span class="who__main">
            <span class="who__name">Unload Items</span>
            <span class="who__ids">{{ unloaded ? `${currentDestination.pieces} of ${currentDestination.pieces} unloaded` : `${currentDestination.pieces} ${currentDestination.pieces === 1 ? 'piece' : 'pieces'} for this destination` }}</span>
          </span>
          <AppButton
            size="small"
            :variant="unloaded ? `secondary` : `primary`"
            :icon="unloaded ? `check` : undefined"
            @click="unloaded = !unloaded"
          >{{ unloaded ? `Unloaded` : `Unload` }}</AppButton>
        </div>
      </section>
      <section class="card tasks">
        <h2 class="tasks__title">Proof of delivery</h2>
        <TaskRow v-for="task in requiredTasks" :key="task.id" :task="task" :done="!!flow.done[task.id]" @open="actions.openTask(task.id)" />
        <p v-if="optionalTasks.length" class="tasks__cap">Optional</p>
        <TaskRow v-for="task in optionalTasks" :key="task.id" :task="task" :done="!!flow.done[task.id]" @open="actions.openTask(task.id)" />
      </section>
      <section class="card">
        <button class="assets" type="button" @click="actions.openAssets()">
          <AssetIcon kind="trailer" />
          <span class="assets__text">
            <span class="assets__title">Assets</span>
            <span class="assets__meta" :class="{ 'assets__meta--done': !pendingAssets.length }">{{ assetsSummary }}</span>
          </span>
          <Icon name="chevron-right" :size="20" class="assets__chev" />
        </button>
      </section>
    </div>
    <footer class="dock">
      <AppButton class="fail" variant="secondary" icon="box-x" block @click="actions.openFail()">Can't do</AppButton>
      <AppButton block :variant="requiredLeft === 0 ? `success` : `primary`" :disabled="requiredLeft > 0" @click="actions.complete()">{{ requiredLeft === 0 ? `Complete Destination` : `${requiredLeft} ${requiredLeft === 1 ? `Task` : `Tasks`} Left` }}</AppButton>
    </footer>
    <TaskSheet v-if="activeTask" :key="activeTask.id" :task="activeTask" />
    <FailSheet v-if="flow.sheet?.kind === `fail`" />
  </div>
</template>

<style scoped>
.ar {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.ar__more {
  border-radius: var(--r-control);
  width: 48px;
  height: 48px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  margin-right: -6px;
  padding: 0;
  display: flex;
}
.ar__scroll {
  gap: var(--sp-gap);
  min-height: 0;
  padding: 14px var(--sp-gutter) 20px;
  scrollbar-width: none;
  flex-direction: column;
  flex: 1;
  display: flex;
  overflow-y: auto;
}
.card {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  flex: none;
}
.ar__plate {
  box-shadow: var(--shadow-card);
  flex: none;
}
.spot {
  align-items: center;
  gap: 14px;
  padding: 8px 14px 8px 8px;
  display: flex;
}
.spot__thumb {
  border-radius: 8px;
  flex: none;
  width: 72px;
  height: 56px;
  overflow: hidden;
}
.spot__text {
  font-size: var(--fs-small);
  font-weight: 500;
  line-height: 21px;
}
.tasks {
  overflow: hidden;
}
.tasks__title {
  padding: 14px var(--sp-card) 10px;
  font-size: var(--fs-body);
  margin: 0;
  font-weight: 700;
  line-height: 24px;
}
.tasks :deep(.task) {
  min-height: 64px;
  padding: 10px 14px 10px var(--sp-card);
  border: none;
  border-top: 1px solid var(--c-line);
  box-shadow: none;
  border-radius: 0;
}
.tasks :deep(.task__icon) {
  width: 24px;
  height: 24px;
  color: var(--c-text-2);
  background: 0 0;
}
.tasks :deep(.task--done .task__icon) {
  color: var(--c-success);
  background: 0 0;
}
.tasks :deep(.task--required:not(.task--done) .task__meta) {
  color: var(--c-warning);
  font-weight: 600;
}
.tasks :deep(.task__meta) {
  color: var(--c-text-2);
}
.tasks__cap {
  padding: 16px var(--sp-card) 8px;
  border-top: 1px solid var(--c-line);
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin: 0;
  font-weight: 600;
  line-height: 20px;
}
.info {
  overflow: hidden;
}
.info > :deep(:not(:first-child)) {
  border-top: 1px solid var(--c-line);
}
.who {
  padding: 10px 10px 10px var(--sp-card);
  align-items: center;
  gap: 12px;
  display: flex;
}
.who__main {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.who__ids {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
}
.who__name {
  font-size: var(--fs-body);
  flex: 1;
  font-weight: 600;
  line-height: 22px;
}
.who__call {
  border: 1px solid var(--btn-2-border);
  border-radius: var(--r-control);
  background: var(--c-surface);
  width: 52px;
  height: 52px;
  color: var(--c-primary);
  cursor: pointer;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: flex;
}
.assets {
  width: 100%;
  min-height: 64px;
  padding: 10px 12px 10px var(--sp-card);
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 14px;
  display: flex;
}
.assets__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.assets__title {
  font-size: var(--fs-body);
  font-weight: 600;
  line-height: 22px;
}
.assets__meta {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-warning);
  font-weight: 600;
}
.assets__meta--done {
  color: var(--c-success);
}
.assets__chev {
  color: var(--c-text-2);
}
.dock {
  padding: 12px var(--sp-gutter) 34px;
  border-top: 1px solid var(--c-line);
  background: var(--c-surface);
  flex: none;
  gap: 10px;
  display: flex;
}
.dock .fail.btn--secondary {
  color: var(--c-danger);
}
</style>
