<script lang="ts">
const CURRENT_INDEX = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { demoDestinations, demoRoute } from '@/modules/data/demo-route'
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
const isStarted = computed(() => props.screen !== `planned`)
const stopStatuses = computed(() =>
  demoDestinations.map((destination, index) => (isStarted.value && index < CURRENT_INDEX ? `completed` : `pending`)),
)
const clockTime = computed(() => (props.screen === `planned` ? `8:40` : props.screen === `hint` ? `9:52` : `9:50`))
const stopFocus: MapPoint[] = [
  {
    x: currentStop.x - 60,
    y: currentStop.y - 70,
  },
  {
    x: currentStop.x + 60,
    y: currentStop.y + 70,
  },
]
</script>

<template>
  <PuoShell
    :head="screen === `stop` || screen === `hint` ? `push` : `dock`"
    :time="clockTime"
    :tab="screen === `planned` || screen === `live` ? `map` : ``"
    :title="screen === `stop` ? currentStop.street : `Edit route`"
    :sub="screen === `stop` ? `${currentStop.customer} · ${currentStop.pieces} ${currentStop.pieces === 1 ? 'piece' : 'pieces'}` : `Route 0001 · 15 destinations · map`"
  >
    <template #under>
      <MapView
        class="puo-map"
        :statuses="stopStatuses"
        :current="screen === `stop` || screen === `live` ? CURRENT_INDEX : -1"
        :started="isStarted"
        :focus="screen === `stop` ? stopFocus : undefined"
        :inset-top="screen === `stop` ? 120 : 110"
        :inset-bottom="screen === `stop` ? 330 : screen === `hint` ? 150 : 330"
      />
      <div class="puo-fade"></div>
    </template>
    <template #right>
      <button v-if="screen === `stop`" class="puo-icon" type="button" aria-label="Map layers">
        <Icon name="layers" :size="20" />
      </button>
      <button v-if="screen === `hint`" class="puo-icon" type="button" aria-label="Show list">
        <Icon name="list" :size="20" />
      </button>
    </template>
    <template #default>
      <div class="mp-tools">
        <button v-if="screen === `hint`" class="puo-icon" type="button" aria-label="Full screen map">
          <Icon name="layers" :size="20" />
        </button>
        <button class="puo-icon" type="button" aria-label="Center on my location">
          <Icon name="locate" :size="20" />
        </button>
        <button v-if="screen === `hint`" class="puo-icon puo-icon--on" type="button" aria-label="Map hint">
          <Icon name="info" :size="20" />
        </button>
      </div>
      <section v-if="screen === `planned` || screen === `live`" class="mp-card">
        <div class="mp-card__head">
          <span class="mp-card__t">
            <b>{{ demoRoute.name }}</b>
            <small v-if="screen === `planned`">Starting: today, 9:00 AM · in 20 min</small>
            <small v-else>Finishing: 12:40 PM · 12 destinations left</small>
          </span>
          <button class="puo-icon" type="button" aria-label="Route details">
            <Icon name="info" :size="20" />
          </button>
        </div>
        <div v-if="screen === `live`" class="mp-card__big">
          <span>
            <small>Against plan</small>
            <b class="puo-ok">−5 min</b>
          </span>
          <span>
            <small>Next · {{ currentStop.street }}</small>
            <b>09:55</b>
          </span>
        </div>
        <div v-else class="mp-card__facts">
          <span>
            <small>Duration</small>
            <b>{{ demoRoute.duration }}</b>
          </span>
          <span>
            <small>Distance</small>
            <b>{{ demoRoute.distance }}</b>
          </span>
          <span>
            <small>Destinations</small>
            <b>15</b>
          </span>
        </div>
        <div class="mp-card__act">
          <button class="puo-go" type="button"><Icon :name="screen === `planned` ? `route` : `navigate`" :size="22" /> {{ screen === `planned` ? `Start route` : `Navigate` }}</button>
          <button class="puo-icon mp-sq" type="button" aria-label="Destinations list">
            <Icon name="list" :size="20" />
          </button>
          <button class="puo-icon mp-sq" type="button" aria-label="Route actions">
            <Icon name="more" :size="20" />
          </button>
        </div>
      </section>
      <section v-else-if="screen === `stop`" class="mp-card mp-card--stop">
        <div class="mp-street">
          <StreetView />
          <span class="mp-street__tag"><Icon name="image" :size="14" /> Street view</span>
        </div>
        <div class="mp-card__facts">
          <span>
            <small>ETA</small>
            <b>9:55</b>
            <em class="puo-blue">Early 5 min</em>
          </span>
          <span>
            <small>Window</small>
            <b>10–11</b>
            <em>{{ formatTimeWindow(currentStop.window).slice(-2) }}</em>
          </span>
          <span>
            <small>Service time</small>
            <b>5 min</b>
            <em>at the door</em>
          </span>
        </div>
        <div class="mp-card__act">
          <button class="puo-go" type="button"><Icon name="navigate" :size="22" /> Navigate</button>
          <button class="puo-icon mp-sq" type="button" aria-label="Destination info">
            <Icon name="info" :size="20" />
          </button>
          <button class="puo-icon mp-sq" type="button" aria-label="Destination actions">
            <Icon name="more" :size="20" />
          </button>
        </div>
      </section>
      <template v-else>
        <div class="puo-toast mp-toast">
          <Icon name="pin" :size="20" />
          <span>Long-press the map to add a destination</span>
        </div>
        <section class="mp-bar">
          <div class="puo-search mp-search">
            <Icon name="plus" :size="20" />
            <span>Enter address</span>
            <button class="puo-ev__more" type="button" aria-label="Dictate address">
              <Icon name="mic" :size="20" />
            </button>
            <button class="puo-ev__more" type="button" aria-label="Scan address">
              <Icon name="camera" :size="20" />
            </button>
          </div>
          <div class="puo-pair">
            <button class="puo-sec" type="button"><Icon name="sliders" :size="20" /> Settings</button>
            <button class="puo-go" type="button">Done</button>
          </div>
        </section>
      </template>
    </template>
  </PuoShell>
