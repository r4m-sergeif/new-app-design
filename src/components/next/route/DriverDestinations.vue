<script lang="ts">
const visitedCount = 3
</script>

<script setup lang="ts">
import { computed, ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDepot, demoDestinations, demoRoute } from '@/modules/data/demo-route'
import DestinationInfo from '@/components/next/stop/DestinationInfo.vue'
import MenuDrawer from '@/components/next/menu/MenuDrawer.vue'
import RouteReport from '@/components/next/route/RouteReport.vue'
import RouteActionsSheet from '@/components/next/route/RouteActionsSheet.vue'
import { addMinutesToClockTime, estimateRouteFinish } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import DestinationRow from '@/components/next/route/DestinationRow.vue'
import EndRouteSheet from '@/components/next/route/EndRouteSheet.vue'
import type { Destination } from '@/modules/data/demo-route'

interface FilterTab {
  value: string
  label: string
  count: number
}

const props = withDefaults(
  defineProps<{
    classic?: boolean
    late?: boolean
    ending?: boolean
  }>(),
  {
    classic: false,
    late: false,
    ending: false,
  },
)
const lateMinutes = computed(() => (props.late || props.classic ? 12 : 0))
const finish = computed(() => estimateRouteFinish(lateMinutes.value))
const openSheet = ref<string | null>(props.ending ? `finish` : null)
const menuOpen = ref(false)
const reportOpen = ref(false)
const infoIndex = ref<number | null>(null)
function onRouteAction(id: string) {
  openSheet.value = null
  if (id === `details`) reportOpen.value = true
  else if (id === `finish`) openSheet.value = `finish`
}
const legDistance = (destination: Destination) => {
  const index = demoDestinations.indexOf(destination)
  const previous = index > 0 ? demoDestinations[index - 1] : demoDepot
  return `${(Math.hypot(destination.x - previous.x, destination.y - previous.y) / 40 + 0.3).toFixed(1)} mi`
}
const visited = demoDestinations.slice(0, visitedCount)
const nextDestination = demoDestinations[visitedCount]
const upcoming = demoDestinations.slice(4)
const filter = ref(`all`)
const filterTabs = computed<FilterTab[]>(() => [
  {
    value: `upcoming`,
    label: `Upcoming`,
    count: upcoming.length + 1,
  },
  {
    value: `visited`,
    label: `Visited`,
    count: visited.length,
  },
  {
    value: `all`,
    label: `All`,
    count: demoDestinations.length,
  },
])
const showOrigin = computed(() => filter.value === `all`)
const showVisited = computed(() => filter.value !== `upcoming`)
const showUpcoming = computed(() => filter.value !== `visited`)
</script>

