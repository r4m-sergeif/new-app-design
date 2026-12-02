<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDepot, demoDestinations, demoDrivers, demoRoute } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { useDriverSession } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AvatarStack from '@/components/ui/AvatarStack.vue'
import DestinationRow from '@/components/next/route/DestinationRow.vue'

const { actions, counts, currentDestination, flow, upcoming } = useDriverSession()
const mapHeight = computed(() => (flow.started ? 330 : 400))
const vehicle = computed(() => {
  if (!flow.started) return
  const visitedIndexes = flow.statuses
    .map((status, index) => ({
      s: status,
      i: index,
    }))
    .filter(({ s: status }) => status !== `pending`)
    .map(({ i: index }) => index)
  const lastVisited = visitedIndexes.length ? demoDestinations[Math.max(...visitedIndexes)] : demoDepot
  return {
    x: lastVisited.x,
    y: lastVisited.y,
    angle: 0,
  }
})
const visitedDestinations = computed(() =>
  demoDestinations
    .map((destination, index) => ({
      d: destination,
      i: index,
    }))
    .filter(({ i: index }) => flow.statuses[index] !== `pending`),
)
const mapFocus = computed(() => {
  if (flow.started && vehicle.value)
    return [vehicle.value, currentDestination.value, ...upcoming.value.slice(0, 3).map(({ d: destination }) => destination)]
})
const nextPosition = computed(() => counts.value.completed + counts.value.failed + 1)
const routeTitle = demoRoute.name.replace(/\s*\d+$/, ``)
const routeNumber = demoRoute.name.match(/\d+$/)?.[0] ?? ``
const pad2 = (value: number) => String(value).padStart(2, `0`)
</script>

<template>
  <div class="rb">
    <StatusBar />
    <div class="rb__map" :style="{ height: `${mapHeight + 10}px` }">
      <MapView
        :statuses="flow.statuses"
        :current="flow.current"
        :started="flow.started"
        :vehicle="vehicle"
        :focus="mapFocus"
        :inset-top="70"
        :inset-bottom="flow.started ? 64 : 44"
        :pad="flow.started ? 28 : 12"
      />
    </div>
    <div class="rb__top">
      <IconButton icon="chevron-left" label="Back" float @click="actions.back()" />
      <div class="rb__top-right">
        <IconButton icon="search" label="Search destinations" float />
        <IconButton icon="locate" label="Center on my location" float />
      </div>
    </div>
    <section class="rb__panel" :style="{ top: `${mapHeight - 24}px` }">
      <template v-if="flow.started">
        <header class="board board--next">
          <div class="board__progress">
            <ProgressBar :completed="counts.completed" :failed="counts.failed" :total="counts.total" />
            <span class="board__progress-text">{{ counts.completed + counts.failed }}/{{ counts.total }} visited <b v-if="counts.failed">· {{ counts.failed }} failed</b><span>Finish ≈ 12:40</span></span>
          </div>
          <div class="board__stop">
            <span class="board__no"><small>Destination</small> {{ pad2(currentDestination.id) }}</span>
            <div class="board__where">
              <span class="board__cap">Next · {{ nextPosition }} of {{ counts.total }}</span>
              <h1 class="board__street">{{ currentDestination.street }}</h1>
              <span class="board__city">{{ currentDestination.customer }}</span>
            </div>
          </div>
          <dl class="board__facts board__facts--next">
            <div>
              <dd>{{ currentDestination.eta.replace(/ (AM|PM)$/, ``) }}</dd>
              <dt>ETA</dt>
            </div>
            <div>
              <dd>{{ currentDestination.window.replace(/ (AM|PM)/g, ``) }}</dd>
              <dt>Window</dt>
            </div>
            <div>
              <dd>{{ currentDestination.pieces }}</dd>
              <dt>Pieces</dt>
            </div>
          </dl>
          <p v-if="currentDestination.note" class="board__note"><Icon name="note" :size="18" /> {{ currentDestination.note }}</p>
          <div class="board__actions">
            <AppButton icon="navigate" block @click="actions.navigate()">Navigate</AppButton>
            <AppButton variant="secondary" icon="flag" class="board__arrive" block @click="actions.arrive()">Arrived</AppButton>
          </div>
          <div class="board__tools">
            <button type="button" @click="actions.call()"><Icon name="phone" :size="20" />Call</button>
            <button type="button" @click="actions.shareEta()"><Icon name="share" :size="20" />ETA</button>
            <button type="button"><Icon name="more" :size="20" />More</button>
          </div>
        </header>
        <p class="rb__section">Upcoming · {{ upcoming.length }}</p>
        <div class="rb__list">
          <DestinationRow v-for="({ d: destination }, index) in upcoming" :key="destination.id" :destination="destination" :last="index === upcoming.length - 1" />
        </div>
        <template v-if="visitedDestinations.length">
          <p class="rb__section">Visited · {{ visitedDestinations.length }}</p>
          <div class="rb__list">
            <DestinationRow
              v-for="({ d: destination, i: destinationIndex }, index) in visitedDestinations"
              :key="destination.id"
              :destination="destination"
              :status="flow.statuses[destinationIndex]"
              :reason="flow.reasons[destinationIndex]"
              :last="index === visitedDestinations.length - 1"
            />
          </div>
        </template>
      </template>
      <template v-else>
        <header class="board">
          <p class="board__cap">Route #{{ routeNumber }} · Today {{ demoRoute.start }}</p>
          <h1 class="board__title">{{ routeTitle }}</h1>
          <dl class="board__facts">
            <div>
              <dd>{{ demoDestinations.length }}</dd>
              <dt>Destinations</dt>
            </div>
            <div>
              <dd>{{ demoRoute.distance.replace(` mi`, ``) }}</dd>
              <dt>Miles</dt>
            </div>
            <div>
              <dd>{{ demoRoute.duration.replace(`h `, `:`).replace(`m`, ``) }}</dd>
              <dt>Drive</dt>
            </div>
          </dl>
          <div class="board__crew">
            <AvatarStack :people="demoDrivers" />
            <span>Crew of {{ demoDrivers.length }} · from {{ demoDepot.street }}</span>
          </div>
        </header>
        <p class="rb__section">Destinations in order</p>
        <div class="rb__list">
          <DestinationRow
            v-for="(destination, index) in demoDestinations"
            :key="destination.id"
            :destination="destination"
            :last="index === demoDestinations.length - 1"
          />
        </div>
      </template>
    </section>
    <footer v-if="!flow.started" class="rb__footer">
      <AppButton icon="route" block @click="actions.startRoute()">Start Route</AppButton>
    </footer>
  </div>
