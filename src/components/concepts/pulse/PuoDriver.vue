<script lang="ts">
const CURRENT_INDEX = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { FAILURE_REASONS, demoDepot, demoDestinations } from '@/modules/data/demo-route'
import CameraView from '@/components/shared/CameraView.vue'
import { formatTimeWindow } from '@/modules/utils/map-projection-and-time'
import PuoShell from '@/components/concepts/pulse/PuoShell.vue'

interface PackageScan {
  code: string
  t: string
  ok: boolean
}

const props = defineProps<{
  screen?: string
}>()
const currentStop = demoDestinations[CURRENT_INDEX]
const clockTime = computed(() =>
  props.screen === `stops` ? `9:50` : props.screen === `pod` ? `9:57` : props.screen === `scan` ? `9:56` : `9:58`,
)
const toPaddedClock = (time: string) => time.replace(/ [AP]M/, ``).padStart(5, `0`)
const packageScans: PackageScan[] = [
  {
    code: `R4M-${currentStop.orderId}-1`,
    t: `09:55`,
    ok: true,
  },
  {
    code: `R4M-${currentStop.orderId}-2`,
    t: `09:56`,
    ok: true,
  },
  {
    code: `R4M-${currentStop.orderId}-3`,
    t: ``,
    ok: false,
  },
]
</script>

