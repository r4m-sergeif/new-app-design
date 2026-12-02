<script setup lang="ts">
import { computed } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { STOP_ASSETS, UNLISTED_ASSET } from '@/modules/stores/driver-session'

type StopAsset = (typeof STOP_ASSETS)[number]

/** A label pinned to an asset on the yard map. */
interface SiteTag {
  a: StopAsset
  x: number
  y: number
  side: 'left' | 'right'
  verb: string
}

interface DeliveryCode {
  code: string
  label: string
}

/** A delivery code spot placed on the street photo (`x`/`y` in percent). */
interface CodeSpot extends DeliveryCode {
  x: number
  y: number
  on?: boolean
}

const props = defineProps<{
  screen?: 'code' | 'site' | 'asset' | 'scan' | 'match' | 'wrong'
}>()
const [dropAsset, pickupAsset, otherPickupAsset] = STOP_ASSETS
const clockTime = computed(() => (props.screen === `code` ? `9:57` : `12:58`))
const isCamera = computed(() => [`scan`, `match`, `wrong`].includes(props.screen))
const isZoomed = computed(() => props.screen === `asset`)
const dockDoors = [10, 11, 12, 13, 14]
const yardSlots = Array.from(
  {
    length: 8,
  },
  (slot, index) => `C-0${index + 1}`,
)
const siteTags: SiteTag[] = [
  {
    a: dropAsset,
    x: 184,
    y: 222,
    side: `right`,
    verb: `Drop at Door 12`,
  },
  {
    a: otherPickupAsset,
    x: 144,
    y: 362,
    side: `right`,
    verb: `Pick up · C-02`,
  },
  {
    a: pickupAsset,
    x: 224,
    y: 452,
    side: `left`,
    verb: `Pick up · C-07`,
  },
]
const codeSpots: CodeSpot[] = [
  {
    code: `FDR`,
    label: `Front door`,
    x: 38,
    y: 78,
    on: true,
  },
  {
    code: `SDR`,
    label: `Side door`,
    x: 74,
    y: 62,
  },
  {
    code: `LBX`,
    label: `Lockbox`,
    x: 24,
    y: 56,
  },
]
const otherCodes: DeliveryCode[] = [
  {
    code: `BDR`,
    label: `Back door`,
  },
  {
    code: `EAR`,
    label: `8:30 release`,
  },
  {
    code: `OTH`,
    label: `Other`,
  },
]
</script>