<template>
  <NextScope>
    <div class="dest">
      <StatusBar />
      <header class="head" :class="{ 'head--classic': classic }">
        <div class="head__bar">
          <IconButton v-if="classic" class="head__menu" icon="menu" label="Open menu" @click="menuOpen = true" />
          <div class="head__title">
            <h1 class="head__name">{{ demoRoute.name }}</h1>
            <button class="head__sub" type="button">Today · Started {{ demoRoute.start }}<Icon name="chevron-down" :size="16" /></button>
          </div>
          <IconButton icon="search" label="Search destinations" />
          <IconButton v-if="classic" icon="map" label="Show map" />
          <IconButton icon="more-v" label="Route actions" @click="openSheet = `route`" />
        </div>
        <div class="head__progress">
          <div class="head__progress-text">
            <span><b>{{ visited.length }}</b> of {{ demoDestinations.length }} visited</span>
            <span class="head__finish" :class="{ 'head__finish--late': finish.late }">Finish about {{ finish.time }} · {{ finish.delta }}</span>
          </div>
          <ProgressBar :completed="visited.length" :total="demoDestinations.length" />
        </div>
      </header>
      <div class="list dd-list">
        <div v-if="showOrigin" class="origin">
          <span class="origin__index">
            <Icon name="home" :size="14" :stroke="2.2" />
          </span>
          <div class="origin__main">
            <span class="origin__title">Origin</span>
            <span class="origin__meta">{{ demoDepot.street }}</span>
          </div>
          <span class="origin__time">{{ demoRoute.start }}</span>
        </div>
        <template v-if="showVisited">
          <div v-for="(destination, index) in visited" :key="destination.id" class="item">
            <DestinationRow
              :destination="destination"
              status="completed"
              :extra="classic ? legDistance(destination) : undefined"
              :last="filter === `visited` && index === visited.length - 1"
              @click="infoIndex = demoDestinations.indexOf(destination)"
            />
            <span class="item__tools">
              <IconButton icon="more-v" label="Destination actions" />
            </span>
          </div>
        </template>
        <template v-if="showUpcoming">
          <div class="next">
            <span class="next__index">
              <Icon name="flag" :size="14" :stroke="2.6" />
            </span>
            <article class="next__card">
              <div class="next__top" @click="infoIndex = demoDestinations.indexOf(nextDestination)">
                <div class="next__titles">
                  <span class="next__label">Next · ETA {{ lateMinutes ? addMinutesToClockTime(nextDestination.eta, lateMinutes) : nextDestination.eta }}</span>
                  <span v-if="lateMinutes" class="next__late">+{{ lateMinutes }} min</span>
                  <h2 class="next__street">{{ nextDestination.street }}</h2>
                  <p class="next__city">{{ nextDestination.city }}</p>
                </div>
                <span class="item__tools next__more" @click.stop>
                  <IconButton icon="more-v" label="Destination actions" />
                </span>
              </div>
              <div class="next__chips">
                <span class="next__chip"><Icon name="clock" :size="15" />{{ nextDestination.window }}</span>
                <span class="next__chip"><Icon name="box" :size="15" />{{ nextDestination.pieces }}</span>
                <span class="next__chip"><Icon name="route" :size="15" />{{ legDistance(nextDestination) }}</span>
              </div>
              <div v-if="classic" class="next__actions">
                <AppButton size="small" icon="navigate" block>Navigate</AppButton>
                <AppButton variant="secondary" size="small" icon="flag" block>Arrived</AppButton>
              </div>
              <div v-else class="next__actions">
                <AppButton variant="secondary" size="small" icon="navigate" block>Navigate</AppButton>
                <IconButton icon="phone" label="Call" />
              </div>
            </article>
          </div>
          <div v-for="(destination, index) in upcoming" :key="destination.id" class="item">
            <DestinationRow
              :destination="destination"
              :late="lateMinutes"
              :extra="classic ? legDistance(destination) : undefined"
              :last="index === upcoming.length - 1"
              @click="infoIndex = demoDestinations.indexOf(destination)"
            />
            <span class="item__tools">
              <IconButton icon="more-v" label="Destination actions" />
            </span>
          </div>
        </template>
      </div>
      <footer v-if="classic" class="foot foot--end">
        <p class="foot__finish">
          <span>Predicted finish</span>
          <b :class="{ foot__late: finish.late }">{{ finish.late ? `${finish.delta} · ${finish.time}` : finish.time }}</b>
        </p>
        <AppButton variant="danger" icon="flag" block @click="openSheet = `finish`">End Route</AppButton>
      </footer>
      <footer v-else class="foot">
        <AppButton icon="navigate" block>Navigate</AppButton>
        <IconButton icon="map" label="Show map" />
      </footer>
    </div>
    <RouteActionsSheet v-if="openSheet === `route`" @pick="onRouteAction" @close="openSheet = null" />
    <EndRouteSheet v-if="openSheet === `finish`" :delay="lateMinutes" @end="openSheet = null" @keep="openSheet = null" />
    <MenuDrawer v-if="menuOpen" class="over" bare @close="menuOpen = false" />
    <RouteReport v-if="reportOpen" class="over" state="started" @back="reportOpen = false" />
    <DestinationInfo v-if="!(infoIndex === null)" class="over" :index="infoIndex" @close="infoIndex = null" />
  </NextScope>
</template>

