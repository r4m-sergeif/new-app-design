<script setup lang="ts">
import { computed, ref } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { DELIVERY_TASKS } from '@/modules/data/demo-route'
import { STOP_ASSETS, useDriverSession } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import StreetHero from '@/components/next/stop/StreetHero.vue'
import StreetPlate from '@/components/next/stop/StreetPlate.vue'
import TaskRow from '@/components/next/stop/TaskRow.vue'
import AssetIcon from '@/components/shared/AssetIcon.vue'
import FailSheet from '@/components/next/stop/FailSheet.vue'
import TaskSheet from '@/components/next/stop/TaskSheet.vue'
import ArrivalLedger from '@/components/next/stop/ArrivalLedger.vue'
import type { DeliveryTask } from '@/modules/data/demo-route'

const {
  doneAssets,
  pendingAssets,
  actions,
  currentDestination,
  flow,
  requiredLeft,
} = useDriverSession()
const unloaded = ref(false)
const requiredTasks: DeliveryTask[] = DELIVERY_TASKS.filter((task) => task.required)
const optionalTasks: DeliveryTask[] = DELIVERY_TASKS.filter((task) => !task.required)
const requiredDoneCount = computed<number>(() => requiredTasks.filter((task) => flow.done[task.id]).length)
const dropCount = computed<number>(() => pendingAssets.value.filter((asset) => asset.intent === `drop`).length)
const pickupCount = computed<number>(() => pendingAssets.value.filter((asset) => asset.intent === `pickup`).length)
const assetsSummary = computed<string>(() =>
  pendingAssets.value.length
    ? [
        dropCount.value && `${dropCount.value}\u00a0${dropCount.value === 1 ? `drop-off` : `drop-offs`}`,
        pickupCount.value && `${pickupCount.value}\u00a0${pickupCount.value === 1 ? `pickup` : `pickups`}`,
      ]
        .filter(Boolean)
        .join(` · `)
    : `All ${STOP_ASSETS.length} handled`,
)
const isHero = computed<boolean>(() => designVariants.value.streetView === `hero`)
const isPlate = computed<boolean>(() => designVariants.value.streetView === `plate`)
const activeTask = computed<DeliveryTask | undefined>(() =>
  flow.sheet?.kind === `task` ? DELIVERY_TASKS.find((task) => task.id === flow.sheet.taskId) : undefined,
)
</script>

