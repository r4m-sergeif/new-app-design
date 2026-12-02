<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDepot, demoDestinations, demoDrivers, demoRoute } from '@/modules/data/demo-route'
import type { Destination } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { addMinutesToClockTime, useDriverSession } from '@/modules/stores/driver-session'
import SearchField from '@/components/ui/SearchField.vue'
import GoButton from '@/components/ui/GoButton.vue'
import DestinationRow from '@/components/next/route/DestinationRow.vue'

const { actions, counts, currentDestination, finish, flow, upcoming } = useDriverSession()
const listOpen = ref(flow.list)
watch(listOpen, (open) => (flow.list = open))
const searchQuery = ref(``)
const matchesSearch = (destination: Destination) => {
  const query = searchQuery.value.trim().toLowerCase()
  return !query || destination.street.toLowerCase().includes(query) || destination.customer.toLowerCase().includes(query)
}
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
    return [vehicle.value, currentDestination.value, ...upcoming.value.slice(0, 2).map(({ d: destination }) => destination)]
})
const visitedCount = computed(() => counts.value.completed + counts.value.failed)
const remainingCount = computed(() => counts.value.total - visitedCount.value)
const progressWidth = computed(() => `${(visitedCount.value / counts.value.total) * 100}%`)
const railDestinations = computed(() =>
  flow.started
    ? upcoming.value.slice(0, 6)
    : demoDestinations.slice(0, 6).map((destination, index) => ({
        d: destination,
        i: index,
      })),
)
const visitedDestinations = computed(() =>
  demoDestinations
    .map((destination, index) => ({
      d: destination,
      i: index,
    }))
    .filter(({ i: index }) => flow.statuses[index] !== `pending`),
)
</script>