<template>
  <NextScope>
    <div class="da" :class="{ 'da--cam': isCamera }">
      <template v-if="screen === `site` || screen === `asset`">
        <div class="site" :class="{ 'site--zoom': isZoomed }">
          <svg class="site__plan" viewBox="0 0 368 822" preserveAspectRatio="xMidYMid slice">
            <rect width="368" height="822" fill="#eef2f6"></rect>
            <rect x="0" y="560" width="368" height="70" fill="#dde3ea"></rect>
            <path d="M0 595h368" stroke="#fff" stroke-width="3" stroke-dasharray="16 12"></path>
            <rect x="24" y="120" width="320" height="110" rx="6" fill="#cfd8e3"></rect>
            <text x="184" y="170" text-anchor="middle" class="site__name">Warehouse · Building B</text>
            <g v-for="(door, index) in dockDoors" :key="door">
              <rect
                :x="44 + index * 60"
                y="214"
                width="40"
                height="16"
                rx="2"
                :fill="door === 12 ? `#ff6400` : `#94a3b8`"
              ></rect>
              <text :x="64 + index * 60" y="250" text-anchor="middle" class="site__lbl">Door {{ door }}</text>
            </g>
            <g v-for="(slot, index) in yardSlots" :key="slot">
              <rect
                :x="28 + index % 4 * 80"
                :y="index < 4 ? 330 : 420"
                width="72"
                height="64"
                rx="4"
                fill="none"
                stroke="#b6c2d0"
                stroke-width="2"
                stroke-dasharray="5 4"
              ></rect>
              <text :x="64 + index % 4 * 80" :y="index < 4 ? 368 : 458" text-anchor="middle" class="site__lbl">{{ slot }}</text>
            </g>
            <rect x="114" y="336" width="60" height="52" rx="3" fill="#7d95b5"></rect>
            <rect x="194" y="426" width="60" height="52" rx="3" fill="#7d95b5"></rect>
            <path
              d="M184 640 C176 540 176 360 184 238"
              fill="none"
              stroke="#3f7fe8"
              stroke-width="4"
              stroke-dasharray="2 8"
              stroke-linecap="round"
            ></path>
            <circle cx="184" cy="650" r="9" fill="#3f7fe8" stroke="#fff" stroke-width="3"></circle>
          </svg>
        </div>
        <div class="wash"></div>
        <template v-if="screen === `site`">
          <div
            v-for="tag in siteTags"
            :key="tag.a.id"
            class="tag"
            :class="`tag--${tag.side}`"
            :style="{ left: `${tag.x}px`, top: `${tag.y}px` }"
          >
            <span class="tag__dot" :class="`tag__dot--${tag.a.intent}`"></span>
            <span class="tag__body gl">
              <small>{{ tag.verb }}</small>
              <b>{{ tag.a.name }}</b>
            </span>
          </div>
        </template>
      </template>
      <div v-if="isCamera" class="cam">
        <div class="doors">
          <span class="doors__leaf"></span>
          <span class="doors__leaf"></span>
          <span class="doors__bar"></span>
          <span class="plate" :class="`plate--${screen}`">{{ screen === `wrong` ? UNLISTED_ASSET.code : pickupAsset.code }}</span>
        </div>
        <div class="frame" :class="`frame--${screen}`">
          <i></i>
          <i></i>
          <i></i>
          <i></i>
        </div>
      </div>
      <div v-if="screen === `code`" class="photo">
        <StreetView />
        <button
          v-for="spot in codeSpots"
          :key="spot.code"
          class="spot gl"
          :class="{ 'spot--on': spot.on }"
          type="button"
          :style="{ left: `${spot.x}%`, top: `${spot.y}%` }"
        ><span class="spot__dot">
  <Icon v-if="spot.on" name="check" :size="12" :stroke="3.4" />