<template>
  <ArrivalLedger v-if="designVariants.status === `ledger`" />
  <div v-else class="arrival" :class="{ 'arrival--hero': isHero, 'arrival--plate': isPlate }">
    <StatusBar />
    <StreetHero v-if="isHero" step="At the door" :street="currentDestination.street" :city="currentDestination.city">
      <template #left>
        <IconButton icon="chevron-left" label="Back to navigation" @click="actions.back()" />
      </template>
      <template #right>
        <IconButton icon="more" label="More actions" />
      </template>
      <template #default>
        <span class="hero__badge hero__badge--arrived"><Icon name="flag" :size="14" />Arrived 9:55 AM</span>
      </template>
    </StreetHero>
    <StreetPlate v-else-if="isPlate" tag="At door" :street="currentDestination.street" :city="currentDestination.city">
      <template #left>
        <IconButton icon="chevron-left" label="Back to navigation" @click="actions.back()" />
      </template>
      <template #right>
        <IconButton icon="more" label="More actions" />
      </template>
      <template #default>
        <span class="plate-tag plate-tag--arrived"><Icon name="flag" :size="16" />Arrived 9:55</span>
      </template>
    </StreetPlate>
    <div v-else-if="designVariants.status === `tile`" class="hx-top hx-top--static">
      <button class="hx-mod hx-btn" type="button" aria-label="Back to navigation" @click="actions.back()">
        <Icon name="chevron-left" :size="22" :stroke="2.4" />
      </button>
      <div class="hx-mod hx-tile">
        <Icon name="flag" :size="20" :stroke="2.4" />
        <small>9:55</small>
      </div>
      <div class="hx-mod hx-card">
        <span class="hx-card__title">{{ currentDestination.street }}</span>
        <span class="hx-card__sub">Arrived 9:55 AM</span>
      </div>
      <button class="hx-mod hx-btn" type="button" aria-label="More actions">
        <Icon name="more" :size="20" />
      </button>
    </div>
    <header v-else class="arrival__bar">
      <IconButton icon="chevron-left" label="Back to navigation" @click="actions.back()" />
      <span class="arrival__step">At the door</span>
      <IconButton icon="more" label="More actions" />
    </header>
    <div class="arrival__scroll">
      <section v-if="!isHero && !isPlate && designVariants.status !== `tile`" class="head">
        <div class="head__text">
          <span class="head__badge"><Icon name="flag" :size="14" />Arrived 9:55 AM</span>
          <h1 class="head__street">{{ currentDestination.street }}</h1>
          <p class="head__city">{{ currentDestination.city }}</p>
        </div>
        <div class="head__photo" aria-label="Street view">
          <StreetView />
        </div>
      </section>
      <section class="customer">
        <div class="customer__main">
          <span class="customer__name">{{ currentDestination.customer }}</span>
          <span class="customer__meta">Order ID {{ currentDestination.orderId }}</span>
          <span class="customer__meta">Receipt ID {{ currentDestination.receipt }}</span>
        </div>
        <IconButton icon="phone" label="Call customer" @click="actions.call()" />
      </section>
      <section class="unload">
        <span class="unload__icon">
          <Icon :name="unloaded ? `box-check` : `box`" :size="20" />
        </span>
        <span class="unload__text">
          <span class="unload__title">Unload Items</span>
          <span class="unload__meta">{{ unloaded ? `${currentDestination.pieces} of ${currentDestination.pieces} unloaded` : `${currentDestination.pieces} ${currentDestination.pieces === 1 ? 'piece' : 'pieces'} for this destination` }}</span>
        </span>
        <AppButton
          size="small"
          :variant="unloaded ? `secondary` : `primary`"
          :icon="unloaded ? `check` : undefined"
          @click="unloaded = !unloaded"
        >{{ unloaded ? `Unloaded` : `Unload` }}</AppButton>
      </section>
      <p v-if="currentDestination.note" class="note notice">
        <Icon name="note" :size="16" />
        <span>{{ currentDestination.note }}</span>
      </p>
      <button class="assets" type="button" @click="actions.openAssets()">
        <span class="assets__icons">
          <AssetIcon kind="trailer" />
        </span>
        <span class="assets__text">
          <span class="assets__title">Assets<span class="assets__count">{{ doneAssets.length }} of {{ STOP_ASSETS.length }}</span></span>
          <span class="assets__meta" :class="{ 'assets__meta--done': !pendingAssets.length }">{{ assetsSummary }}</span>
        </span>
        <Icon name="chevron-right" :size="18" class="assets__chev" />
      </button>
      <section class="tasks">
        <div class="tasks__head">
          <h2 class="tasks__title">Required Tasks</h2>
          <span class="tasks__count" :class="{ 'tasks__count--done': requiredLeft === 0 }">{{ requiredDoneCount }} of {{ requiredTasks.length }}</span>
        </div>
        <ProgressBar :completed="requiredDoneCount" :total="requiredTasks.length" />
        <div class="tasks__list">
          <TaskRow v-for="task in requiredTasks" :key="task.id" :task="task" :done="!!flow.done[task.id]" @open="actions.openTask(task.id)" />
        </div>
        <h2 v-if="optionalTasks.length" class="tasks__title tasks__title--optional">Optional</h2>
        <div v-if="optionalTasks.length" class="tasks__list">
          <TaskRow v-for="task in optionalTasks" :key="task.id" :task="task" :done="!!flow.done[task.id]" @open="actions.openTask(task.id)" />
        </div>
      </section>
    </div>
    <footer class="arrival__footer">
      <AppButton variant="secondary" block @click="actions.openFail()">Can't Complete</AppButton>
      <AppButton
        block
        :variant="requiredLeft === 0 ? `success` : `primary`"
        :icon="requiredLeft === 0 ? `check` : undefined"
        :disabled="requiredLeft > 0"
        @click="actions.complete()"
      >{{ requiredLeft === 0 ? `Complete Destination` : `${requiredLeft} ${requiredLeft === 1 ? `Task` : `Tasks`} Left` }}</AppButton>
    </footer>
    <TaskSheet v-if="activeTask" :key="activeTask.id" :task="activeTask" />
    <FailSheet v-if="flow.sheet?.kind === `fail`" />
  </div>
</template>

