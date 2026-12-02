<script lang="ts">
const currentStopIndex = 3

/** Width of the map viewport (MAP_VIEWPORT_SIZE.w). */
const viewportWidth = 368
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import { createMapProjection } from '@/modules/utils/map-projection-and-time'
import DloBase from '@/components/concepts/daylight/DloBase.vue'
import type { DloScene, MapPoint, MapVehicle } from '@/types/daylight'

/** A label pinned to map point `p`. */
interface MapTag {
  p: MapPoint
  cap: string
  text: string
}

const props = defineProps<{
  screen?: 'nav' | 'free' | 'over' | 'exit'
}>()
const currentStop = demoDestinations[currentStopIndex]
const vehicle: MapVehicle = {
  x: 262,
  y: 470,
  angle: 30,
}
const midpoint = {
  x: (vehicle.x + currentStop.x) / 2,
  y: (vehicle.y + currentStop.y) / 2,
}
const drivingFocus = [
  vehicle,
  currentStop,
  {
    x: midpoint.x - 45,
    y: midpoint.y - 60,
  },
  {
    x: midpoint.x + 45,
    y: midpoint.y + 60,
  },
]
const isDriving = computed(() => props.screen === `nav` || props.screen === `exit`)
const scene = computed<DloScene>(() =>
  isDriving.value
    ? {
        mode: `nav`,
        focus: drivingFocus,
        pad: 28,
        insetTop: 170,
        insetBottom: 330,
      }
    : props.screen === `free`
      ? {
          mode: `overview`,
          focus: [
            {
              x: 300,
              y: 330,
            },
            demoDestinations[5],
            demoDestinations[6],
            vehicle,
          ],
          pad: 70,
          insetTop: 170,
          insetBottom: 120,
        }
      : {
          mode: `overview`,
          focus: undefined,
          pad: 40,
          insetTop: 180,
          insetBottom: 190,
        },
)
const project = computed(() => createMapProjection(scene.value))
const tagSide = (point: MapPoint) =>
  isDriving.value || project.value(point).x > viewportWidth * 0.55 ? `left` : `right`
const mapTags = computed((): MapTag[] =>
  isDriving.value
    ? [
        {
          p: currentStop,
          cap: `5 min`,
          text: currentStop.street,
        },
      ]
    : props.screen === `free`
      ? [
          {
            p: demoDestinations[5],
            cap: `Later · 10:21`,
            text: demoDestinations[5].street,
          },
        ]
      : [
          {
            p: currentStop,
            cap: `Next · 9:55`,
            text: currentStop.street,
          },
          {
            p: demoDestinations[9],
            cap: `Farthest · 11:17`,
            text: demoDestinations[9].street,
          },
          {
            p: demoDepot,
            cap: `Back 12:40`,
            text: `Depot`,
          },
        ],
)
</script>