</span><b class="code">{{ spot.code }}</b>{{ spot.label }}</button>
      </div>
      <StatusBar :dark="isCamera" :time="clockTime" />
      <header class="top">
        <button class="round gl" :class="{ 'gl--dark': isCamera }" type="button" aria-label="Back">
          <Icon :name="isCamera ? `close` : `chevron-left`" :size="20" />
        </button>
        <span class="title gl" :class="{ 'gl--dark': isCamera }">
          <template v-if="screen === `site`">
            <b>Building B yard</b>
            <small>Depot · after the route · 3 assets</small>
          </template>
          <template v-else-if="screen === `asset`">
            <b>Yard C-07</b>
            <small>Row C · slot 7</small>
          </template>
          <template v-else-if="screen === `code`">
            <b>Where did you leave it?</b>
            <small>200 E 61st St · tap the spot</small>
          </template>
          <template v-else>
            <b>Scan asset</b>
            <small>Point at the code plate</small>
          </template>
        </span>
        <button v-if="isCamera" class="round gl gl--dark" type="button" aria-label="Flash">
          <Icon name="flash-off" :size="20" />
        </button>
      </header>
      <section v-if="screen === `site`" class="dock gl">
        <div class="split">
          <span>
            <b>1</b>
            <small>drop</small>
          </span>
          <span>
            <b>2</b>
            <small>pickups</small>
          </span>
          <span>
            <b>0</b>
            <small>done</small>
          </span>
        </div>
        <div class="row">
          <button class="ghost gl grow" type="button"><Icon name="list" :size="18" /> List</button>
          <AppButton class="grow" icon="scan">Scan Asset</AppButton>
        </div>
      </section>
      <section v-if="screen === `asset`" class="dock gl">
        <p class="cap"><span class="intent intent--pickup">Pick up</span> Waiting since 6:40 AM</p>
        <h1 class="h1">{{ pickupAsset.name }}</h1>
        <p class="sub">{{ pickupAsset.type }} · {{ pickupAsset.features }}</p>
        <div class="facts">
          <span>
            <small>Code</small>
            <b>{{ pickupAsset.code }}</b>
          </span>
          <span>
            <small>Seal</small>
            <b>{{ pickupAsset.seal }}</b>
          </span>
          <span v-for="spec in pickupAsset.specs.slice(1)" :key="spec.label">
            <small>{{ spec.label }}</small>
            <b>{{ spec.value }}</b>
          </span>
        </div>
        <AppButton block icon="scan">Scan to Pick Up</AppButton>
      </section>
      <section v-if="screen === `scan`" class="dock dock--dark gl gl--dark">
        <svg class="spin" viewBox="0 0 22 22" aria-hidden="true">
          <circle cx="11" cy="11" r="9.5"></circle>
          <circle class="spin__arc" cx="11" cy="11" r="9.5"></circle>
        </svg>
        <span class="dock__txt">
          <b>Looking for {{ pickupAsset.code }}</b>
          <small>Hold about 1 m away</small>
        </span>
        <button class="round gl gl--dark" type="button" aria-label="Type code">
          <Icon name="keyboard" :size="20" />
        </button>
      </section>
      <section v-if="screen === `match`" class="dock gl gl--dark">
        <p class="cap cap--ok"><Icon name="check-circle" :size="16" /> Matched · expected at this destination</p>
        <h1 class="h1">{{ pickupAsset.name }}</h1>
        <div class="checks">
          <span><Icon name="check" :size="14" :stroke="3" /> Code {{ pickupAsset.code }}</span>
          <span><Icon name="check" :size="14" :stroke="3" /> Seal {{ pickupAsset.seal }} intact</span>
        </div>
        <div class="row">
          <button class="ghost gl grow" type="button"><Icon name="camera" :size="18" /> Photo</button>
          <AppButton class="grow" icon="check">Confirm</AppButton>
        </div>
      </section>
      <section v-if="screen === `wrong`" class="dock gl gl--dark">
        <p class="cap cap--danger"><Icon name="alert" :size="16" /> Not on this destination</p>
        <h1 class="h1">{{ UNLISTED_ASSET.name }}</h1>
        <p class="sub">{{ UNLISTED_ASSET.type }}. You're here for {{ pickupAsset.name }} at C-07.</p>
        <div class="row">
          <button class="ghost gl grow" type="button">Report</button>
          <AppButton class="grow" icon="scan">Scan Again</AppButton>
        </div>
      </section>
      <section v-if="screen === `code`" class="dock gl">
        <p class="cap">Delivery code · optional</p>
        <h1 class="h1">FDR · Front door</h1>
        <p class="sub">Goes on the proof of delivery and the customer text.</p>
        <div class="chips">
          <button v-for="option in otherCodes" :key="option.code" class="chip" type="button"><b class="code">{{ option.code }}</b>{{ option.label }}</button>
        </div>
        <AppButton block icon="check">Set Delivery Code</AppButton>
      </section>
    </div>
  </NextScope>
</template>

