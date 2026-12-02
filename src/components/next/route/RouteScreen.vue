<script lang="ts">
const sheetHeight = 500
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDepot, demoDestinations, demoDrivers, demoRoute } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import MetricRow from '@/components/ui/MetricRow.vue'
import { useDriverSession } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import AvatarStack from '@/components/ui/AvatarStack.vue'
import DestinationRow from '@/components/next/route/DestinationRow.vue'
import NextDestinationCard from '@/components/next/route/NextDestinationCard.vue'
import RouteBoard from '@/components/next/route/RouteBoard.vue'
import RouteDeck from '@/components/next/route/RouteDeck.vue'
import RouteLedger from '@/components/next/route/RouteLedger.vue'
import RoutePath from '@/components/next/route/RoutePath.vue'
import Sheet from '@/components/ui/Sheet.vue'

const { actions, counts, currentDestination, finish, flow, upcoming } = useDriverSession()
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
  if (!flow.started || !vehicle.value) return
  const nextUp = upcoming.value.slice(0, 3).map(({ d: destination }) => destination)
  return [vehicle.value, currentDestination.value, ...nextUp]
})
</script>

<template>
  <RouteDeck v-if="designVariants.overview === `deck`" />
  <RouteBoard v-else-if="designVariants.overview === `board`" />
  <RouteLedger v-else-if="designVariants.overview === `ledger`" />
  <RoutePath v-else-if="designVariants.overview === `path`" />
  <div v-else class="route">
    <StatusBar />
    <MapView
      :statuses="flow.statuses"
      :current="flow.current"
      :started="flow.started"
      :vehicle="vehicle"
      :focus="mapFocus"
      :inset-top="100"
      :inset-bottom="480"
    />
    <div class="route__top">
      <IconButton icon="chevron-left" label="Back" float @click="actions.back()" />
      <div class="route__top-right">
        <IconButton icon="search" label="Search destinations" float />
        <IconButton icon="locate" label="Center on my location" float />
        <IconButton icon="more" label="Route actions" float @click="actions.openRouteActions()" />
      </div>
    </div>
    <Sheet :height="sheetHeight">
      <template #default>
        <template v-if="flow.started">
          <div class="progress">
            <h1 class="progress__name">{{ demoRoute.name }}</h1>
            <div class="progress__text">
              <span><b>{{ counts.completed + counts.failed }}</b> of {{ counts.total }} visited </span>
              <span v-if="counts.failed" class="progress__failed">{{ counts.failed }} failed</span>
              <span class="progress__finish" :class="{ 'progress__finish--late': finish.late }">Finish about {{ finish.time }} · {{ finish.delta }}</span>
            </div>
            <ProgressBar :completed="counts.completed" :failed="counts.failed" :total="counts.total" />
          </div>
          <NextDestinationCard
            :key="currentDestination.id"
            class="route__next"
            :destination="currentDestination"
            :late="flow.delay"
            @navigate="actions.navigate()"
            @arrive="actions.arrive()"
            @share="actions.shareEta()"
            @call="actions.call()"
          />
          <p class="section">Upcoming</p>
          <DestinationRow
            v-for="({ d: destination }, index) in upcoming"
            :key="destination.id"
            :destination="destination"
            :late="flow.delay"
            :last="index === upcoming.length - 1"
          />
          <template v-if="visitedDestinations.length">
            <p class="section">Visited</p>
            <DestinationRow
              v-for="({ d: destination, i: destinationIndex }, index) in visitedDestinations"
              :key="destination.id"
              :destination="destination"
              :status="flow.statuses[destinationIndex]"
              :reason="flow.reasons[destinationIndex]"
              :last="index === visitedDestinations.length - 1"
            />
          </template>
        </template>
        <template v-else>
          <div class="plan">
            <h1 class="plan__title">{{ demoRoute.name }}</h1>
            <p class="plan__sub">Starts Today, {{ demoRoute.start }} · {{ demoDepot.street }}</p>
            <MetricRow
              class="plan__metrics"
              :items="[{ label: `Distance`, value: demoRoute.distance }, { label: `Duration`, value: demoRoute.duration }, { label: `Destinations`, value: String(demoDestinations.length) }]"
            />
            <div class="plan__crew">
              <AvatarStack :people="demoDrivers" />
              <span>Crew of {{ demoDrivers.length }}</span>
              <AppButton variant="quiet" size="small">Edit</AppButton>
            </div>
          </div>
          <p v-if="designVariants.sections === `caption`" class="section">Destinations</p>
          <DestinationRow
            v-for="(destination, index) in demoDestinations"
            :key="destination.id"
            :destination="destination"
            :last="index === demoDestinations.length - 1"
          />
        </template>
      </template>
      <template v-if="!flow.started" #footer>
        <AppButton icon="route" block @click="actions.startRoute()">Start Route</AppButton>
      </template>
    </Sheet>
  </div>
</template>

<style scoped>
.route {
  position: absolute;
  inset: 0;
}
.route__top {
  z-index: 10;
  top: 58px;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  justify-content: space-between;
  display: flex;
  position: absolute;
}
.route__top-right {
  gap: 8px;
  display: flex;
}
.plan {
  padding: 8px var(--sp-gutter) 20px;
  flex-direction: column;
  gap: 6px;
  display: flex;
}
.plan__title {
  margin: 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.plan__sub {
  color: var(--c-text-2);
  margin: 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.plan__metrics {
  margin-top: 10px;
}
.plan__crew {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  display: flex;
}
.plan__crew > :deep(:last-child) {
  margin-left: auto;
}
.section {
  border-bottom: 1px solid var(--c-line);
  color: var(--c-text-3);
  margin: 0;
  padding: 16px 16px 6px;
  font-family: var(--ts-overline-family);
  font-size: var(--ts-overline-size);
  font-weight: var(--ts-overline-weight);
  line-height: var(--ts-overline-lh);
  letter-spacing: var(--ts-overline-ls);
  text-transform: var(--ts-overline-tt);
}
.v-sections-title .section {
  padding: var(--sp-section) var(--sp-gutter) 6px;
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  font-weight: var(--fw-heavy);
  color: var(--c-text-1);
  border-bottom: none;
}
.progress {
  padding: 10px var(--sp-gutter) 18px;
  flex-direction: column;
  gap: 10px;
  display: flex;
}
.progress__text {
  white-space: nowrap;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 12px;
  display: flex;
}
.progress__name {
  margin: 0 0 -4px;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.progress__text b {
  color: var(--c-text-1);
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.progress__failed {
  color: var(--c-danger);
}
.progress__finish {
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.progress__finish--late {
  color: var(--c-danger);
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.route__next {
  border-bottom: 8px solid var(--c-bg);
}
.v-grouping-cards .route__next {
  border-bottom: 10px solid var(--c-bg);
}
.progress__text > span,
.plan__crew > span {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.progress__text > .progress__finish--late {
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
</style>
