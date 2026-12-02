<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { demoDepot, demoDestinations, demoRoute } from '@/modules/data/demo-route'
import { createMapProjection } from '@/modules/utils/map-projection-and-time'
import DloBase from '@/components/concepts/daylight/DloBase.vue'
import type { DloScene, IconLabel } from '@/types/daylight'

type EditScreen =
  | 'edit'
  | 'menu'
  | 'import'
  | 'reopt'
  | 'delroute'
  | 'voice'
  | 'scan'
  | 'scanmode'
  | 'stopedit'
  | 'move'
  | 'deldest'

interface MenuItem extends IconLabel {
  sub?: string
  danger?: boolean
}

/** A position the moved destination can be placed after (`t` = short arrival time). */
interface MoveTarget {
  t: string
  label: string
  sub: string
  on: boolean
}

const props = defineProps<{
  screen?: EditScreen
}>()
const destinations = demoDestinations
const firstStop = destinations[0]
const firstStopsFocus = [demoDepot, destinations[0], destinations[1], destinations[2]]
const isScanner = computed(() => props.screen === `scan` || props.screen === `scanmode`)
const isRouteEditor = computed(() => [`edit`, `menu`, `import`, `delroute`].includes(props.screen))
const scene = computed<DloScene>(() =>
  isScanner.value
    ? {
        map: `none`,
        time: `7:51`,
        pad: 40,
        insetTop: 110,
        insetBottom: 200,
        wash: `none`,
      }
    : isRouteEditor.value
      ? {
          map: `plan`,
          time: `7:50`,
          pad: 30,
          insetTop: 110,
          insetBottom: 430,
          wash: props.screen === `edit` ? `soft` : `strong`,
        }
      : props.screen === `reopt`
        ? {
            map: `plan`,
            time: `7:52`,
            pad: 40,
            insetTop: 110,
            insetBottom: 120,
            wash: `soft`,
          }
        : props.screen === `voice`
          ? {
              map: `plan`,
              time: `7:51`,
              pad: 40,
              insetTop: 110,
              insetBottom: 420,
              wash: `strong`,
            }
          : props.screen === `deldest`
            ? {
                map: `plan`,
                time: `7:53`,
                focus: firstStopsFocus,
                pad: 60,
                insetTop: 110,
                insetBottom: 330,
                wash: `soft`,
              }
            : props.screen === `move`
              ? {
                  map: `plan`,
                  time: `7:53`,
                  focus: firstStopsFocus,
                  pad: 50,
                  insetTop: 100,
                  insetBottom: 500,
                  wash: `soft`,
                }
              : {
                  map: `plan`,
                  time: `7:53`,
                  focus: firstStopsFocus,
                  pad: 50,
                  insetTop: 100,
                  insetBottom: 470,
                  wash: `soft`,
                },
)
const project = computed(() => createMapProjection(scene.value))
const listedStops = destinations.slice(0, 3)
const routeMenuItems: MenuItem[] = [
  {
    icon: `route`,
    label: `Plan New Route`,
  },
  {
    icon: `drop`,
    label: `Import Addresses`,
    sub: `CSV, XLS, Google Drive or Dropbox`,
  },
  {
    icon: `sliders`,
    label: `Route Settings`,
    sub: `Name, start, optimization, end`,
  },
  {
    icon: `timer`,
    label: `Re-optimize Route`,
    sub: `Find a faster order again`,
  },
  {
    icon: `refresh`,
    label: `Refresh Route`,
  },
  {
    icon: `search`,
    label: `Search in Route`,
  },
  {
    icon: `export`,
    label: `Export Route`,
    sub: `CSV or PDF`,
  },
]
const importSources: MenuItem[] = [
  {
    icon: `drop`,
    label: `Upload CSV or XLS File`,
    sub: `From this phone`,
  },
  {
    icon: `layers`,
    label: `Google Drive`,
    sub: `Pick a sheet from your Drive`,
  },
  {
    icon: `box`,
    label: `Dropbox`,
    sub: `Pick a file from Dropbox`,
  },
]
const stopActions: MenuItem[] = [
  {
    icon: `edit`,
    label: `Edit Destination`,
    sub: `Address, alias, phone, service`,
  },
  {
    icon: `home`,
    label: `Make Start`,
    sub: `The route begins here`,
  },
  {
    icon: `pin`,
    label: `Make First`,
    sub: `Visit right after the start`,
  },
  {
    icon: `flag`,
    label: `Make Last`,
    sub: `Visit at the end of the day`,
  },
  {
    icon: `route`,
    label: `Move After…`,
    sub: `Pick the destination it should follow`,
  },
  {
    icon: `trash`,
    label: `Delete Destination`,
    danger: true,
  },
]
const moveTargets: MoveTarget[] = [
  {
    t: `9:00`,
    label: `Start`,
    sub: demoDepot.street,
    on: false,
  },
  ...destinations.slice(1).map((destination, index, rest) => ({
    t: destination.eta.replace(` AM`, ``).replace(` PM`, ``),
    label: destination.street,
    sub: rest[index + 1] ? destination.customer : `${destination.customer} · last destination`,
    on: index === 1,
  })),
]
</script>