<template>
  <div class="deck">
    <StatusBar />
    <MapView
      :statuses="flow.statuses"
      :current="flow.current"
      :started="flow.started"
      :vehicle="vehicle"
      :focus="mapFocus"
      :inset-top="140"
      :inset-bottom="300"
    />
    <div class="hx-top">
      <button class="hx-mod hx-btn" type="button" aria-label="Back" @click="actions.back()">
        <Icon name="chevron-left" :size="22" :stroke="2.4" />
      </button>
      <div class="hx-mod hx-tile">
        <b>{{ flow.started ? visitedCount : demoDestinations.length }}</b>
        <small>{{ flow.started ? `of ${counts.total}` : `Destinations` }}</small>
      </div>
      <div class="hx-mod hx-card">
        <template v-if="flow.started">
          <span class="hx-card__title">Finish {{ finish.time }}</span>
          <span class="hx-card__sub"><b :class="finish.late ? `hx-late` : `hx-onplan`">{{ finish.late ? finish.delta : `On plan` }}</b> · {{ remainingCount }} left{{ counts.failed ? ` · ${counts.failed} failed` : `` }} · 11 mi</span>
          <span class="hx-bar">
            <i :style="{ width: progressWidth }"></i>
          </span>
        </template>
        <template v-else>
          <span class="hx-card__title">Route 0001</span>
          <span class="hx-card__sub">{{ demoRoute.start }} – 12:40 PM</span>
        </template>
      </div>
      <button class="hx-mod hx-btn" type="button" aria-label="Route actions" @click="actions.openRouteActions()">
        <Icon name="more" :size="22" :stroke="2.4" />
      </button>
    </div>
    <div class="hx-side">
      <IconButton icon="search" label="Search destinations" float />
      <IconButton icon="locate" label="Center on my location" float />
    </div>
    <div class="hx-bottom">
      <div class="hx-pills">
        <button class="hx-pill" type="button" @click="listOpen = true"><Icon name="list" :size="18" /> All Destinations <span class="hx-pill__count">{{ counts.total }}</span></button>
        <button
          v-if="flow.started"
          class="hx-pill hx-pill--icon"
          type="button"
          aria-label="Share ETA"
          @click="actions.shareEta()"
        >
          <Icon name="share" :size="18" />
        </button>
      </div>
      <div class="hx-rail">
        <article v-if="!flow.started" class="hx-panel">
          <div class="hx-row">
            <div class="hx-main">
              <span class="hx-cap">Starts Today · {{ demoRoute.start }}</span>
              <span class="hx-big">{{ demoRoute.duration }}</span>
              <span class="hx-meta">{{ demoRoute.distance }} · {{ demoDestinations.length }} destinations</span>
            </div>
            <GoButton label="Start Route" @click="actions.startRoute()" />
          </div>
          <div class="hx-facts">
            <span class="hx-fact">
              <b>12:40 PM</b>
              <small>Finish</small>
            </span>
            <span class="hx-fact">
              <b>37</b>
              <small>Pieces</small>
            </span>
            <span class="hx-fact">
              <b>{{ demoDrivers.length }}</b>
              <small>Crew</small>
            </span>
          </div>
        </article>
        <article v-if="flow.started" class="hx-panel">
          <div class="hx-row">
            <div class="hx-main">
              <span class="hx-cap hx-cap--accent">Next<template v-if="flow.delay"> · <span class="hx-late">+{{ flow.delay }} min</span></template></span>
              <span class="hx-title">{{ currentDestination.street }}</span>
              <span class="hx-meta">{{ currentDestination.customer }} · {{ currentDestination.pieces }}{{ currentDestination.pieces === 1 ? ` piece` : ` pieces` }}</span>
            </div>
            <GoButton label="Navigate" @click="actions.navigate()" />
          </div>
          <div class="hx-facts">
            <span class="hx-fact" :class="flow.delay ? `hx-fact--warn` : `hx-fact--accent`">
              <b>{{ flow.delay ? addMinutesToClockTime(currentDestination.eta, flow.delay) : currentDestination.eta }}</b>
              <small>ETA</small>
            </span>
            <span class="hx-fact">
              <b>{{ currentDestination.window.replace(` AM`, ``).replace(` PM`, ``) }}</b>
              <small>Window</small>
            </span>
            <span class="hx-fact">
              <b>7 min</b>
              <small>1.4 mi</small>
            </span>
          </div>
          <p v-if="currentDestination.note" class="hx-note">
            <Icon name="note" :size="16" />
            <span>{{ currentDestination.note }}</span>
          </p>
          <div class="hx-acts">
            <button class="hx-act" type="button" @click="actions.arrive()"><Icon name="flag" :size="18" />Arrived</button>
            <button class="hx-act" type="button" @click="actions.call()"><Icon name="phone" :size="18" />Call</button>
            <button class="hx-act hx-act--icon" type="button" aria-label="Destination actions">
              <Icon name="more" :size="18" />
            </button>
          </div>
        </article>
        <article v-for="({ d: destination, i: destinationIndex }, index) in railDestinations" :key="destination.id" class="hx-panel">
          <div class="hx-row">
            <div class="hx-main">
              <span class="hx-cap">{{ flow.started ? index === 0 ? `After that` : `Later` : destination.customer }}<template v-if="flow.started && flow.delay"> · <span class="hx-late">+{{ flow.delay }} min</span></template></span>
              <span class="hx-title">{{ destination.street }}</span>
              <span class="hx-meta">{{ destination.customer }} · {{ destination.pieces }}{{ destination.pieces === 1 ? ` piece` : ` pieces` }}</span>
            </div>
          </div>
          <div class="hx-facts">
            <span class="hx-fact">
              <b>{{ flow.started && flow.delay ? addMinutesToClockTime(destination.eta, flow.delay) : destination.eta }}</b>
              <small>ETA</small>
            </span>
            <span class="hx-fact">
              <b>{{ destination.window.replace(` AM`, ``).replace(` PM`, ``) }}</b>
              <small>Window</small>
            </span>
          </div>
        </article>
      </div>
    </div>
    <Transition name="panel">
      <section v-if="listOpen" class="panel">
        <header class="panel__head">
          <div>
            <span class="panel__cap">{{ demoRoute.name }}</span>
            <h2 class="panel__title">{{ flow.started ? `${remainingCount} Destinations Left` : `${demoDestinations.length} Destinations` }}</h2>
          </div>
          <button class="panel__close" type="button" aria-label="Close list" @click="listOpen = false">
            <Icon name="close" :size="20" />
          </button>
        </header>
        <div class="panel__search">
          <SearchField v-model="searchQuery" placeholder="Search address or customer" />
        </div>
        <div class="panel__body">
          <template v-if="flow.started">
            <div v-if="matchesSearch(currentDestination)" class="panel__now">
              <span class="panel__now-cap">Now · ETA {{ currentDestination.eta }}</span>
              <DestinationRow :destination="currentDestination" last />
              <p v-if="currentDestination.note" class="panel__note">
                <Icon name="note" :size="16" />
                <span>{{ currentDestination.note }}</span>
              </p>
            </div>
            <DestinationRow
              v-for="({ d: destination }, index) in upcoming.filter(({ d: destination }) => matchesSearch(destination))"
              :key="destination.id"
              :destination="destination"
              :late="flow.delay"
              :last="index === upcoming.length - 1 && !visitedDestinations.length"
            />
            <DestinationRow
              v-for="({ d: destination, i: destinationIndex }, index) in visitedDestinations.filter(({ d: destination }) => matchesSearch(destination))"
              :key="destination.id"
              :destination="destination"
              :status="flow.statuses[destinationIndex]"
              :reason="flow.reasons[destinationIndex]"
              :last="index === visitedDestinations.length - 1"
            />
          </template>
          <template v-else>
            <DestinationRow
              v-for="(destination, index) in demoDestinations.filter(matchesSearch)"
              :key="destination.id"
              :destination="destination"
              :last="index === demoDestinations.length - 1"
            />
          </template>
        </div>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