</template>

<style scoped>
.mp-tools {
  z-index: 6;
  top: 120px;
  right: var(--p-g);
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
}
.mp-card {
  z-index: 6;
  left: var(--p-g);
  right: var(--p-g);
  border: 1px solid var(--p-line);
  background: color-mix(in srgb, var(--p-s1) 96%, transparent);
  border-radius: 20px;
  padding: 16px;
  position: absolute;
  bottom: 100px;
}
.mp-card--stop {
  padding-top: 12px;
  bottom: 34px;
}
.mp-card__head {
  align-items: flex-start;
  gap: 12px;
  display: flex;
}
.mp-card__t {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.mp-card__t b {
  font-size: 17px;
  line-height: 24px;
}
.mp-card__t small {
  color: var(--p-ink-2);
  font-size: 13px;
  line-height: 18px;
}
.mp-card__big {
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
  display: grid;
}
.mp-card__big span {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.mp-card__big small {
  color: var(--p-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  overflow: hidden;
}
.mp-card__big b {
  letter-spacing: -0.03em;
  font-size: 40px;
  line-height: 48px;
}
.mp-card__facts {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 12px;
  display: grid;
}
.mp-card__facts span {
  border-left: 1px solid var(--p-line);
  flex-direction: column;
  min-width: 0;
  padding-left: 12px;
  display: flex;
}
.mp-card__facts span:first-child {
  border-left: none;
  padding-left: 0;
}
.mp-card__facts small {
  color: var(--p-ink-2);
  font-size: 12px;
  line-height: 16px;
}
.mp-card__facts b {
  white-space: nowrap;
  font-size: 20px;
  line-height: 28px;
}
.mp-card__facts em {
  color: var(--p-ink-2);
  font-size: 12px;
  font-style: normal;
  font-weight: 700;
  line-height: 16px;
}
.mp-card__act {
  gap: 8px;
  margin-top: 16px;
  display: flex;
}
.mp-sq {
  background: var(--p-s2);
  border-radius: 16px;
  width: 60px;
  height: 60px;
}
.mp-card--stop .puo-go {
  font-size: 15px;
}
.mp-street {
  border-radius: 12px;
  height: 120px;
  position: relative;
  overflow: hidden;
}
.mp-street__tag {
  background: #121b33cc;
  border-radius: 8px;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  position: absolute;
  bottom: 8px;
  left: 8px;
}
.mp-toast {
  bottom: 220px;
}
.mp-bar {
  z-index: 6;
  padding: 0 var(--p-g) 34px;
  border-top: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 24px 24px 0 0;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.mp-search {
  background: var(--p-bg);
  border-color: #0000;
  margin: 16px 0;
}
</style>
