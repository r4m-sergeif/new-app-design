<script lang="ts">
const CURRENT_INDEX = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { formatTimeWindow } from '@/modules/utils/map-projection-and-time'
import PuoShell from '@/components/concepts/pulse/PuoShell.vue'

interface MapPoint {
  x: number
  y: number
}

const props = defineProps<{
  screen?: string
}>()
const currentStop = demoDestinations[CURRENT_INDEX]
const stopStatuses = demoDestinations.map((destination, index) => (index < CURRENT_INDEX ? `completed` : `pending`))
const vehicle = {
  x: 271,
  y: 432,
  angle: 18,
}
const mapMode = computed(() => (props.screen === `live` || props.screen === `muted` ? `nav` : `overview`))
const mapFocus = computed<MapPoint[] | undefined>(() =>
  props.screen === `pan`
    ? [
        {
          x: 300,
          y: 330,
        },
        {
          x: 380,
          y: 420,
        },
      ]
    : undefined,
)
const toPaddedClock = (time: string) => time.replace(/ [AP]M/, ``).padStart(5, `0`)
</script>

<template>
  <PuoShell head="none" time="9:51">
    <template #under>
      <MapView
        class="puo-map"
        :statuses="stopStatuses"
        :current="CURRENT_INDEX"
        started
        :mode="mapMode"
        :vehicle="vehicle"
        :focus="mapFocus"
        :inset-top="screen === `overview` ? 150 : 250"
        :inset-bottom="screen === `overview` ? 330 : 300"
      />
      <div class="puo-fade"></div>
    </template>
    <template #default>
      <section class="nv-top" :class="{ 'nv-top--slim': screen === `overview` }">
        <div class="nv-top__time">
          <span>
            <b>09:55</b>
            <small>ETA · {{ currentStop.street }}</small>
          </span>
          <span class="nv-delta">−5 min</span>
        </div>
        <div v-if="!(screen === `overview`)" class="nv-top__turn">
          <Icon name="turn-right" :size="34" :stroke="2.6" />
          <span class="nv-top__txt">
            <b>0.2 mi</b>
            <span>Right onto {{ currentStop.street2 }}</span>
          </span>
        </div>
      </section>
      <div class="nv-tools" :class="{ 'nv-tools--slim': screen === `overview` }">
        <template v-if="!(screen === `overview`)">
          <button
            class="puo-icon nv-tool"
            :class="{ 'nv-tool--off': screen === `muted` }"
            type="button"
            :aria-label="screen === `muted` ? `Unmute` : `Mute`"
          >
            <Icon name="volume" :size="22" />
            <i v-if="screen === `muted`" class="nv-slash"></i>
          </button>
          <button class="puo-icon nv-tool" type="button" aria-label="Route overview">
            <Icon name="route" :size="22" />
          </button>
        </template>
        <button class="puo-icon nv-tool" type="button" aria-label="Map layers">
          <Icon name="layers" :size="22" />
        </button>
      </div>
      <div v-if="screen === `live`" class="puo-toast nv-toast">
        <Icon name="flag" :size="20" />
        <span>Next: {{ currentStop.street }} · {{ currentStop.customer }}</span>
      </div>
      <div v-else-if="screen === `muted`" class="puo-toast nv-toast">
        <Icon name="volume" :size="20" />
        <span>Voice guidance muted</span>
        <button type="button">Unmute</button>
      </div>
      <button v-else-if="screen === `pan`" class="nv-recenter" type="button"><Icon name="navigate" :size="20" /> Re-center</button>
      <section class="nv-bot">
        <template v-if="screen === `overview`">
          <p class="puo-cap nv-cap">Next on the route</p>
          <div
            v-for="destination in demoDestinations.slice(CURRENT_INDEX, 7)"
            :key="destination.id"
            class="nv-up"
            :class="{ 'nv-up--now': destination.id === currentStop.id }"
          >
            <span class="nv-up__t">{{ toPaddedClock(destination.eta) }}</span>
            <span class="nv-up__s">{{ destination.street }}</span>
            <span class="nv-up__w">{{ formatTimeWindow(destination.window) }}</span>
          </div>
          <div class="nv-pair">
            <button class="puo-sec puo-sec--sq" type="button" aria-label="Exit navigation">
              <Icon name="close" :size="20" />
            </button>
            <button class="puo-go" type="button"><Icon name="navigate" :size="20" /> Back to guidance</button>
          </div>
        </template>
        <template v-else>
          <div class="nv-left">
            <span>
              <b>4 min</b>
              <small>left</small>
            </span>
            <span>
              <b>0.6 mi</b>
              <small>to go</small>
            </span>
            <span>
              <b>12:40</b>
              <small>back</small>
            </span>
          </div>
          <div class="nv-dest">
            <span class="puo-ev__b">
              <b>{{ currentStop.street }}</b>
              <small>{{ currentStop.customer }} · window {{ formatTimeWindow(currentStop.window) }}</small>
            </span>
            <button class="puo-icon" type="button" aria-label="Exit navigation">
              <Icon name="close" :size="20" />
            </button>
          </div>
          <button class="puo-sec nv-arrived" type="button"><Icon name="flag" :size="20" /> Arrived</button>
        </template>
      </section>
    </template>
  </PuoShell>