<template>
  <PuoShell
    :head="screen === `stops` ? `dock` : screen === `photo` || screen === `scan` ? `none` : `push`"
    :time="clockTime"
    :tab="screen === `stops` ? `day` : ``"
    :close="screen === `sign` || screen === `fail`"
    :title="screen === `sign` ? `Signature` : screen === `fail` ? `Can't deliver` : currentStop.street"
    :sub="screen === `pod` ? `${currentStop.customer} · ${currentStop.pieces} ${currentStop.pieces === 1 ? 'piece' : 'pieces'}` : `${currentStop.street} · ${currentStop.customer}`"
  >
    <template #right>
      <template v-if="screen === `pod`">
        <button class="puo-icon" type="button" aria-label="Call">
          <Icon name="phone" :size="20" />
        </button>
        <button class="puo-icon" type="button" aria-label="More">
          <Icon name="more" :size="20" />
        </button>
      </template>
    </template>
    <template #default>
      <template v-if="screen === `stops`">
        <div class="puo-search dv-search">
          <Icon name="search" :size="20" />
          <span>Search destinations</span>
        </div>
        <div class="puo-seg">
          <button class="on" type="button">Upcoming 12</button>
          <button type="button">Visited 3</button>
          <button type="button">All 15</button>
        </div>
        <section class="dv-sum">
          <span>
            <small>Finish</small>
            <b>≈ 12:40</b>
          </span>
          <span class="puo-delta">−5 min ahead</span>
        </section>
        <section class="puo-list dv-rows">
          <div class="puo-ev puo-ev--dim">
            <span class="puo-ev__t">09:02</span>
            <Icon name="home" :size="16" />
            <span class="puo-ev__b">
              <b>Origin · {{ demoDepot.street }}</b>
              <small>Left 09:02</small>
            </span>
          </div>
          <div
            v-for="(destination, index) in demoDestinations.slice(CURRENT_INDEX, 9)"
            :key="destination.id"
            class="puo-ev"
            :class="{ 'puo-ev--now': index === 0 }"
          >
            <span class="puo-ev__t">{{ toPaddedClock(destination.eta) }}</span>
            <Icon :name="index === 0 ? `navigate` : `pin`" :size="16" />
            <span class="puo-ev__b">
              <b>{{ destination.street }}</b>
              <small>{{ destination.customer }}</small>
              <small>Window {{ formatTimeWindow(destination.window) }}</small>
            </span>
            <button v-if="index === 0" class="puo-ev__do" type="button">Navigate</button>
            <button v-else class="puo-ev__more" type="button" :aria-label="`Navigate to ${destination.street}`">
              <Icon name="navigate" :size="18" />
            </button>
          </div>
        </section>
      </template>
      <template v-else-if="screen === `pod`">
        <section class="puo-card dv-arr">
          <div class="dv-time">
            <span>
              <small>Arrived 09:55 · window opens in</small>
              <b class="puo-warn">3 min</b>
            </span>
            <span class="dv-type"><Icon name="drop" :size="16" /> Delivery<br /><small>{{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece` : ` pieces` }}</small></span>
          </div>
          <div class="dv-order__grid">
            <span>
              <small>First name</small>
              <b>Sam</b>
            </span>
            <span>
              <small>Last name</small>
              <b>Okafor</b>
            </span>
            <span>
              <small>Receipt ID</small>
              <b>{{ currentStop.receipt }}</b>
            </span>
          </div>
        </section>
        <section class="puo-list dv-tasks">
          <p class="puo-cap dv-cap">Required tasks · 1 of 4 done</p>
          <div class="puo-ev puo-ev--ok">
            <span class="puo-ev__t">09:56</span>
            <Icon name="scan" :size="16" />
            <span class="puo-ev__b">
              <b>Scanned 3 of 3</b>
              <small>All packages match</small>
            </span>
            <button class="puo-ev__ghost" type="button">Rescan</button>
          </div>
          <div class="puo-ev">
            <span class="puo-ev__t"></span>
            <Icon name="drop" :size="16" />
            <span class="puo-ev__b">
              <b>Unload items</b>
              <small>{{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece · Delivery` : ` pieces · Delivery` }}</small>
            </span>
            <button class="puo-ev__ghost" type="button">Unload</button>
          </div>
          <div class="puo-ev">
            <span class="puo-ev__t puo-blue">next</span>
            <Icon name="camera" :size="16" />
            <span class="puo-ev__b">
              <b>Proof photo</b>
              <small>Required</small>
            </span>
            <button class="puo-ev__do" type="button">Photo</button>
          </div>
          <div class="puo-ev">
            <span class="puo-ev__t"></span>
            <Icon name="signature" :size="16" />
            <span class="puo-ev__b">
              <b>Signature</b>
              <small>Required · doorman OK</small>
            </span>
            <button class="puo-ev__ghost" type="button">Sign</button>
          </div>
          <div class="puo-ev">
            <span class="puo-ev__t"></span>
            <Icon name="note" :size="16" />
            <span class="puo-ev__b">
              <b>Driver note</b>
              <small>Required</small>
            </span>
            <button class="puo-ev__ghost" type="button">Add</button>
          </div>
          <div class="puo-ev">
            <span class="puo-ev__t"></span>
            <Icon name="door" :size="16" />
            <span class="puo-ev__b">
              <b>Delivery code</b>
              <small>Not set</small>
            </span>
            <button class="puo-ev__ghost" type="button">Set</button>
          </div>
        </section>
        <div class="puo-cta">
          <div class="puo-pair">
            <button class="puo-sec puo-sec--danger" type="button">Can't deliver</button>
            <button class="puo-go puo-go--off" type="button" disabled>3 required left</button>
          </div>
        </div>
      </template>
      <template v-else-if="screen === `sign`">
        <section class="puo-card dv-name">
          <span class="puo-ev__b">
            <small>Recipient name</small>
            <b>Sam Okafor</b>
          </span>
          <button class="puo-ev__ghost" type="button">Change</button>
        </section>
        <div class="puo-chips dv-who">
          <button class="puo-chip puo-chip--on" type="button">Recipient</button>
          <button class="puo-chip" type="button">Doorman</button>
          <button class="puo-chip" type="button">Neighbor</button>
        </div>
        <section class="dv-pad">
          <svg viewBox="0 0 300 160" class="dv-pad__ink" aria-hidden="true">
            <path
              d="M24 108c18-40 30-66 40-60s-10 70 2 64 26-60 40-58-6 52 6 52 18-30 30-34 6 24 18 22 22-26 36-30 10 18 22 18 24-10 34-12"
              fill="none"
              stroke="currentColor"
              stroke-width="3.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            ></path>
          </svg>
          <span class="dv-pad__line"></span>
          <span class="dv-pad__stamp">Signed 09:58 · {{ currentStop.street }}</span>
          <button class="dv-pad__clear" type="button">Clear</button>
        </section>
        <div class="puo-cta">
          <button class="puo-go" type="button"><Icon name="check" :size="22" /> Save signature</button>
        </div>
      </template>
      <template v-else-if="screen === `photo`">
        <div class="dv-cam">
          <StreetView />
        </div>
        <header class="puo-push">
          <button class="puo-icon" type="button" aria-label="Close">
            <Icon name="close" :size="22" :stroke="2.4" />
          </button>
          <span class="puo-push__t">
            <b>Proof photo</b>
            <small>Show the package and the door</small>
          </span>
          <button class="puo-icon" type="button" aria-label="Flash">
            <Icon name="flash-off" :size="20" />
          </button>
        </header>
        <span class="dv-stamp"><Icon name="clock" :size="14" /> 09:58 · {{ currentStop.street }}</span>
        <section class="dv-shoot">
          <div class="dv-thumbs">
            <span class="dv-thumb">
              <StreetView />
              <button type="button" aria-label="Remove photo">
                <Icon name="close" :size="14" />
              </button>
            </span>
            <span class="dv-thumbs__n">1 photo</span>
          </div>
          <div class="dv-shoot__row">
            <button class="puo-chip" type="button">Retake</button>
            <button class="dv-shutter" type="button" aria-label="Take photo">
              <Icon name="camera" :size="30" />
            </button>
            <button class="puo-chip puo-chip--on" type="button"><Icon name="check" :size="16" /> Done</button>
          </div>
        </section>
      </template>
      <template v-else-if="screen === `fail`">
        <section class="puo-hero puo-hero--md">
          <span class="puo-hero__k">Skip it and you're back at</span>
          <span class="puo-hero__v">12:33 <small class="puo-ok">−7 min</small></span>
          <span class="puo-hero__m">Next: {{ demoDestinations[4].street }} at 10:01</span>
        </section>
        <p class="puo-cap">Reason</p>
        <div class="puo-chips dv-reasons">
          <button
            v-for="(reason, index) in FAILURE_REASONS"
            :key="reason"
            class="puo-chip"
            :class="{ 'puo-chip--on': index === 0 }"
            type="button"
          >{{ reason }}</button>
        </div>
        <section class="puo-group dv-more">
          <div class="puo-row">
            <Icon name="note" :size="20" />
            <span class="puo-row__b">
              <b>Note for dispatch</b>
              <small>Rang twice, no doorman at 09:58</small>
            </span>
          </div>
          <div class="puo-row">
            <Icon name="camera" :size="20" />
            <span class="puo-row__b">
              <b>Photo</b>
              <small>Optional</small>
            </span>
            <button class="puo-ev__ghost" type="button">Add</button>
          </div>
        </section>
        <div class="puo-cta">
          <div class="puo-pair">
            <button class="puo-sec" type="button">Cancel</button>
            <button class="puo-go puo-go--danger" type="button">Mark as failed</button>
          </div>
        </div>
      </template>
      <template v-else>
        <CameraView class="dv-scan" :code="packageScans[2].code" state="scanning" compact />
        <header class="puo-push">
          <button class="puo-icon" type="button" aria-label="Close">
            <Icon name="close" :size="22" :stroke="2.4" />
          </button>
          <span class="puo-push__t">
            <b>Scan package labels</b>
            <small>Arrived 09:55 · {{ currentStop.street }}</small>
          </span>
          <button class="puo-icon" type="button" aria-label="Flash">
            <Icon name="flash" :size="20" />
          </button>
        </header>
        <section class="puo-sheet dv-sheet">
          <span class="puo-sheet__grab"></span>
          <div class="dv-sheet__head">
            <b>2 of 3 scanned</b>
            <span class="puo-delta puo-delta--blue">1 left</span>
          </div>
          <div class="puo-list dv-pk">
            <div v-for="scan in packageScans" :key="scan.code" class="puo-ev" :class="{ 'puo-ev--ok': scan.ok }">
              <span class="puo-ev__t">{{ scan.t || `next` }}</span>
              <Icon :name="scan.ok ? `check` : `scan`" :size="16" />
              <span class="puo-ev__b">
                <b>{{ scan.code }}</b>
                <small>{{ scan.ok ? `Label code matched` : `Point the camera at the barcode` }}</small>
              </span>
            </div>
          </div>
          <div class="puo-pair">
            <button class="puo-sec puo-sec--sq" type="button" aria-label="Type code">
              <Icon name="keyboard" :size="22" />
            </button>
            <button class="puo-sec puo-sec--wide dv-miss" type="button">Finish with 1 missing</button>
          </div>
        </section>
      </template>
    </template>
  </PuoShell>
