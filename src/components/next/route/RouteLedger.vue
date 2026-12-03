<script lang="ts">
const sheetTop = 330
</script>

<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDepot, demoDestinations, demoRoute } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { addMinutesToClockTime, useDriverSession } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import DestinationRow from '@/components/next/route/DestinationRow.vue'
import KpiStrip from '@/components/ui/KpiStrip.vue'

const { actions, counts, currentDestination, finish, flow, upcoming } = useDriverSession()
const listTab = ref(`upcoming`)
const vehicle = computed(() => {
  if (!flow.started) return
  const visitedIndexes = flow.statuses.map((status, index) => (status === `pending` ? -1 : index)).filter((index) => index >= 0)
  const lastVisited = visitedIndexes.length ? demoDestinations[Math.max(...visitedIndexes)] : demoDepot
  return {
    x: lastVisited.x,
    y: lastVisited.y,
    angle: 0,
  }
})
const mapFocus = computed(() => {
  if (flow.started && vehicle.value)
    return [vehicle.value, currentDestination.value, ...upcoming.value.slice(0, 3).map(({ d: destination }) => destination)]
})
const visitedDestinations = computed(() =>
  demoDestinations
    .map((destination, index) => ({
      d: destination,
      i: index,
    }))
    .filter(({ i: index }) => flow.statuses[index] !== `pending`),
)
const visitedCount = computed(() => counts.value.completed + counts.value.failed)
const totalPieces = demoDestinations.reduce((sum, destination) => sum + destination.pieces, 0)
</script>