</template>

<style scoped>
.rb {
  background: var(--c-bg);
  position: absolute;
  inset: 0;
}
.rb__map {
  height: 340px;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.rb__top {
  z-index: 10;
  top: 54px;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  justify-content: space-between;
  display: flex;
  position: absolute;
}
.rb__top-right {
  gap: 8px;
  display: flex;
}
.rb__panel {
  z-index: 20;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--c-bg);
  scrollbar-width: none;
  padding-bottom: 120px;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  overflow-y: auto;
}
.board {
  padding: 18px var(--sp-gutter) 18px;
  background: var(--c-nav-bg);
  color: var(--c-nav-ink);
}
.board__cap {
  font-size: var(--fs-caption);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-nav-ink-2);
  margin: 0;
  font-weight: 700;
  line-height: 16px;
}
.board__title {
  text-transform: uppercase;
  margin: 6px 0 16px;
  font-size: 34px;
  font-weight: 800;
  font-stretch: 75%;
  line-height: 34px;
}
.board__facts {
  border-top: 1px solid #ffffff38;
  border-bottom: 1px solid #ffffff38;
  grid-template-columns: repeat(3, 1fr);
  margin: 0;
  display: grid;
}
.board__facts div {
  border-left: 1px solid #ffffff38;
  flex-direction: column;
  padding: 10px 0 10px 12px;
  display: flex;
}
.board__facts div:first-child {
  border-left: none;
  padding-left: 0;
}
.board__facts dd {
  margin: 0;
  font-size: 36px;
  font-weight: 800;
  font-stretch: 75%;
  line-height: 38px;
}
.board__facts--next dd {
  white-space: nowrap;
  font-size: 26px;
  line-height: 30px;
}
.board__facts dt {
  font-size: var(--fs-caption);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-nav-ink-2);
  font-weight: 700;
  line-height: 14px;
}
.board__crew {
  font-size: var(--fs-small);
  color: var(--c-nav-ink-2);
  align-items: center;
  gap: 10px;
  margin-top: 14px;
  display: flex;
}
.board__progress {
  flex-direction: column;
  gap: 8px;
  display: flex;
}
.board__progress :deep(.cells__cell--pending) {
  background: #ffffff38;
}
.board__progress :deep(.cells__cell--completed) {
  background: var(--c-nav-ink);
}
.board__progress-text {
  font-size: var(--fs-caption);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--c-nav-ink-2);
  gap: 6px;
  font-weight: 700;
  display: flex;
}
.board__progress-text b {
  color: #ff7a70;
}
.board__progress-text span {
  margin-left: auto;
}
.board__stop {
  grid-template-columns: auto 1fr;
  align-items: stretch;
  gap: 14px;
  margin: 18px 0 14px;
  display: grid;
}
.board__no {
  border-radius: var(--r-control);
  background: var(--c-action);
  min-width: 84px;
  color: var(--c-on-action);
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 6px 8px 8px;
  font-size: 56px;
  font-weight: 800;
  font-stretch: 70%;
  line-height: 52px;
  display: flex;
}
.board__no small {
  font-size: var(--fs-caption);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  line-height: 14px;
}
.board__where {
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  display: flex;
}
.board__street {
  margin: 2px 0;
  font-size: 30px;
  font-weight: 800;
  font-stretch: 80%;
  line-height: 30px;
}
.board__city {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-nav-ink-2);
}
.board__note {
  border-left: 4px solid var(--c-warning);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  background: #ffffff14;
  gap: 8px;
  margin: 12px 0 0;
  padding: 10px 12px;
  display: flex;
}
.board__note .icon {
  color: var(--c-warning);
}
.board__actions {
  gap: 8px;
  margin-top: 16px;
  display: flex;
}
.board__arrive {
  border-color: var(--c-nav-ink);
  background: var(--c-nav-bg);
  color: var(--c-nav-ink);
}
.board__tools {
  border-top: 1px solid #ffffff38;
  grid-template-columns: repeat(3, 1fr);
  margin-top: 12px;
  display: grid;
}
.board__tools button {
  height: 52px;
  color: var(--c-nav-ink);
  font-size: var(--fs-small);
  white-space: nowrap;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-left: 1px solid #ffffff38;
  justify-content: center;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  display: flex;
}
.board__tools button:first-child {
  border-left: none;
}
.rb__section {
  padding: 20px var(--sp-gutter) 8px;
  border-bottom: 2px solid var(--c-text-1);
  font-size: var(--fs-caption);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-text-1);
  margin: 0;
  font-weight: 800;
  line-height: 16px;
}
.rb__list {
  background: var(--c-surface);
}
.rb__footer {
  z-index: 30;
  padding: 12px var(--sp-gutter) 34px;
  border-top: 2px solid var(--c-text-1);
  background: var(--c-bg);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>