<template>
  <DloBase
    time="9:51"
    map="started"
    :mode="scene.mode"
    :vehicle="vehicle"
    :focus="scene.focus"
    :pad="scene.pad"
    :inset-top="scene.insetTop"
    :inset-bottom="scene.insetBottom"
    :scrim="screen === `exit`"
  >
    <div
      v-for="tag in mapTags"
      :key="tag.text"
      class="tag"
      :class="`tag--${tagSide(tag.p)}`"
      :style="{ left: `${project(tag.p).x}px`, top: `${project(tag.p).y}px` }"
    >
      <span class="tag__dot" :class="{ 'tag__dot--navy': tag.p === demoDepot }"></span>
      <span class="tag__body gl">
        <small>{{ tag.cap }}</small>
        <b>{{ tag.text }}</b>
      </span>
    </div>
    <header class="turn gl">
      <span class="turn__icon">
        <Icon name="turn-right" :size="30" />
      </span>
      <span>
        <b>0.2 mi</b>
        <small>Right onto {{ currentStop.street2 }}</small>
      </span>
    </header>
    <div class="side">
      <button
        class="round gl"
        :class="{ 'round--off': screen === `free` }"
        type="button"
        :aria-label="screen === `free` ? `Sound off` : `Sound on`"
      >
        <Icon name="volume" :size="20" />
      </button>
      <button v-if="screen === `over`" class="round gl" type="button" aria-label="North up">
        <Icon name="navigate" :size="20" class="north" />
      </button>
      <button v-else class="round gl" type="button" aria-label="Route overview">
        <Icon name="route" :size="20" />
      </button>
      <button v-if="isDriving" class="round gl" type="button" aria-label="Destination details">
        <Icon name="info" :size="20" />
      </button>
    </div>
    <div v-if="screen === `free`" class="toast toast--top gl">
      <Icon name="volume" :size="18" />
      <span>
        <b>Voice guidance off</b>
      </span>
    </div>
    <button v-if="screen === `free` || screen === `over`" class="recenter gl" type="button"><Icon name="navigate" :size="18" /> {{ screen === `free` ? `Re-center` : `Back to driving` }}</button>
    <section v-if="isDriving" class="card gl">
      <div class="eta">
        <span class="eta__fact">
          <b>9:55</b>
          <small>arrive</small>
        </span>
        <span class="eta__fact">
          <b>5 min</b>
          <small>0.6 mi left</small>
        </span>
        <span class="eta__fact eta__fact--ok">
          <b>On time</b>
          <small>window 10–11</small>
        </span>
      </div>
      <div class="dest">
        <span class="dest__photo">
          <StreetView />
        </span>
        <span class="srow__text">
          <b>{{ currentStop.street }}</b>
          <small>{{ currentStop.customer }} · {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece` : ` pieces` }}</small>
        </span>
        <button class="round round--sm gl" type="button" aria-label="Exit navigation">
          <Icon name="close" :size="18" />
        </button>
      </div>
      <div class="row">
        <button class="ghost gl grow" type="button">Can't Complete</button>
        <AppButton class="grow" icon="flag">Arrived</AppButton>
      </div>
    </section>
    <section v-else class="card bar gl">
      <span class="eta__fact">
        <b>9:55</b>
        <small>arrive · 0.6 mi</small>
      </span>
      <span class="eta__fact eta__fact--ok">
        <b>On time</b>
        <small>window 10–11</small>
      </span>
      <button class="round gl" type="button" aria-label="Exit navigation">
        <Icon name="close" :size="20" />
      </button>
    </section>
    <section v-if="screen === `exit`" class="dialog gl gl--solid">
      <h2 class="h2">Exit navigation?</h2>
      <p class="sub">You can resume it any time from the route.</p>
      <div class="row">
        <button class="ghost gl grow" type="button">Cancel</button>
        <AppButton class="grow" icon="close">Exit</AppButton>
      </div>
    </section>
  </DloBase>
</template>

<style scoped>
.turn {
  z-index: 5;
  border-radius: 26px;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  display: flex;
  position: absolute;
  top: 52px;
  left: 12px;
  right: 12px;
}
.turn__icon {
  background: var(--c-route);
  color: #fff;
  border-radius: 18px;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 56px;
  height: 56px;
  display: inline-flex;
}
.turn b {
  font-size: 32px;
  line-height: 36px;
  font-weight: var(--fw-heavy);
  letter-spacing: -0.02em;
  display: block;
}
.turn small {
  font-size: var(--fs-body);
  color: var(--c-text-2);
}
.side {
  z-index: 5;
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
  top: 156px;
  right: 12px;
}
.north {
  transform: rotate(-45deg);
}
.toast--top {
  top: 156px;
  right: 76px;
}
.toast--top .icon {
  color: var(--c-text-2);
  flex: none;
}
.recenter {
  z-index: 5;
  height: 44px;
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: var(--c-route);
  cursor: pointer;
  border-radius: 999px;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
  display: inline-flex;
  position: absolute;
  bottom: 108px;
  left: 12px;
}
.eta {
  gap: 8px;
  display: flex;
}
.eta__fact {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.eta__fact b {
  font-size: var(--fs-title);
  line-height: 24px;
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.eta__fact small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  white-space: nowrap;
  line-height: 16px;
}
.eta__fact--ok b {
  color: var(--c-success);
}
.dest {
  border-top: 1px solid #14213d14;
  align-items: center;
  gap: 12px;
  margin-top: 14px;
  padding-top: 14px;
  display: flex;
}
.dest__photo {
  border-radius: 14px;
  flex: none;
  width: 52px;
  height: 52px;
  position: relative;
  overflow: hidden;
}
.dest__photo :deep(.sv) {
  position: absolute;
  inset: 0;
}
.bar {
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  padding: 10px 10px 10px 18px;
  display: flex;
}
.dialog .row {
  margin-top: 20px;
}
</style>