<template>
  <div class="ro">
    <StatusBar />
    <div class="ro__map" :style="{ height: `354px` }">
      <MapView
        :statuses="flow.statuses"
        :current="flow.current"
        :started="flow.started"
        :vehicle="vehicle"
        :focus="mapFocus"
        :inset-top="104"
        :inset-bottom="30"
        :pad="14"
      />
    </div>
    <div class="ro__top">
      <IconButton icon="chevron-left" label="Back" float @click="actions.back()" />
      <div class="ro__chip">
        <span class="ro__chip-text">{{ demoRoute.name }}</span>
      </div>
      <IconButton icon="more" label="Route actions" float @click="actions.openRouteActions()" />
    </div>
    <section class="ro__sheet" :style="{ top: `${sheetTop}px` }">
      <div class="ro__scroll">
        <template v-if="flow.started">
          <div class="prog">
            <div class="prog__text">
              <span><b>{{ visitedCount }}</b> of {{ counts.total }} visited</span>
              <span v-if="counts.failed" class="prog__failed">{{ counts.failed }} failed</span>
              <span class="prog__finish" :class="{ 'prog__finish--late': finish.late }">Finish about <b>{{ finish.time }}</b> · {{ finish.delta }}</span>
            </div>
            <ProgressBar :completed="counts.completed" :failed="counts.failed" :total="counts.total" />
          </div>
          <article class="next">
            <div class="next__top">
              <div class="next__id">
                <span class="next__eyebrow">Next destination</span>
                <h2 class="next__street">{{ currentDestination.street }}</h2>
                <p class="next__who">{{ currentDestination.customer }} · {{ currentDestination.pieces }} {{ currentDestination.pieces === 1 ? `piece` : `pieces` }}</p>
              </div>
              <button class="call" type="button" :aria-label="`Call ${currentDestination.customer}`" @click="actions.call()">
                <Icon name="phone" :size="22" />
              </button>
            </div>
            <p class="next__when">
              <b :class="{ next__late: flow.delay }">{{ flow.delay ? addMinutesToClockTime(currentDestination.eta, flow.delay) : currentDestination.eta }}</b>
              <span v-if="flow.delay" class="next__late">+{{ flow.delay }} min</span>
              <span>Window {{ currentDestination.window }}</span>
            </p>
            <p v-if="currentDestination.note" class="next__note">
              <Icon name="note" :size="16" />
              <span>{{ currentDestination.note }}</span>
            </p>
          </article>
          <div class="tabs" role="tablist">
            <button
              class="tabs__tab"
              :class="{ 'tabs__tab--on': listTab === `upcoming` }"
              type="button"
              role="tab"
              @click="listTab = `upcoming`"
            > Upcoming </button>
            <button
              class="tabs__tab"
              :class="{ 'tabs__tab--on': listTab === `done` }"
              type="button"
              role="tab"
              @click="listTab = `done`"
            > Done </button>
          </div>
          <div class="list">
            <template v-if="listTab === `upcoming`">
              <DestinationRow
                v-for="({ d: destination }, index) in upcoming"
                :key="destination.id"
                :destination="destination"
                :late="flow.delay"
                :last="index === upcoming.length - 1"
              />
            </template>
            <template v-else>
              <DestinationRow
                v-for="({ d: destination, i: destinationIndex }, index) in visitedDestinations"
                :key="destination.id"
                :destination="destination"
                :status="flow.statuses[destinationIndex]"
                :reason="flow.reasons[destinationIndex]"
                :last="index === visitedDestinations.length - 1"
              />
            </template>
          </div>
        </template>
        <template v-else>
          <div class="head">
            <h1 class="head__title">Starts today at {{ demoRoute.start }}</h1>
            <p class="head__sub">From {{ demoDepot.street }}</p>
          </div>
          <KpiStrip
            class="ro__kpi"
            :items="[{ label: `Destinations`, value: String(demoDestinations.length) }, { label: `Distance`, value: `17`, unit: `mi` }, { label: `Drive`, value: `3:05`, unit: `h` }, { label: `Pieces`, value: String(totalPieces) }]"
          />
          <p class="cap">Destinations in order</p>
          <div class="list">
            <DestinationRow
              v-for="(destination, index) in demoDestinations"
              :key="destination.id"
              :destination="destination"
              :last="index === demoDestinations.length - 1"
            />
          </div>
        </template>
      </div>
      <footer class="dock">
        <template v-if="flow.started">
          <AppButton variant="secondary" icon="flag" block @click="actions.arrive()">Arrived</AppButton>
          <AppButton icon="navigate" block @click="actions.navigate()">Navigate</AppButton>
        </template>
        <template v-else>
          <AppButton variant="secondary" icon="edit" block>Edit</AppButton>
          <AppButton icon="route" block @click="actions.startRoute()">Start Route</AppButton>
        </template>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.ro {
  background: var(--c-bg);
  position: absolute;
  inset: 0;
}
.ro__map {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.ro__map > :deep(*) {
  position: absolute;
  inset: 0;
}
.ro__top {
  z-index: 10;
  top: 56px;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  align-items: center;
  gap: 10px;
  display: flex;
  position: absolute;
}
.ro__top :deep(.icon-btn--float) {
  width: 48px;
  height: 48px;
}
.ro__chip {
  border-radius: var(--r-float);
  background: var(--c-surface);
  min-width: 0;
  height: 48px;
  box-shadow: var(--shadow-float);
  font-size: var(--fs-small);
  flex: 1;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  font-weight: 600;
  display: flex;
}
.ro__chip-text {
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 18px;
  display: -webkit-box;
  overflow: hidden;
}
.ro__sheet {
  z-index: 20;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--c-bg);
  box-shadow: var(--shadow-sheet);
  flex-direction: column;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.ro__scroll {
  scrollbar-width: none;
  flex: 1;
  min-height: 0;
  padding: 16px 0;
  overflow-y: auto;
}
.head {
  padding: 0 var(--sp-gutter) 14px;
}
.head__title {
  font-size: var(--fs-title);
  letter-spacing: -0.02em;
  margin: 0 0 2px;
  font-weight: 700;
  line-height: 30px;
}
.head__sub {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 0;
}
.ro__kpi {
  margin: 0 var(--sp-gutter);
}
.cap {
  margin: 20px var(--sp-gutter) 8px;
  font-size: var(--fs-small);
  color: var(--c-text-2);
  font-weight: 600;
  line-height: 20px;
}
.list {
  margin: 0 var(--sp-gutter);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}
.prog {
  padding: 0 var(--sp-gutter) 14px;
  flex-direction: column;
  gap: 8px;
  display: flex;
}
.prog__text {
  white-space: nowrap;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  flex-wrap: wrap;
  gap: 2px 10px;
  display: flex;
}
.prog__failed {
  color: var(--c-danger);
  font-weight: 600;
}
.prog__finish {
  color: var(--c-text-2);
  margin-left: auto;
}
.prog__finish--late,
.prog__finish--late b {
  color: var(--c-danger);
}
.prog__finish b {
  color: var(--c-text-1);
  font-weight: 600;
}
.next {
  margin: 0 var(--sp-gutter);
  padding: 14px var(--sp-card) 16px;
  border: 2px solid var(--c-primary);
  border-radius: var(--r-card);
  background: var(--c-surface);
}
.next__eyebrow {
  font-size: var(--fs-caption);
  color: var(--c-primary);
  font-weight: 600;
  line-height: 16px;
  display: block;
}
.next__top {
  align-items: flex-start;
  gap: 12px;
  display: flex;
}
.next__id {
  flex: 1;
  min-width: 0;
}
.call {
  border: 1px solid var(--btn-2-border);
  border-radius: var(--r-control);
  background: var(--c-surface);
  width: 48px;
  height: 48px;
  color: var(--c-primary);
  cursor: pointer;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: flex;
}
.next__street {
  letter-spacing: -0.02em;
  margin: 4px 0 2px;
  font-size: 26px;
  font-weight: 700;
  line-height: 32px;
}
.next__who {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 0;
}
.next__when {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 10px;
  margin: 12px 0 0;
  display: flex;
}
.next__when > :deep(*) {
  white-space: nowrap;
}
.next__when b {
  font-size: var(--fs-title);
  color: var(--c-text-1);
  font-weight: 700;
  line-height: 26px;
}
.next__note {
  color: var(--c-text-1);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  gap: 8px;
  margin: 10px 0 0;
  font-weight: 500;
  display: flex;
}
.next__note :deep(.icon) {
  color: var(--c-warning);
  margin-top: 2px;
}
.tabs {
  margin: 18px var(--sp-gutter) 10px;
  border-radius: var(--r-control);
  background: var(--c-line);
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  display: grid;
}
.tabs__tab {
  height: 40px;
  font-size: var(--fs-small);
  color: var(--c-text-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 7px;
  justify-content: center;
  align-items: center;
  gap: 6px;
  padding: 0;
  font-weight: 600;
  display: flex;
}
.tabs__tab--on {
  background: var(--c-surface);
  color: var(--c-text-1);
  box-shadow: 0 1px 2px #0b12201f;
}
.dock {
  padding: 12px var(--sp-gutter) 34px;
  border-top: 1px solid var(--c-line);
  background: var(--c-surface);
  flex: none;
  gap: 10px;
  display: flex;
}
.next__when .next__late {
  color: var(--c-danger);
  font-weight: 700;
}
</style>