.deck {
  position: absolute;
  inset: 0;
}
.panel {
  z-index: 40;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 128px 0 0;
}
.panel__head {
  border-bottom: 1px solid var(--c-line);
  flex: none;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 18px 16px 10px;
  display: flex;
}
.panel__cap {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-heavy);
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--c-text-2);
}
.panel__title {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 0;
}
.panel__close {
  background: var(--c-surface-2);
  width: 40px;
  height: 40px;
  color: var(--c-text-1);
  cursor: pointer;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: flex;
}
.panel__search {
  padding: 12px var(--sp-gutter) 8px;
  flex: none;
}
.panel__note {
  background: var(--c-warning-soft);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  border-radius: 8px;
  align-items: flex-start;
  gap: 8px;
  margin: 0 16px 12px;
  padding: 8px 12px;
  display: flex;
}
.panel__note :deep(.icon) {
  color: var(--c-warning);
  flex: none;
  margin-top: 2px;
}
.hx-late {
  color: var(--c-danger);
}
.hx-card .hx-late {
  color: #ff8a7a;
}
.hx-onplan {
  color: var(--hx-dark-accent);
}
.panel__body {
  scrollbar-width: none;
  flex: 1;
  min-height: 0;
  padding: 4px 0 34px;
  overflow-y: auto;
}
.panel__now {
  margin: 8px var(--sp-gutter) 4px;
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow:
    0 0 0 1px var(--c-line),
    var(--shadow-float);
  padding-top: 10px;
  position: relative;
  overflow: hidden;
}
.panel__now:before {
  content: '';
  background: var(--c-action);
  width: 4px;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
}
.panel__now-cap {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-heavy);
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--c-success);
  padding: 0 16px;
  display: block;
}
.panel__now :deep(.itin) {
  padding-left: 16px;
  padding-right: 16px;
}
.panel-enter-active,
.panel-leave-active {
  transition: transform 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.panel-enter-from,
.panel-leave-to {
  transform: translateY(100%);
}
</style>