</template>

<style scoped>
.dv-search {
  margin-top: 20px;
}
.dv-sum {
  margin: 16px var(--p-g) 0;
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.dv-sum span:first-child {
  align-items: baseline;
  gap: 8px;
  display: flex;
}
.dv-sum small {
  color: var(--p-ink-2);
  font-size: 13px;
}
.dv-sum b {
  font-size: 28px;
  line-height: 36px;
}
.dv-rows {
  margin-top: 8px;
}
.dv-arr {
  margin-top: 20px;
  padding: 12px 16px;
}
.dv-time {
  border-bottom: 1px solid var(--p-line);
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  display: flex;
}
.dv-time > span:first-child {
  flex-direction: column;
  display: flex;
}
.dv-time small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.dv-time b {
  font-size: 34px;
  line-height: 44px;
}
.dv-type {
  text-align: right;
  font-size: 13px;
  font-weight: 700;
  line-height: 18px;
}
.dv-type svg {
  vertical-align: -3px;
  color: var(--p-blue);
}
.dv-order__grid {
  grid-template-columns: 0.8fr 1fr 1.2fr;
  gap: 8px;
  margin-top: 12px;
  display: grid;
}
.dv-order__grid span {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.dv-order__grid small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.dv-order__grid b {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  line-height: 22px;
  overflow: hidden;
}
.dv-tasks {
  margin-top: 0;
}
.dv-cap {
  margin: 16px 0 0;
}
.dv-name {
  align-items: center;
  gap: 12px;
  margin-top: 20px;
  padding: 8px 8px 8px 16px;
  display: flex;
}
.dv-name small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.dv-name b {
  font-size: 17px;
}
.dv-who {
  margin: 12px var(--p-g) 0;
}
.dv-pad {
  height: 300px;
  margin: 16px var(--p-g) 0;
  border: 1px dashed var(--p-line);
  color: #1e2b48;
  background: #f3f6fb;
  border-radius: 16px;
  position: relative;
}
.dv-pad__ink {
  width: calc(100% - 32px);
  position: absolute;
  top: 56px;
  left: 16px;
  right: 16px;
}
.dv-pad__line {
  background: #aab5cb;
  height: 1px;
  position: absolute;
  bottom: 64px;
  left: 24px;
  right: 24px;
}
.dv-pad__stamp {
  color: #4a5a7a;
  font-size: 12px;
  font-weight: 700;
  position: absolute;
  bottom: 24px;
  left: 24px;
}
.dv-pad__clear {
  color: #3f7fe8;
  cursor: pointer;
  background: 0 0;
  border: none;
  height: 44px;
  padding: 0 16px;
  font-size: 13px;
  font-weight: 800;
  position: absolute;
  bottom: 8px;
  right: 8px;
}
.dv-cam {
  position: absolute;
  inset: 0;
}
.dv-cam:after {
  content: '';
  background: linear-gradient(#121b33eb 8%, #121b3333 30%, #0000 55%, #121b33eb);
  position: absolute;
  inset: 0;
}
.dv-stamp {
  margin: 16px var(--p-g) 0;
  background: #121b33cc;
  border-radius: 8px;
  align-self: flex-start;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  position: relative;
}
.dv-shoot {
  margin: auto var(--p-g) 0;
  padding-bottom: 40px;
  position: relative;
}
.dv-thumbs {
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  display: flex;
}
.dv-thumb {
  border: 2px solid #fff;
  border-radius: 12px;
  width: 56px;
  height: 56px;
  position: relative;
  overflow: hidden;
}
.dv-thumb button {
  color: #fff;
  background: #121b33d9;
  border: none;
  border-radius: 0 0 0 8px;
  justify-content: center;
  align-items: center;
  width: 24px;
  height: 24px;
  padding: 0;
  display: inline-flex;
  position: absolute;
  top: 0;
  right: 0;
}
.dv-thumbs__n {
  font-size: 13px;
  font-weight: 700;
}
.dv-shoot__row {
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.dv-shoot__row .puo-chip {
  justify-content: center;
  min-width: 100px;
}
.dv-shutter {
  background: var(--p-go);
  width: 80px;
  height: 80px;
  color: var(--p-go-ink);
  cursor: pointer;
  border: 4px solid #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.dv-reasons {
  margin: 0 var(--p-g);
  grid-template-columns: 1fr 1fr;
  display: grid;
}
.dv-reasons .puo-chip {
  justify-content: center;
  padding: 0 12px;
}
.dv-more {
  margin: 16px var(--p-g) 0;
  background: var(--p-s1);
}
.dv-more .puo-row {
  cursor: default;
}
.dv-scan {
  position: absolute;
  inset: 0 0 300px;
}
.dv-sheet {
  z-index: 6;
}
.dv-sheet__head {
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.dv-sheet__head b {
  font-size: 20px;
  line-height: 28px;
}
.dv-pk {
  margin: 8px 0 16px;
}
.dv-miss {
  color: var(--p-warn);
}
</style>