<template>
  <DloBase
    :time="scene.time"
    :map="scene.map"
    :focus="scene.focus"
    :pad="scene.pad"
    :inset-top="scene.insetTop"
    :inset-bottom="scene.insetBottom"
    :wash="scene.wash"
    :scrim="screen === `delroute`"
  >
    <template v-if="isRouteEditor">
      <header class="top">
        <button class="round gl" type="button" aria-label="Close">
          <Icon name="close" :size="20" />
        </button>
        <span class="title gl">
          <b>Edit route</b>
          <small>15 destinations · back 12:40 PM</small>
        </span>
        <button class="round gl" type="button" :aria-label="screen === `menu` ? `Close menu` : `More`">
          <Icon :name="screen === `menu` ? `close` : `more`" :size="20" />
        </button>
      </header>
      <div v-if="screen === `edit`" class="tools">
        <button class="round round--sm gl" type="button" aria-label="Fit route">
          <Icon name="map" :size="18" />
        </button>
        <button class="round round--sm gl" type="button" aria-label="My location">
          <Icon name="locate" :size="18" />
        </button>
        <span class="tools__hint">
          <span class="hint gl">Long-press the map to add a destination</span>
          <button class="round round--sm gl tools__on" type="button" aria-label="Map tips">
            <Icon name="info" :size="18" />
          </button>
        </span>
      </div>
      <section class="card card--flex sheet gl">
        <span class="grab"></span>
        <div class="field">
          <Icon name="search" :size="18" />
          <span class="field__text">
            <span class="ph">Enter address</span>
          </span>
          <button class="icon-btn" type="button" aria-label="Voice">
            <Icon name="mic" :size="20" />
          </button>
          <button class="icon-btn" type="button" aria-label="Scan address">
            <Icon name="camera" :size="20" />
          </button>
        </div>
        <div class="list">
          <div class="stop">
            <span class="stop__time stop__home">
              <Icon name="home" :size="18" />
            </span>
            <span class="stop__text">
              <b>{{ demoDepot.street }}</b>
              <small>Start · {{ demoRoute.start }}</small>
            </span>
            <button class="icon-btn" type="button" aria-label="Edit start">
              <Icon name="edit" :size="18" />
            </button>
          </div>
          <div v-for="stop in listedStops" :key="stop.id" class="stop">
            <Icon name="menu" :size="18" class="drag" />
            <span class="stop__time">{{ stop.eta.replace(` AM`, ``) }}</span>
            <span class="stop__text">
              <b>{{ stop.street }}</b>
              <small class="stop__sub">{{ stop.customer }} · Delivery</small>
            </span>
            <button class="icon-btn" type="button" aria-label="Destination actions">
              <Icon name="more" :size="18" />
            </button>
          </div>
        </div>
        <div class="row">
          <button class="ghost gl grow" type="button"><Icon name="sliders" :size="18" /> Settings</button>
          <AppButton class="grow" icon="check">Done</AppButton>
        </div>
      </section>
    </template>
    <section v-if="screen === `menu`" class="card card--top gl">
      <div class="rows">
        <button v-for="item in routeMenuItems" :key="item.label" class="srow" type="button">
          <Icon :name="item.icon" :size="20" />
          <span class="srow__text">
            <b>{{ item.label }}</b>
            <small v-if="item.sub">{{ item.sub }}</small>
          </span>
        </button>
      </div>
      <div class="rows mt8">
        <button class="srow srow--danger" type="button">
          <Icon name="trash" :size="20" />
          <span class="srow__text">
            <b>Delete Route</b>
          </span>
        </button>
      </div>
    </section>
    <section v-if="screen === `import`" class="card over gl">
      <div class="head">
        <div>
          <p class="cap">Edit route · 15 destinations</p>
          <h2 class="h2">Import addresses</h2>
        </div>
        <button class="round round--sm gl" type="button" aria-label="Close">
          <Icon name="close" :size="18" />
        </button>
      </div>
      <div class="rows mt">
        <button v-for="source in importSources" :key="source.label" class="srow" type="button">
          <Icon :name="source.icon" :size="20" />
          <span class="srow__text">
            <b>{{ source.label }}</b>
            <small>{{ source.sub }}</small>
          </span>
          <Icon name="chevron-right" :size="16" class="srow__chev" />
        </button>
      </div>
      <button class="link" type="button"><Icon name="note" :size="18" /> Download Template</button>
    </section>
    <section v-if="screen === `reopt`" class="dialog gl">
      <div class="busy">
        <span class="spin"></span>
        <span class="srow__text">
          <b>Planning route…</b>
          <small>Finding the best order for 15 destinations</small>
        </span>
      </div>
      <div class="bar">
        <i></i>
      </div>
      <p class="cap">Please wait · about 10 seconds</p>
    </section>
    <section v-if="screen === `delroute`" class="dialog gl gl--solid">
      <p class="cap cap--danger"><Icon name="trash" :size="16" /> Delete route</p>
      <h2 class="h2">Delete this route?</h2>
      <p class="sub">{{ demoRoute.name }} and its 15 destinations. This can't be undone.</p>
      <div class="row">
        <button class="ghost gl grow" type="button">Keep</button>
        <AppButton class="grow" variant="danger" icon="trash">Delete</AppButton>
      </div>
    </section>
    <template v-if="screen === `deldest` || screen === `stopedit` || screen === `move`">
      <span
        class="ring"
        :class="{ 'ring--danger': screen === `deldest` }"
        :style="{ left: `${project(firstStop).x}px`, top: `${project(firstStop).y}px` }"
      ></span>
      <div class="tag tag--right tag--far" :style="{ left: `${project(firstStop).x}px`, top: `${project(firstStop).y}px` }">
        <span class="tag__body gl">
          <small>{{ screen === `move` ? `Moving` : `9:12 AM` }}</small>
          <b>{{ firstStop.street }}</b>
        </span>
      </div>
      <div
        v-if="screen === `move`"
        class="tag tag--left"
        :style="{ left: `${project(destinations[2]).x}px`, top: `${project(destinations[2]).y}px` }"
      >
        <span class="tag__dot tag__dot--route"></span>
        <span class="tag__body gl">
          <small>Goes after</small>
          <b>{{ destinations[2].street }}</b>
        </span>
      </div>
      <header class="top">
        <button class="round gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="title gl">
          <b>Edit route</b>
          <small>15 destinations · back 12:40 PM</small>
        </span>
      </header>
    </template>
    <section v-if="screen === `deldest`" class="card gl">
      <p class="cap cap--danger"><Icon name="trash" :size="16" /> Delete destination</p>
      <h2 class="h2">Delete this destination?</h2>
      <p class="sub">{{ firstStop.street }} · {{ firstStop.customer }}. The route keeps the other 14 destinations.</p>
      <div class="row">
        <button class="ghost gl grow" type="button">Keep</button>
        <AppButton class="grow" variant="danger" icon="trash">Delete Destination</AppButton>
      </div>
    </section>
    <section v-if="screen === `stopedit`" class="card gl">
      <div class="head">
        <div>
          <p class="cap">ETA 9:12 AM · {{ firstStop.window }}</p>
          <h2 class="h2">{{ firstStop.street }}</h2>
          <p class="sub">{{ firstStop.customer }} · Delivery</p>
        </div>
        <button class="round round--sm gl" type="button" aria-label="Close">
          <Icon name="close" :size="18" />
        </button>
      </div>
      <div class="rows mt">
        <button
          v-for="action in stopActions"
          :key="action.label"
          class="srow srow--tight"
          :class="{ 'srow--danger': action.danger }"
          type="button"
        >
          <Icon :name="action.icon" :size="20" />
          <span class="srow__text">
            <b>{{ action.label }}</b>
            <small v-if="action.sub">{{ action.sub }}</small>
          </span>
        </button>
      </div>
    </section>
    <section v-if="screen === `move`" class="card card--flex card--moves gl">
      <div class="head">
        <div>
          <p class="cap">Move {{ firstStop.street }} · {{ moveTargets.length }} positions</p>
          <h2 class="h2">Goes after…</h2>
        </div>
        <button class="round round--sm gl" type="button" aria-label="Close">
          <Icon name="close" :size="18" />
        </button>
      </div>
      <div class="rows mt moves">
        <button v-for="target in moveTargets" :key="target.label" class="srow srow--tight" type="button">
          <span class="stop__time">{{ target.t }}</span>
          <span class="srow__text">
            <b>{{ target.label }}</b>
            <small>{{ target.sub }}</small>
          </span>
          <span class="radio" :class="{ 'radio--on': target.on }"></span>
        </button>
      </div>
      <AppButton class="mt move-go" block icon="check">Move Here</AppButton>
    </section>
    <section v-if="screen === `voice`" class="card gl">
      <div class="head">
        <div>
          <p class="cap">Voice input · English (United States)</p>
          <h2 class="h2">Say the address</h2>
        </div>
        <button class="round round--sm gl" type="button" aria-label="Close">
          <Icon name="close" :size="18" />
        </button>
      </div>
      <div class="mic">
        <span class="mic__wave mic__wave--b"></span>
        <span class="mic__wave"></span>
        <button class="mic__btn" type="button" aria-label="Stop listening">
          <Icon name="mic" :size="30" />
        </button>
      </div>
      <div class="field field--focus">
        <Icon name="search" :size="18" />
        <span class="field__text">
          <span>1430 2nd Ave, New York<i class="caret"></i></span>
        </span>
      </div>
      <p class="more">Tap the mic to stop · speech by Google</p>
    </section>
    <template v-if="isScanner">
      <div class="scene" :class="{ 'scene--dim': screen === `scanmode` }">
        <div class="env">
          <span class="env__stamp"></span>
          <span class="env__line env__line--b">Upper East Pharmacy</span>
          <span class="env__line">1430 2nd Ave</span>
          <span class="env__line">New York, NY 10021</span>
        </div>
        <div class="frame">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </div>
      </div>
      <header class="top">
        <button class="round gl gl--dark" type="button" aria-label="Close">
          <Icon name="close" :size="20" />
        </button>
        <span class="title title--field gl gl--dark">
          <Icon name="search" :size="18" />
          <span>Search for address</span>
        </span>
      </header>
      <template v-if="screen === `scan`">
        <p class="tip gl gl--dark">Fit the address in the frame, then tap capture</p>
        <div class="found gl">
          <Icon name="check-circle" :size="18" />
          <span><b>1430 2nd Ave</b> · New York, NY 10021</span>
        </div>
        <section class="shutterbar gl gl--dark">
          <button class="round gl gl--dark" type="button" aria-label="Flash">
            <Icon name="flash" :size="20" />
          </button>
          <button class="shutter" type="button" aria-label="Capture"></button>
          <button class="round gl gl--dark" type="button" aria-label="Scanner options">
            <Icon name="sliders" :size="20" />
          </button>
        </section>
      </template>
      <section v-else class="card gl gl--solid">
        <div class="head">
          <div>
            <p class="cap">Address scanner</p>
            <h2 class="h2">Scanning mode</h2>
          </div>
          <button class="round round--sm gl" type="button" aria-label="Close">
            <Icon name="close" :size="18" />
          </button>
        </div>
        <div class="rows mt">
          <button class="srow" type="button">
            <Icon name="camera" :size="20" />
            <span class="srow__text">
              <b>Manual</b>
              <small>Tap the shutter to capture</small>
            </span>
            <span class="radio radio--on"></span>
          </button>
          <button class="srow" type="button">
            <Icon name="scan" :size="20" />
            <span class="srow__text">
              <b>Automatic</b>
              <small>Captures by itself when held steady</small>
            </span>
            <span class="radio"></span>
          </button>
        </div>
      </section>
    </template>
  </DloBase>