</template>

<style scoped>
.nv-top {
  z-index: 5;
  top: 52px;
  left: var(--p-g);
  right: var(--p-g);
  border: 1px solid var(--p-line);
  background: color-mix(in srgb, var(--p-s1) 94%, transparent);
  border-radius: 16px;
  position: absolute;
}
.nv-top__time {
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  display: flex;
}
.nv-top__turn {
  border-top: 1px solid var(--p-line);
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  display: flex;
}
.nv-top__time span:first-child {
  flex-direction: column;
  display: flex;
}
.nv-top__time b {
  letter-spacing: -0.03em;
  font-size: 34px;
  font-weight: 700;
  line-height: 44px;
}
.nv-top__time small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.nv-delta {
  color: var(--p-ok);
  font-size: 22px;
  font-weight: 700;
}
.nv-top__txt {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.nv-top__txt b {
  white-space: nowrap;
  font-size: 34px;
  line-height: 40px;
}
.nv-top__txt span {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 17px;
  font-weight: 700;
  overflow: hidden;
}
.nv-tools {
  z-index: 5;
  top: 272px;
  right: var(--p-g);
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
}
.nv-tools--slim {
  top: 160px;
}
.nv-tool {
  border-radius: 14px;
  width: 52px;
  height: 52px;
  position: relative;
}
.nv-tool--off {
  border-color: var(--p-warn);
  color: var(--p-warn);
}
.nv-slash {
  background: currentColor;
  border-radius: 2px;
  width: 30px;
  height: 2.5px;
  position: absolute;
  transform: rotate(-45deg);
}
.nv-toast {
  bottom: 318px;
}
.nv-recenter {
  z-index: 6;
  left: var(--p-g);
  background: var(--p-go);
  height: 44px;
  color: var(--p-go-ink);
  cursor: pointer;
  border: none;
  border-radius: 22px;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  font-size: 15px;
  font-weight: 800;
  display: inline-flex;
  position: absolute;
  bottom: 318px;
  box-shadow: 0 8px 24px #00000059;
}
.nv-bot {
  z-index: 5;
  left: var(--p-g);
  right: var(--p-g);
  border: 1px solid var(--p-line);
  background: color-mix(in srgb, var(--p-s1) 96%, transparent);
  border-radius: 20px;
  padding: 16px;
  position: absolute;
  bottom: 34px;
}
.nv-left {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  display: grid;
}
.nv-left span {
  flex-direction: column;
  display: flex;
}
.nv-left b {
  white-space: nowrap;
  font-size: 22px;
  line-height: 28px;
}
.nv-left small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.nv-dest {
  border-top: 1px solid var(--p-line);
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  padding-top: 8px;
  display: flex;
}
.nv-arrived {
  width: 100%;
  margin-top: 12px;
}
.nv-cap {
  margin: 0 0 4px;
}
.nv-up {
  border-bottom: 1px solid var(--p-line);
  min-height: 44px;
  color: var(--p-ink-2);
  grid-template-columns: 52px 1fr auto;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  display: grid;
}
.nv-up--now {
  color: var(--p-ink);
  font-weight: 700;
}
.nv-up--now .nv-up__t {
  color: var(--p-pin);
}
.nv-up__t {
  font-weight: 700;
}
.nv-up__s {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.nv-up__w {
  color: var(--p-ink-3);
  white-space: nowrap;
  font-size: 12px;
}
.nv-pair {
  gap: 8px;
  margin-top: 16px;
  display: flex;
}
</style>