<style scoped>
.da {
  background: #eef2f6;
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.da--cam {
  color: #fff;
  background: #15181d;
}
.site {
  transform-origin: 0 0;
  position: absolute;
  inset: 0;
}
.site--zoom {
  transform: scale(2.1) translate(-136px, -333px);
}
.site__plan {
  width: 100%;
  height: 100%;
  display: block;
}
.site__name {
  font: 700 14px var(--font);
  fill: #475467;
}
.site__lbl {
  font: 700 12px var(--font);
  fill: #667085;
}
.wash {
  pointer-events: none;
  background: linear-gradient(#ffffff8c 0%, #fff0 18% 60%, #ffffff73 100%);
  position: absolute;
  inset: 0;
}
.gl {
  -webkit-backdrop-filter: blur(18px) saturate(1.5);
  backdrop-filter: blur(18px) saturate(1.5);
  background: #ffffffad;
  border: 1px solid #ffffffbf;
  box-shadow:
    0 10px 30px #14213d1f,
    inset 0 1px #fffc;
}
.gl--dark {
  color: #fff;
  background: #14181f94;
  border-color: #ffffff24;
  box-shadow: 0 10px 30px #0000004d;
}
.top {
  z-index: 5;
  align-items: center;
  gap: 10px;
  display: flex;
  position: absolute;
  top: 52px;
  left: 12px;
  right: 12px;
}
.round {
  width: 52px;
  height: 52px;
  color: inherit;
  cursor: pointer;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.title {
  border-radius: 999px;
  flex-direction: column;
  flex: 1;
  justify-content: center;
  min-width: 0;
  height: 52px;
  padding: 0 18px;
  display: flex;
}
.title b {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 20px;
  overflow: hidden;
}
.title small {
  font-size: var(--fs-caption);
  opacity: 0.75;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 16px;
  overflow: hidden;
}
.tag {
  z-index: 2;
  align-items: center;
  display: flex;
  position: absolute;
}
.tag--right {
  transform: translate(-7px, -50%);
}
.tag--left {
  flex-direction: row-reverse;
  transform: translate(calc(7px - 100%), -50%);
}
.tag__dot {
  border: 3px solid #fff;
  border-radius: 50%;
  flex: none;
  width: 14px;
  height: 14px;
  box-shadow: 0 2px 6px #00000040;
}
.tag__dot--drop {
  background: var(--c-pin);
}
.tag__dot--pickup {
  background: var(--c-route);
}
.tag__body {
  white-space: nowrap;
  border-radius: 12px;
  flex-direction: column;
  margin: 0 8px;
  padding: 6px 10px;
  display: flex;
}
.tag__body small {
  font-size: 11px;
  line-height: 14px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.tag__body b {
  font-size: var(--fs-small);
  line-height: 18px;
}
.dock {
  z-index: 5;
  border-radius: 28px;
  padding: 18px;
  position: absolute;
  bottom: 16px;
  left: 10px;
  right: 10px;
}
.dock:not(.gl--dark) {
  color: var(--c-text-1);
}
.dock--dark {
  border-radius: 999px;
  align-items: center;
  gap: 12px;
  padding: 12px 12px 12px 18px;
  display: flex;
}
.split {
  grid-template-columns: repeat(3, 1fr);
  margin-bottom: 14px;
  display: grid;
}
.split span {
  border-left: 1px solid #14213d1a;
  flex-direction: column;
  min-width: 0;
  padding: 2px 12px;
  display: flex;
}
.split span:first-child {
  border-left: none;
  padding-left: 0;
}
.gl--dark .split span {
  border-left-color: #ffffff1f;
}
.split b {
  font-size: var(--fs-headline);
  line-height: 26px;
  font-weight: var(--fw-heavy);
}
.split small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.row {
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  display: flex;
}
.split + .row {
  margin-top: 0;
}
.ghost {
  height: var(--h-button);
  border-radius: var(--r-control);
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  white-space: nowrap;
  cursor: pointer;
  flex: none;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  display: inline-flex;
}
.grow {
  flex: 1 1 0;
  min-width: 0;
}
.row > .grow {
  padding: 0 10px;
}
.cap {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  align-items: center;
  gap: 8px;
  margin: 0;
  display: flex;
}
.cap--ok {
  color: var(--c-success);
}
.cap--danger {
  color: var(--c-danger);
}
.gl--dark .cap--ok {
  color: #a6e36b;
}
.gl--dark .cap--danger {
  color: #ff9a9a;
}
.gl--dark .sub,
.gl--dark .checks span {
  color: #fffc;
}
.gl--dark .ghost {
  color: #fff;
  background: #ffffff1a;
  border-color: #fff3;
}
.intent {
  font-size: 11px;
  font-weight: var(--fw-heavy);
  color: #fff;
  border-radius: 999px;
  padding: 2px 8px;
}
.intent--pickup {
  background: var(--c-route);
}
.h1 {
  font-size: var(--fs-display);
  line-height: var(--lh-display);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 4px 0 0;
}
.sub {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--c-text-2);
  margin: 2px 0 0;
}
.facts {
  grid-template-columns: 1fr 1fr;
  gap: 12px 0;
  margin: 14px 0 16px;
  display: grid;
}
.facts span {
  border-left: 1px solid #14213d1a;
  flex-direction: column;
  min-width: 0;
  padding: 2px 12px;
  display: flex;
}
.facts span:nth-child(odd) {
  border-left: none;
  padding-left: 0;
}
.gl--dark .facts span {
  border-left-color: #ffffff1f;
}
.facts small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.facts b {
  font-size: var(--fs-body);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  line-height: 20px;
}
.cam {
  background: radial-gradient(110% 70% at 50% 40%, #5a6470 0%, #1f2329 75%);
  justify-content: center;
  align-items: center;
  display: flex;
  position: absolute;
  inset: 0;
}
.doors {
  background: #2f4c6e;
  border-radius: 6px;
  gap: 6px;
  width: 300px;
  height: 360px;
  padding: 10px;
  display: flex;
  position: relative;
  transform: translateY(-60px);
}
.doors__leaf {
  background: repeating-linear-gradient(90deg, #36577d 0 18px, #2c4a6b 18px 22px);
  border-radius: 3px;
  flex: 1;
}
.doors__bar {
  background: #9aa8b8;
  border-radius: 4px;
  width: 8px;
  position: absolute;
  top: 30px;
  bottom: 30px;
  left: 50%;
  transform: translate(-50%);
}
.plate {
  font: 800 18px var(--font);
  letter-spacing: 0.04em;
  color: #1d2329;
  white-space: nowrap;
  background: #f3efe6;
  border-radius: 4px;
  padding: 10px 16px;
  position: absolute;
  top: 130px;
  left: 50%;
  transform: translate(-50%);
}
.frame {
  width: 250px;
  height: 110px;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, calc(-50% - 110px));
}
.frame i {
  border: 4px solid #fff;
  width: 28px;
  height: 28px;
  position: absolute;
}
.frame--match i {
  border-color: var(--c-success);
}
.frame--wrong i {
  border-color: var(--c-danger);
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
.spin {
  flex: none;
  width: 22px;
  height: 22px;
  animation: 0.9s linear infinite spin;
}
.spin circle {
  fill: none;
  stroke: #ffffff40;
  stroke-width: 3px;
}
.spin .spin__arc {
  stroke: var(--c-action);
  stroke-dasharray: 15 60;
  stroke-linecap: round;
}
.dock__txt {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.dock__txt b {
  font-size: var(--fs-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 20px;
  overflow: hidden;
}
.dock__txt small {
  font-size: var(--fs-caption);
  opacity: 0.75;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.checks {
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
  display: flex;
}
.checks span {
  font-size: var(--fs-small);
  align-items: center;
  gap: 8px;
  font-weight: 500;
  display: flex;
}
.checks :deep(svg) {
  color: var(--c-success);
}
.photo {
  position: absolute;
  inset: 0 0 330px;
}
.photo :deep(.sv) {
  position: absolute;
  inset: 0;
}
.spot {
  z-index: 2;
  height: 44px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  white-space: nowrap;
  cursor: pointer;
  border-radius: 999px;
  align-items: center;
  gap: 8px;
  padding: 0 14px 0 8px;
  display: inline-flex;
  position: absolute;
  transform: translate(-50%, -50%);
}
.spot__dot {
  border: 2px solid #14213d4d;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 22px;
  height: 22px;
  display: inline-flex;
}
.spot--on {
  box-shadow:
    0 0 0 3px var(--c-action),
    0 10px 30px #14213d33;
}
.spot--on .spot__dot {
  border-color: var(--c-success);
  background: var(--c-success);
  color: #fff;
}
.chips {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin: 14px 0 20px;
  display: grid;
}
.chip {
  white-space: nowrap;
  height: 44px;
  font-size: var(--fs-small);
  color: var(--c-text-1);
  cursor: pointer;
  background: #ffffffb3;
  border: 1px solid #14213d24;
  border-radius: 999px;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 10px;
  font-weight: 500;
  display: inline-flex;
}
.code {
  font-size: 12px;
  font-weight: var(--fw-heavy);
  letter-spacing: 0.04em;
  color: var(--c-text-2);
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