<style scoped>
.dest {
  background: var(--c-surface);
  flex-direction: column;
  padding-top: 54px;
  display: flex;
  position: absolute;
  inset: 0;
}
.head {
  padding: 8px var(--sp-gutter) 14px;
  border-bottom: 1px solid var(--c-line);
  flex-direction: column;
  flex: none;
  gap: 16px;
  display: flex;
}
.head__bar {
  align-items: flex-start;
  gap: 12px;
  display: flex;
}
.head__title {
  flex-direction: column;
  flex: 1;
  align-items: flex-start;
  min-width: 0;
  display: flex;
}
.head__name {
  margin: 0;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.head__sub {
  cursor: pointer;
  color: var(--c-text-2);
  background: 0 0;
  border: none;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
  padding: 0;
  display: inline-flex;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.head__progress {
  flex-direction: column;
  gap: 10px;
  display: flex;
}
.head__progress-text {
  white-space: nowrap;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 12px;
  display: flex;
}
.head__progress-text b {
  color: var(--c-text-1);
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.head__finish {
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.head__finish--late {
  color: var(--c-danger);
  font-weight: var(--fw-strong);
}
.item {
  align-items: flex-start;
  display: flex;
  position: relative;
}
.item > :deep(:first-child) {
  cursor: pointer;
  flex: 1;
  min-width: 0;
}
.item__tools {
  flex: none;
  display: flex;
  /* the 44px button centred on the first line of the address: row padding 14 + half the line − half the button */
  padding-top: calc(14px + var(--ts-headline-lh) / 2 - 22px);
}
.item :deep(.row__window),
.item :deep(.itin__window),
.item :deep(.lg__window),
.item :deep(.tt__window) {
  display: none;
}
.item :deep(.row) {
  padding-right: 4px;
}
.item__tools :deep(.icon-btn) {
  width: 32px;
  height: 44px;
  color: var(--c-text-2);
  background: 0 0;
  border-color: #0000;
}
.head--classic .head__bar {
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
}
.head--classic .head__title {
  flex-basis: 100%;
  order: 1;
}
.head__menu {
  margin-right: auto;
}
.foot--end {
  flex-direction: column;
  align-items: stretch;
  gap: 10px;
  padding-top: 12px;
}
.foot__finish {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin: 0;
  display: flex;
}
.foot__finish b {
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
}
.foot__finish b.foot__late {
  color: var(--c-danger);
}
.over {
  z-index: 80;
}
.list {
  --mk: 24px;   /* the round markers on the rail (origin, done, next) */
  --rail-x: calc(var(--sp-gutter) + var(--mk) / 2);
  --rail-w: 2px;
  scrollbar-width: none;
  flex: 1;
  min-height: 0;
  padding: 6px 0 12px;
  overflow-y: auto;
}
.origin {
  min-height: 78px;
  padding: 14px var(--sp-gutter);
  align-items: flex-start;
  gap: 12px;
  display: flex;
  position: relative;
}
.origin:before {
  content: '';
  z-index: 1;
  top: calc(14px + (var(--ts-headline-lh) + var(--mk)) / 2);   /* the marker's bottom */
  bottom: -14px;
  left: calc(var(--rail-x) - var(--rail-w) / 2);
  width: var(--rail-w);
  background: var(--c-line);
  border-radius: 1px;
  position: absolute;
}
.origin__index,
.next__index {
  margin-left: calc(var(--rail-x) - var(--sp-gutter) - var(--mk) / 2);
}
/* the markers sit on the centre line of their row's first line: the address (origin) or the 22px "Next" label */
.origin__index {
  margin-top: calc((var(--ts-headline-lh) - var(--mk)) / 2);
}
.next__index {
  margin-top: calc((22px - var(--mk)) / 2);
  position: relative;
  z-index: 2;
}
.origin__index {
  background: var(--c-nav-bg);
  color: #fff;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: var(--mk);
  height: var(--mk);
  display: flex;
}
.origin__main {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding-top: 0;
  display: flex;
}
.origin__title {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.origin__meta {
  color: var(--c-text-2);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.origin__time {
  font-variant-numeric: tabular-nums;
  flex: none;
  padding-top: calc((var(--ts-headline-lh) - var(--ts-body-strong-lh)) / 2);
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.next {
  /* the next destination is a selected row: the pressed / selected colour across the list, the text on the
     same line as the other rows (no card around it) */
  background: var(--c-pressed);
  padding: 14px var(--sp-gutter);
  align-items: flex-start;
  gap: 12px;
  display: flex;
  position: relative;
}
.next:before,
:is(.origin, .item) + .next:after {
  content: '';
  z-index: 1;
  top: calc(14px + (22px + var(--mk)) / 2);   /* the marker's bottom */
  bottom: -14px;
  left: calc(var(--rail-x) - var(--rail-w) / 2);
  width: var(--rail-w);
  background: var(--c-line);
  border-radius: 1px;
  position: absolute;
}
:is(.origin, .item) + .next:after {
  height: calc(14px + (22px - var(--mk)) / 2 - 4px);
  top: 0;
  bottom: auto;
}
.next__index {
  background: var(--c-primary);
  width: var(--mk);
  height: var(--mk);
  box-shadow: 0 0 0 4px var(--c-primary-soft);
  color: #fff;
  font-size: 15px;
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: flex;
}
.next__card {
  min-width: 0;
  flex-direction: column;
  flex: 1;
  gap: 12px;
  display: flex;
}
.next__top {
  cursor: pointer;
  gap: 12px;
  display: flex;
}
.next__titles {
  flex: 1;
  min-width: 0;
}
.next__label {
  background: var(--c-primary);
  color: #fff;
  height: 22px;
  font-variant-numeric: tabular-nums;
  border-radius: 999px;
  align-items: center;
  padding: 0 8px;
  display: inline-flex;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.next__late {
  background: var(--c-danger-soft);
  height: 22px;
  color: var(--c-danger);
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  border-radius: 999px;
  align-items: center;
  margin-left: 6px;
  padding: 0 8px;
  display: inline-flex;
}
.next__street {
  margin: 6px 0 0;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.next__city {
  color: var(--c-text-2);
  margin: 0;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.next__more {
  /* the other rows' ⋮ column (to the list's right edge) and the centre line of the 22px "Next" label */
  align-self: flex-start;
  margin: calc(11px - 22px) calc(0px - var(--sp-gutter)) 0 0;
  padding-top: 0;
}
.next__chips {
  flex-wrap: wrap;
  gap: 6px;
  display: flex;
}
.next__chip {
  background: var(--c-surface);   /* white on the selected row's tint (surface-2 got lost in it) */
  height: 28px;
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  border-radius: 999px;
  align-items: center;
  gap: 5px;
  padding: 0 10px;
  display: inline-flex;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.next__actions {
  align-items: center;
  gap: 8px;
  display: flex;
}
.next__actions :deep(.icon-btn) {
  width: 44px;
  height: 44px;
}
.foot {
  padding: 14px var(--sp-gutter) 34px;
  border-top: 1px solid var(--c-line);
  background: var(--c-surface);
  flex: none;
  align-items: center;
  gap: 10px;
  display: flex;
}
.foot :deep(.icon-btn) {
  width: 56px;
  height: 56px;
}
.head__progress-text > span {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
</style>

<style>
.r4m-next.t-here .dd-list.list {
  --rail-x: calc(var(--sp-gutter) + 14px);
  --mk: 28px;
}
.t-here .dd-list .origin__index,
.t-here .dd-list .next__index {
  width: 28px;
  height: 28px;
}
.t-here .dd-list .origin:before,
.t-here .dd-list .next:before {
  top: 42px;
  bottom: -22px;
}
.t-here .dd-list .item:has(+ .next) .itin:before {
  bottom: -14px;
}
.r4m-next .dd-list.list .item__tools .icon-btn {
  box-shadow: none;
}
.r4m-next.t-hivis .dd-list.list {
  --rail-x: 32px;
  --rail-w: 4px;
}
.r4m-next.t-hivisent .dd-list.list {
  --rail-x: 30px;
  --rail-w: 3px;
}
.t-meridian .dd-list .item {
  border-bottom: 1px solid var(--c-line);
}
.t-meridian .dd-list .item .lg {
  border-bottom: none;
}
.t-meridian .dd-list .origin:before,
.t-meridian .dd-list .next:before {
  display: none;
}
</style>
