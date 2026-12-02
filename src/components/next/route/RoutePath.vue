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

const { actions, counts, currentDestination, finish, flow, upcoming } = useDriverSession()
const sheetTop = computed(() => (flow.started ? 300 : 370))
const visitedExpanded = ref(false)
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
</script>

<template>
  <div class="rp">
    <StatusBar />
    <div class="rp__map" :style="{ height: `${sheetTop + 30}px` }">
      <MapView
        :statuses="flow.statuses"
        :current="flow.current"
        :started="flow.started"
        :vehicle="vehicle"
        :focus="mapFocus"
        :inset-top="104"
        :inset-bottom="36"
        :pad="16"
      />
    </div>
    <div class="rp__top">
      <IconButton icon="chevron-left" label="Back" float @click="actions.back()" />
      <div class="rp__chip">
        <span class="rp__chip-text">{{ demoRoute.name }}</span>
      </div>
      <IconButton icon="more" label="Route actions" float @click="actions.openRouteActions()" />
    </div>
    <section class="rp__sheet" :style="{ top: `${sheetTop}px` }">
      <div class="rp__scroll">
        <template v-if="flow.started">
          <div class="prog">
            <div class="prog__text">
              <b>{{ visitedCount }} of {{ counts.total }} visited</b>
              <span v-if="counts.failed" class="prog__failed">{{ counts.failed }} failed</span>
              <span class="prog__finish" :class="{ 'prog__finish--late': finish.late }">Finish about {{ finish.time }} · {{ finish.delta }}</span>
            </div>
            <ProgressBar :completed="counts.completed" :failed="counts.failed" :total="counts.total" />
          </div>
          <div class="path">
            <button v-if="visitedDestinations.length" class="sum" type="button" @click="visitedExpanded = !visitedExpanded">
              <span class="rail rail--done">
                <span class="sum__node">
                  <Icon name="check" :size="18" :stroke="3.2" />
                </span>
              </span>
              <span class="sum__text">{{ visitedDestinations.length }} {{ visitedDestinations.length === 1 ? `destination` : `destinations` }} done</span>
              <Icon :name="visitedExpanded ? `chevron-down` : `chevron-right`" :size="20" class="sum__chev" />
            </button>
            <template v-if="visitedExpanded">
              <DestinationRow
                v-for="{ d: destination, i: destinationIndex } in visitedDestinations"
                :key="destination.id"
                :destination="destination"
                :status="flow.statuses[destinationIndex]"
                :reason="flow.reasons[destinationIndex]"
              />
            </template>
            <div class="cur">
              <span class="rail">
                <span class="cur__node">
                  <Icon name="flag" :size="18" :stroke="2.6" />
                </span>
              </span>
              <article class="cur__card">
                <div class="cur__top">
                  <div class="cur__id">
                    <span class="cur__label">Next destination<template v-if="flow.delay"> · +{{ flow.delay }} min</template></span>
                    <h2 class="cur__street">{{ currentDestination.street }}</h2>
                    <p class="cur__who">{{ currentDestination.customer }} · {{ currentDestination.pieces }} {{ currentDestination.pieces === 1 ? `piece` : `pieces` }}</p>
                  </div>
                  <button class="call" type="button" :aria-label="`Call ${currentDestination.customer}`" @click="actions.call()">
                    <Icon name="phone" :size="22" />
                  </button>
                </div>
                <p class="cur__when"><b :class="{ cur__late: flow.delay }">{{ flow.delay ? addMinutesToClockTime(currentDestination.eta, flow.delay) : currentDestination.eta }}</b>Window {{ currentDestination.window }}</p>
                <p v-if="currentDestination.note" class="cur__note">
                  <Icon name="note" :size="16" />
                  <span>{{ currentDestination.note }}</span>
                </p>
              </article>
            </div>
            <DestinationRow
              v-for="({ d: destination }, index) in upcoming"
              :key="destination.id"
              :destination="destination"
              :late="flow.delay"
              :last="index === upcoming.length - 1"
            />
          </div>
        </template>
        <template v-else>
          <div class="head">
            <h1 class="head__title">Starts today at {{ demoRoute.start }}</h1>
            <p class="head__sub">{{ demoDestinations.length }} destinations, {{ demoRoute.distance }}, about 3 h from {{ demoDepot.street }}</p>
          </div>
          <div class="path">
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
.rp {
  background: var(--c-bg);
  position: absolute;
  inset: 0;
}
.rp__map {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.rp__top {
  z-index: 10;
  top: 56px;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  align-items: center;
  gap: 10px;
  display: flex;
  position: absolute;
}
.rp__top :deep(.icon-btn--float) {
  width: 48px;
  height: 48px;
}
.rp__chip {
  border-radius: var(--r-float);
  background: var(--c-surface);
  min-width: 0;
  height: 48px;
  box-shadow: var(--shadow-float);
  font-size: var(--fs-small);
  flex: 1;
  align-items: center;
  padding: 0 14px;
  font-weight: 800;
  display: flex;
}
.rp__chip-text {
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 18px;
  display: -webkit-box;
  overflow: hidden;
}
.rp__sheet {
  z-index: 20;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  flex-direction: column;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.rp__scroll {
  scrollbar-width: none;
  flex: 1;
  min-height: 0;
  padding: 18px 0 16px;
  overflow-y: auto;
}
.head {
  padding: 0 var(--sp-gutter) 8px;
}
.head__title {
  font-family: 'Nunito Variable', var(--font);
  font-size: var(--fs-title);
  margin: 0 0 2px;
  font-weight: 900;
  line-height: 30px;
}
.head__sub {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 0;
  font-weight: 600;
}
.prog {
  padding: 0 var(--sp-gutter) 10px;
  flex-direction: column;
  gap: 10px;
  display: flex;
}
.prog__text {
  white-space: nowrap;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  flex-wrap: wrap;
  gap: 10px;
  font-weight: 600;
  display: flex;
}
.prog__text b {
  font-weight: 800;
}
.prog__failed {
  color: var(--c-danger);
  font-weight: 800;
}
.prog__finish {
  color: var(--c-text-2);
  margin-left: auto;
}
.prog__finish--late {
  color: var(--c-danger);
  font-weight: 800;
}
.rail {
  flex: none;
  justify-content: center;
  align-self: stretch;
  align-items: center;
  width: 44px;
  display: flex;
  position: relative;
}
.rail:before {
  content: '';
  background: var(--c-line);
  width: 4px;
  margin-left: -2px;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
}
.rail--done:before {
  background: var(--c-success);
  top: 50%;
  bottom: -8px;
}
.sum {
  width: 100%;
  min-height: 64px;
  padding: 0 var(--sp-gutter) 0 10px;
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 12px;
  display: flex;
}
.sum__node {
  background: var(--c-success);
  width: 40px;
  height: 40px;
  box-shadow: 0 3px 0 color-mix(in srgb, var(--c-success) 70%, #000);
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: flex;
  position: relative;
}
.sum__text {
  font-size: var(--fs-body);
  color: var(--c-success);
  flex: 1;
  font-weight: 800;
}
.sum__chev {
  color: var(--c-text-2);
}
.cur {
  padding: 6px var(--sp-gutter) 6px 10px;
  gap: 12px;
  display: flex;
}
.cur .rail {
  align-items: flex-start;
  padding-top: 14px;
}
.cur__node {
  border: 3px solid var(--c-text-1);
  background: var(--c-pin);
  width: 44px;
  height: 44px;
  box-shadow:
    0 0 0 5px color-mix(in srgb, var(--c-pin) 40%, transparent),
    0 3px 0 5px color-mix(in srgb, var(--c-pin) 40%, transparent);
  font-family: 'Nunito Variable', var(--font);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  font-size: 18px;
  font-weight: 900;
  display: flex;
  position: relative;
}
.cur__card {
  min-width: 0;
  padding: 14px var(--sp-card) 16px;
  border: 2px solid var(--c-pin);
  border-radius: var(--r-card);
  background: color-mix(in srgb, var(--c-pin) 14%, var(--c-surface));
  box-shadow: 0 3px 0 color-mix(in srgb, var(--c-pin) 70%, #000);
  flex: 1;
}
.cur__label {
  font-size: var(--fs-caption);
  color: var(--c-nav-ink-2);
  font-weight: 800;
  line-height: 16px;
}
.cur__street {
  font-family: 'Nunito Variable', var(--font);
  font-size: var(--fs-title);
  margin: 4px 0 2px;
  font-weight: 900;
  line-height: 30px;
}
.cur__who {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 0;
  font-weight: 600;
}
.cur__when {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  flex-wrap: wrap;
  align-items: baseline;
  gap: 10px;
  margin: 10px 0 0;
  font-weight: 600;
  display: flex;
}
.cur__when b {
  white-space: nowrap;
  font-family: 'Nunito Variable', var(--font);
  font-size: var(--fs-title);
  color: var(--c-text-1);
  font-weight: 900;
}
.cur__note {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  gap: 8px;
  margin: 10px 0 0;
  font-weight: 600;
  display: flex;
}
.cur__note :deep(.icon) {
  color: var(--c-warning);
  margin-top: 2px;
}
.dock {
  padding: 12px var(--sp-gutter) 34px;
  border-top: 2px solid var(--c-line);
  background: var(--c-surface);
  flex: none;
  gap: 10px;
  display: flex;
}
.cur__top {
  align-items: flex-start;
  gap: 12px;
  display: flex;
}
.cur__id {
  flex: 1;
  min-width: 0;
}
.call {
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
.cur__when .cur__late {
  color: var(--c-danger);
}
</style>