</template>

<style scoped>
.list .stop__text .stop__sub {
  white-space: normal;
}
.mt {
  margin-top: 16px;
}
.mt8 {
  margin-top: 8px;
}
.tools {
  z-index: 5;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  display: flex;
  position: absolute;
  top: 116px;
  right: 12px;
}
.tools__hint {
  align-items: center;
  gap: 8px;
  display: flex;
}
.hint {
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  white-space: nowrap;
  border-radius: 14px;
  padding: 8px 12px;
}
.tools__on {
  color: var(--c-primary);
  box-shadow: inset 0 0 0 2px var(--c-primary);
}
.sheet {
  top: 392px;
}
.list {
  flex: 1;
  min-height: 0;
  margin-top: 8px;
  overflow: hidden;
}
.list .stop {
  gap: 8px;
  padding: 0 0 0 2px;
}
.drag {
  color: var(--c-text-3);
  flex: none;
}
.stop__home {
  width: 58px;
  color: var(--c-primary);
}
.list .stop__time {
  width: 32px;
}
.card--top {
  padding: 10px;
  top: 116px;
  bottom: auto;
}
.over {
  bottom: 16px;
}
.link {
  width: 100%;
  height: 48px;
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  display: flex;
}
.busy {
  align-items: center;
  gap: 14px;
  display: flex;
}
.busy .srow__text b {
  font-size: var(--fs-title);
  font-weight: var(--fw-heavy);
}
.bar {
  background: #14213d1a;
  border-radius: 3px;
  height: 6px;
  margin: 18px 0 10px;
  overflow: hidden;
}
.bar i {
  background: var(--c-route);
  border-radius: 3px;
  width: 62%;
  height: 100%;
  display: block;
}
.card--moves {
  top: 340px;
}
.move-go {
  flex: none;
}
.moves {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -webkit-mask-image: linear-gradient(#000 85%, #0000);
  mask-image: linear-gradient(#000 85%, #0000);
}
.dialog .row {
  margin-top: 20px;
}
.ring--danger {
  background: var(--c-danger);
  box-shadow: 0 0 0 10px color-mix(in srgb, var(--c-danger) 22%, transparent);
}
.tag--far {
  margin-top: -34px;
  margin-left: 18px;
}
.srow--tight {
  min-height: 48px;
  padding-top: 4px;
  padding-bottom: 4px;
}
.more {
  font-size: var(--fs-small);
  text-align: center;
  color: var(--c-text-2);
  margin: 10px 0 0;
}
.mic {
  justify-content: center;
  align-items: center;
  height: 150px;
  display: flex;
  position: relative;
}
.mic__wave {
  background: color-mix(in srgb, var(--c-action) 25%, transparent);
  border-radius: 50%;
  width: 116px;
  height: 116px;
  position: absolute;
}
.mic__wave--b {
  background: color-mix(in srgb, var(--c-action) 12%, transparent);
  width: 146px;
  height: 146px;
}
.mic__btn {
  background: var(--c-action);
  width: 84px;
  height: 84px;
  color: var(--c-on-action);
  cursor: pointer;
  border: none;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: relative;
}
.scene {
  background: radial-gradient(110% 70% at 50% 40%, #5d6470 0%, #22262d 75%);
  position: absolute;
  inset: 0;
}
.scene--dim {
  filter: brightness(0.55);
}
.env {
  color: #222;
  background: #f3efe6;
  border-radius: 6px;
  flex-direction: column;
  gap: 6px;
  height: 200px;
  padding: 64px 28px 0;
  display: flex;
  position: absolute;
  top: 250px;
  left: 44px;
  right: 44px;
  transform: rotate(-3deg);
}
.env__stamp {
  border: 2px dashed #b9b2a3;
  width: 40px;
  height: 46px;
  position: absolute;
  top: 16px;
  right: 18px;
}
.env__line {
  font-size: 16px;
  line-height: 20px;
}
.env__line--b {
  font-weight: 700;
}
.frame {
  width: 280px;
  height: 120px;
  position: absolute;
  top: 300px;
  left: 50%;
  transform: translate(-50%);
}
.frame i {
  border: 4px solid var(--c-action);
  width: 30px;
  height: 30px;
  position: absolute;
}
.frame i:first-child {
  border-bottom: none;
  border-right: none;
  top: 0;
  left: 0;
}
.frame i:nth-child(2) {
  border-bottom: none;
  border-left: none;
  top: 0;
  right: 0;
}
.frame i:nth-child(3) {
  border-top: none;
  border-right: none;
  bottom: 0;
  left: 0;
}
.frame i:nth-child(4) {
  border-top: none;
  border-left: none;
  bottom: 0;
  right: 0;
}
.title--field {
  font-size: var(--fs-body);
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  gap: 10px;
}
.title--field span {
  opacity: 0.75;
}
.tip {
  z-index: 5;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  text-align: center;
  border-radius: 18px;
  margin: 0;
  padding: 12px 16px;
  position: absolute;
  top: 124px;
  left: 12px;
  right: 12px;
}
.found {
  z-index: 5;
  min-height: 48px;
  font-size: var(--fs-small);
  color: var(--c-text-1);
  border-radius: 999px;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
  display: flex;
  position: absolute;
  top: 500px;
  left: 24px;
  right: 24px;
}
.found .icon {
  color: var(--c-success);
  flex: none;
}
.shutterbar {
  z-index: 5;
  border-radius: 999px;
  justify-content: space-between;
  align-items: center;
  padding: 14px 18px;
  display: flex;
  position: absolute;
  bottom: 16px;
  left: 10px;
  right: 10px;
}
.shutter {
  background: var(--c-action);
  cursor: pointer;
  border: 5px solid #fff;
  border-radius: 50%;
  width: 74px;
  height: 74px;
}
</style>