<style scoped>
.arrival {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.arrival__bar {
  flex: none;
  justify-content: space-between;
  align-items: center;
  padding: 54px 12px 4px;
  display: flex;
}
.arrival__bar :deep(.icon-btn) {
  background: 0 0;
  border-color: #0000;
}
.arrival__step {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.arrival__scroll {
  scrollbar-width: none;
  flex: 1;
  min-height: 0;
  padding-bottom: 120px;
  overflow-y: auto;
}
.head {
  padding: 6px var(--sp-gutter) 22px;
  align-items: flex-start;
  gap: 16px;
  display: flex;
}
.head__text {
  flex: 1;
  min-width: 0;
}
.head__badge {
  background: var(--c-success-soft);
  color: color-mix(in srgb, var(--c-success) 68%, #000);
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  padding: 5px 11px;
  display: inline-flex;
}
.head__street {
  font-size: var(--fs-display);
  line-height: var(--lh-display);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 0;
}
.head__city {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--c-text-2);
  margin: 4px 0 0;
}
.head__photo {
  border-radius: var(--r-card);
  width: 84px;
  height: 84px;
  box-shadow: var(--shadow-card);
  flex: none;
  margin-top: 6px;
  overflow: hidden;
}
.customer,
.assets {
  margin: 0 var(--sp-gutter);
  padding: 16px 16px 16px var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  align-items: center;
  gap: 14px;
  display: flex;
}
.unload {
  margin: 0 var(--sp-gutter);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  display: flex;
}
.unload__icon {
  background: var(--c-primary-soft);
  width: 40px;
  height: 40px;
  color: var(--c-primary);
  border-radius: 12px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.unload__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.unload__title {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.unload__meta {
  color: var(--c-text-2);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.customer__main {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.customer__name {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.customer__meta {
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.arrival--hero :deep(.status) {
  color: #fff;
}
.arrival--hero .arrival__scroll {
  z-index: 1;
  flex-direction: column;
  margin-top: -24px;
  display: flex;
  position: relative;
}
.arrival--hero .arrival__scroll > :deep(*) {
  flex: none;
}
.arrival--hero .customer {
  order: -2;
}
.arrival--hero .tasks {
  padding-top: var(--sp-gap);
  padding-bottom: var(--sp-section);
  order: -1;
}
.arrival--hero .arrival__footer {
  z-index: 2;
}
.arrival--hero .hero__badge--arrived {
  color: #c9ef7a;
  background: #9bd32a3d;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.arrival--hero .customer {
  box-shadow:
    0 1px 2px #1018280f,
    0 10px 24px #1018281f;
}
.customer :deep(.icon-btn) {
  background: var(--c-success-soft);
  width: 46px;
  height: 46px;
  color: color-mix(in srgb, var(--c-success) 68%, #000);
  border: none;
  border-radius: 50%;
}
.note {
  --tone: var(--c-warning);
  margin: var(--sp-gap) var(--sp-gutter) 0;
  border-radius: var(--r-card);
  background: var(--c-warning-soft);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  align-items: flex-start;
  gap: 10px;
  padding: 16px;
  display: flex;
}
.note :deep(.icon) {
  color: var(--c-warning);
  margin-top: 2px;
}
.assets {
  width: calc(100% - 2 * var(--sp-gutter));
  min-height: 72px;
  margin-top: var(--sp-gap);
  text-align: left;
  cursor: pointer;
}
.assets__icons {
  flex: none;
  display: flex;
}
.assets__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.assets__title {
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  display: flex;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.assets__meta {
  color: var(--c-text-2);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.assets__meta--done {
  font-weight: var(--fw-strong);
  color: color-mix(in srgb, var(--c-success) 68%, #000);
}
.assets__count {
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.assets__chev {
  color: var(--c-text-3);
}
.tasks__list {
  gap: inherit;
  flex-direction: column;
  display: flex;
}
.tasks {
  padding: var(--sp-section) var(--sp-gutter) 0;
  flex-direction: column;
  gap: 14px;
  display: flex;
}
.tasks__head {
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.tasks__title {
  margin: 0;
  font-family: var(--ts-overline-family);
  font-size: var(--ts-overline-size);
  font-weight: var(--ts-overline-weight);
  line-height: var(--ts-overline-lh);
  letter-spacing: var(--ts-overline-ls);
  text-transform: var(--ts-overline-tt);
}
.tasks__title--optional {
  margin-top: 18px;
  font-family: var(--ts-overline-family);
  font-size: var(--ts-overline-size);
  font-weight: var(--ts-overline-weight);
  line-height: var(--ts-overline-lh);
  letter-spacing: var(--ts-overline-ls);
  text-transform: var(--ts-overline-tt);
}
.tasks__count {
  background: var(--c-surface-2);
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  border-radius: 999px;
  padding: 3px 10px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.tasks__count--done {
  background: var(--c-success-soft);
  color: color-mix(in srgb, var(--c-success) 68%, #000);
}
.tasks > :deep(:nth-child(2)) {
  margin-bottom: 6px;
}
.arrival__footer {
  padding: 30px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 36%);
  gap: 10px;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.note > span {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
</style>
