<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import WfoShell from '@/components/concepts/wayfinding/WfoShell.vue'
import type { VehiclePose } from '@/types/wayfinding'

defineProps<{
  screen?: string
}>()
const currentStop = demoDestinations[currentStopIndex]
const statuses = demoDestinations.map((_, index) => (index < currentStopIndex ? `completed` : `pending`))
const vehicle: VehiclePose = {
  x: 271,
  y: 432,
  angle: 18,
}
</script>

<template>
  <WfoShell bare dark time="9:51">
    <template #under>
      <MapView
        v-if="screen === `overview`"
        class="wfo-fill"
        :statuses="statuses"
        :current="currentStopIndex"
        started
        :vehicle="vehicle"
        :inset-top="250"
        :inset-bottom="230"
        :pad="36"
        dots
      />
      <MapView
        v-else-if="screen === `free`"
        class="wfo-fill"
        :statuses="statuses"
        :current="currentStopIndex"
        started
        :vehicle="vehicle"
        :focus="[demoDestinations[5], demoDestinations[7], demoDestinations[8]]"
        :inset-top="250"
        :inset-bottom="230"
        :pad="20"
      />
      <MapView
        v-else
        class="wfo-fill"
        :statuses="statuses"
        :current="currentStopIndex"
        started
        mode="nav"
        :vehicle="vehicle"
        :inset-top="300"
        :inset-bottom="230"
      />
    </template>
    <template #default>
      <header class="wfo-turn">
        <span class="wfo-turn__icon">
          <Icon name="turn-right" :size="56" :stroke="2.6" />
        </span>
        <span class="wfo-turn__txt">
          <span class="wfo-turn__verb">Turn right in</span>
          <b class="wfo-turn__dist">0.2 mi</b>
          <span class="wfo-turn__street">onto {{ currentStop.street2 }}</span>
        </span>
      </header>
      <div class="wfo-mapbtns wn-btns">
        <button
          class="wfo-round wfo-round--float"
          :class="{ 'wfo-round--on': screen === `mute` }"
          type="button"
          :aria-label="screen === `mute` ? `Unmute voice` : `Mute voice`"
        >
          <span class="wn-vol" :class="{ off: screen === `mute` }">
            <Icon name="volume" :size="20" />
          </span>
        </button>
        <button
          class="wfo-round wfo-round--float"
          :class="{ 'wfo-round--on': screen === `overview` }"
          type="button"
          aria-label="Route overview"
        >
          <Icon name="route" :size="20" />
        </button>
        <button class="wfo-round wfo-round--float" type="button" aria-label="Map layers">
          <Icon name="layers" :size="20" />
        </button>
      </div>
      <div v-if="screen === `live`" class="wfo-toast wn-toast">
        <Icon name="flag" :size="20" />
        <span>Next: {{ currentStop.street }}</span>
      </div>
      <div v-if="screen === `late`" class="wfo-toast wn-toast wn-toast--bad">
        <Icon name="alert" :size="20" />
        <span>Heavy traffic · +12 min</span>
      </div>
      <div v-if="screen === `mute`" class="wfo-toast wn-toast">
        <span class="wn-vol off">
          <Icon name="volume" :size="20" />
        </span>
        <span>Voice muted</span>
        <button type="button">Unmute</button>
      </div>
      <button v-if="screen === `free` || screen === `overview`" class="wfo-pill wn-pill" type="button"><Icon name="navigate" :size="18" /> Re-center</button>
      <div v-if="screen === `overview`" class="wn-left"><b>12 destinations left</b> · back by 12:40 PM</div>
      <section class="wfo-navfoot">
        <div class="wfo-navfoot__row">
          <span v-if="screen === `late`" class="wfo-navfoot__eta"><b class="wfo-bad">10:07</b> arrive · 17 min · 0.6 mi<small>Window 10–11 AM · <span class="wfo-bad">+12 min</span></small><small class="wfo-bad">Finish about 12:52 PM · +12 min</small></span>
          <span v-else class="wfo-navfoot__eta"><b>9:55</b> arrive · 5 min · 0.6 mi<small>5 min before the window · 10–11 AM</small><small>Finish about 12:40 PM · on plan</small></span>
          <button class="wfo-round" type="button" aria-label="End navigation">
            <Icon name="close" :size="22" />
          </button>
        </div>
        <div class="wfo-arriving">
          <i :style="{ width: `62%` }"></i>
          <span>{{ currentStop.street }} · {{ currentStop.customer }}</span>
          <button type="button">Arrived</button>
        </div>
      </section>
    </template>
    <template v-if="screen === `exit`" #over>
      <div class="wfo-scrim"></div>
      <section class="wfo-sheet">
        <span class="wfo-sheet__grab"></span>
        <p class="wfo-kicker">Drive to {{ currentStop.street }} · 0.6 mi left</p>
        <h2 class="wfo-verb wfo-verb--mid">Stop<br />navigating?</h2>
        <p class="wfo-sub">You can resume guidance from the destination card at any time.</p>
        <div class="wn-sheetbtns">
          <button class="wfo-ghost wfo-go--wide" type="button">Keep driving</button>
          <button class="wfo-go wfo-go--wide" type="button"><Icon name="close" :size="20" /> Exit navigation</button>
        </div>
      </section>
    </template>
  </WfoShell>
</template>

<style scoped>
.wn-btns {
  top: 268px;
}
.wn-toast {
  top: 256px;
  right: calc(var(--w-g) + 64px);
}
.wn-toast--bad > svg {
  color: #ff8a7a;
}
.wn-vol {
  display: inline-flex;
  position: relative;
}
.wn-vol.off:after {
  content: '';
  background: currentColor;
  width: 24px;
  height: 2px;
  position: absolute;
  top: 9px;
  left: -2px;
  transform: rotate(-45deg);
}
.wfo-toast .wn-vol {
  color: var(--w-go);
  flex: none;
}
.wn-pill {
  left: var(--w-g);
  bottom: 196px;
}
.wn-left {
  z-index: 5;
  left: var(--w-g);
  background: var(--w-paper);
  color: var(--w-ink-2);
  border-radius: 12px;
  padding: 8px 14px;
  font-size: 13px;
  line-height: 18px;
  position: absolute;
  top: 256px;
  box-shadow: 0 4px 14px #1e2b482e;
}
.wn-left b {
  color: var(--w-ink);
}
.wn-sheetbtns {
  flex-direction: column;
  gap: 8px;
  margin-top: 24px;
  display: flex;
}
.wn-sheetbtns > :deep(*) {
  flex: none;
}
</style>
