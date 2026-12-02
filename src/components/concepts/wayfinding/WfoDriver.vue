<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { FAILURE_REASONS, demoDepot, demoDestinations } from '@/modules/data/demo-route'
import Barcode from '@/components/shared/Barcode.vue'
import { formatTimeWindow } from '@/modules/utils/map-projection-and-time'
import WfoShell from '@/components/concepts/wayfinding/WfoShell.vue'

const props = defineProps<{
  screen?: string
}>()
const currentStop = demoDestinations[currentStopIndex]
const completedTimes = [`9:12 AM`, `9:26 AM`, `9:41 AM`]
const clockTime = computed(() =>
  props.screen === `list` ? `9:50` : props.screen === `tasks` ? `9:56` : props.screen === `sign` ? `9:59` : `9:57`,
)
const shortReason = (reason: string) => (reason === `Recipient Not Home` ? `Not Home` : reason)
const deliveryCodes = [
  [`FDR`, `Front door`],
  [`BDR`, `Back door`],
  [`SDR`, `Side door`],
  [`LBX`, `Lockbox`],
  [`EAR`, `8:30 release`],
  [`OTH`, `Other`],
]
const labelCode = `${currentStop.orderId}-2`
</script>

<template>
  <WfoShell v-if="screen === `list`" :time="clockTime" crumb="All destinations">
    <template #right>
      <button class="wfo-top__btn" type="button" aria-label="Search destinations">
        <Icon name="search" :size="22" />
      </button>
      <button class="wfo-top__btn" type="button" aria-label="Map">
        <Icon name="map" :size="22" />
      </button>
      <button class="wfo-top__btn" type="button" aria-label="Route actions">
        <Icon name="more" :size="22" />
      </button>
    </template>
    <template #default>
      <section class="wfo-body">
        <p class="wfo-kicker">3 of 15 done · 12 to go</p>
        <h1 class="wfo-verb wfo-verb--mid">All destinations.</h1>
      </section>
      <section class="wfo-body wfo-body--tight wfo-grow">
        <div class="wfo-path">
          <div class="wfo-path__stop done home">
            <span class="wfo-path__t">Start · depot<small>{{ demoDepot.street }} · left 9:00 AM</small></span>
          </div>
          <button
            v-for="(destination, index) in demoDestinations.slice(0, currentStopIndex)"
            :key="destination.id"
            class="wfo-path__stop done"
            type="button"
          >
            <span class="wfo-path__t">{{ destination.street }}<small>{{ completedTimes[index] }} · {{ destination.customer }}</small></span>
            <span class="wfo-path__more">
              <Icon name="more" :size="20" />
            </span>
          </button>
          <div class="wfo-path__stop now wd-now">
            <span class="wfo-path__t">{{ currentStop.street }}<small>Next · ETA 9:55 · {{ formatTimeWindow(currentStop.window) }}</small><span class="wd-btns">
  <button class="wfo-go wd-btn" type="button"><Icon name="navigate" :size="18" /> Navigate</button>
  <button class="wfo-ghost wd-btn" type="button"><Icon name="check" :size="18" :stroke="2.6" /> Arrived</button>
</span></span>
            <span class="wfo-path__more wd-top">
              <Icon name="more" :size="20" />
            </span>
          </div>
          <button v-for="destination in demoDestinations.slice(4, 8)" :key="destination.id" class="wfo-path__stop" type="button">
            <span class="wfo-path__t">{{ destination.street }}<small>ETA {{ destination.eta }} · {{ destination.customer }}</small></span>
            <span class="wfo-path__more">
              <Icon name="more" :size="20" />
            </span>
          </button>
        </div>
      </section>
      <footer class="wd-endbar">
        <span>Predicted end <b>12:40 PM</b> · on plan</span>
        <button class="wfo-link wfo-link--danger" type="button"><Icon name="flag" :size="18" /> End route</button>
      </footer>
    </template>
  </WfoShell>
  <WfoShell v-else-if="screen === `tasks`" :time="clockTime" :crumb="currentStop.street">
    <template #right>
      <button class="wfo-top__btn" type="button" aria-label="Map">
        <Icon name="map" :size="22" />
      </button>
    </template>
    <template #default>
      <section class="wfo-body">
        <div class="wfo-steps wd-steps">
          <i class="done"></i>
          <i></i>
          <i></i>
          <i></i>
        </div>
        <p class="wfo-kicker">Arrived 9:56 · Delivery · {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece` : ` pieces` }}</p>
        <h1 class="wfo-verb wfo-verb--mid">Three tasks<br />to finish.</h1>
        <p class="wfo-sub">Recipient {{ currentStop.customer }} · Receipt {{ currentStop.receipt }}</p>
        <div class="wfo-links">
          <button class="wfo-link" type="button"><Icon name="box" :size="20" /> Unload items</button>
          <button class="wfo-link wfo-link--danger wfo-link--end" type="button"><Icon name="box-x" :size="20" /> Can't complete</button>
        </div>
        <p class="wfo-label">Required · 1 of 4 done</p>
        <div class="wfo-rows">
          <button class="wfo-row" type="button">
            <span class="wfo-ico wfo-ico--done">
              <Icon name="check" :size="20" :stroke="2.6" />
            </span>
            <span class="wfo-row__t">Scan labels<small>{{ currentStop.pieces }} of {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece · 9:56` : ` pieces · 9:56` }}</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
          <button class="wfo-row" type="button">
            <span class="wfo-ico">
              <Icon name="camera" :size="20" />
            </span>
            <span class="wfo-row__t">Proof photo<small>Delivery or visit photo</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
          <button class="wfo-row" type="button">
            <span class="wfo-ico">
              <Icon name="note" :size="20" />
            </span>
            <span class="wfo-row__t">Driver note<small>For dispatch or the field tech</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
          <button class="wfo-row" type="button">
            <span class="wfo-ico">
              <Icon name="signature" :size="20" />
            </span>
            <span class="wfo-row__t">Signature<small>Name and signature of the recipient</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
        </div>
        <p class="wfo-label">Optional</p>
        <div class="wfo-rows">
          <button class="wfo-row" type="button">
            <span class="wfo-ico">
              <Icon name="door" :size="20" />
            </span>
            <span class="wfo-row__t">Delivery code<small>Where the package was left</small></span>
            <Icon class="wfo-row__end" name="chevron-right" :size="20" />
          </button>
        </div>
      </section>
      <footer class="wfo-foot">
        <div class="wfo-slide wfo-slide--off">
          <span class="wfo-slide__knob">
            <Icon name="check" :size="26" :stroke="3" />
          </span>
          <span class="wfo-slide__label">Slide to complete<small>Photo, note, signature</small></span>
          <button class="wfo-slide__tap" type="button">Tap</button>
        </div>
      </footer>
    </template>
  </WfoShell>
  <WfoShell v-else-if="screen === `sign`" :time="clockTime" :crumb="currentStop.street">
    <section class="wfo-body">
      <div class="wfo-steps wd-steps">
        <i class="done"></i>
        <i class="done"></i>
        <i class="done"></i>
        <i class="on"></i>
      </div>
      <p class="wfo-kicker">Scan, photo and note done · signature last</p>
      <h1 class="wfo-verb wfo-verb--mid">Get a<br />signature.</h1>
      <div class="wfo-field wd-gap">
        <Icon name="user" :size="20" />
        <span class="wfo-field__t"><small>Recipient name</small>{{ currentStop.customer }}</span>
        <button class="wfo-field__btn" type="button" aria-label="Edit name">
          <Icon name="edit" :size="18" />
        </button>
      </div>
      <div class="wd-pad">
        <svg viewBox="0 0 320 180" aria-hidden="true">
          <path
            d="M40 120c18-30 30-70 46-70 14 0-8 66 10 66 14 0 18-40 34-40 12 0 6 34 22 34 18 0 26-52 44-52 10 0 2 40 18 40 14 0 24-18 36-24"
            fill="none"
            stroke="#1e2b48"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          ></path>
          <path
            d="M200 132c20-6 50-8 78-4"
            fill="none"
            stroke="#1e2b48"
            stroke-width="3"
            stroke-linecap="round"
          ></path>
        </svg>
        <span class="wd-pad__line"></span>
        <span class="wd-pad__foot">Sign above · {{ currentStop.customer }}<button type="button">Clear</button></span>
      </div>
    </section>
    <footer class="wfo-foot">
      <button class="wfo-go wfo-go--wide" type="button"><Icon name="check" :size="20" :stroke="2.6" /> Save name and signature</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `code`" :time="clockTime" :crumb="currentStop.street">
    <section class="wfo-body">
      <p class="wfo-kicker">Optional · delivery code</p>
      <h1 class="wfo-verb wfo-verb--mid">Where did<br />you leave it?</h1>
      <div class="wfo-choices wd-gap">
        <button
          v-for="([code, label], index) in deliveryCodes"
          :key="code"
          class="wfo-choice wd-choice"
          :class="{ on: index === 0 }"
          type="button"
        >
          <span class="wfo-chip" :class="{ 'wfo-chip--navy': index === 0 }">{{ code }}</span>
          <span class="wfo-row__t">{{ label }}</span>
          <span class="wfo-choice__dot">
            <Icon v-if="index === 0" name="check" :size="14" :stroke="3" />
          </span>
        </button>
      </div>
    </section>
    <footer class="wfo-foot">
      <button class="wfo-go wfo-go--wide" type="button">Set delivery code</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `photo`" :time="clockTime" :crumb="currentStop.street">
    <section class="wfo-body">
      <div class="wfo-steps wd-steps">
        <i class="done"></i>
        <i class="on"></i>
        <i></i>
        <i></i>
      </div>
      <p class="wfo-kicker">Photo taken 9:57 · note and signature left</p>
      <h1 class="wfo-verb wfo-verb--mid">Looks good?</h1>
      <div class="wfo-cam wd-view">
        <span class="wd-view__door"></span>
        <span class="wd-view__box wd-view__box--a"></span>
        <span class="wd-view__box wd-view__box--b"></span>
        <span class="wd-view__box wd-view__box--c"></span>
        <span class="wd-view__ok"><Icon name="check" :size="16" :stroke="3" /> Photo taken</span>
      </div>
      <div class="wd-thumbs">
        <span class="wd-thumbs__one">
          <span></span>
        </span>
        <button class="wd-thumbs__add" type="button" aria-label="Add another photo">
          <Icon name="plus" :size="22" />
        </button>
        <span class="wfo-sub wd-thumbs__t">1 photo · door and packages</span>
      </div>
    </section>
    <footer class="wfo-foot wfo-foot--row">
      <button class="wfo-ghost" type="button"><Icon name="camera" :size="20" /> Retake</button>
      <button class="wfo-go" type="button"><Icon name="check" :size="20" :stroke="2.6" /> Use photo</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `scan`" :time="clockTime" :crumb="currentStop.street" dark>
    <template #right>
      <button class="wfo-top__btn" type="button" aria-label="Light">
        <Icon name="flash-off" :size="22" />
      </button>
    </template>
    <template #default>
      <section class="wfo-body">
        <p class="wfo-kicker">Scan the package barcode</p>
        <h1 class="wfo-verb wfo-verb--mid">Scan {{ currentStop.pieces }} labels.</h1>
        <div class="wfo-cam wd-scan">
          <span class="wd-scan__label">
            <Barcode :code="labelCode" :width="170" :height="54" />
            <small>{{ labelCode }}</small>
          </span>
          <span class="wd-scan__frame"></span>
          <span class="wd-scan__laser"></span>
        </div>
        <p class="wfo-label wd-dlabel">Scanned · 1 of {{ currentStop.pieces }}</p>
        <div class="wd-code">
          <Icon name="check-circle" :size="20" />
          <span class="wfo-field__t"><small>Label code</small>{{ currentStop.orderId }}-1</span>
          <button class="wfo-field__btn" type="button" aria-label="Remove">
            <Icon name="close" :size="18" />
          </button>
        </div>
        <button class="wfo-link wd-type" type="button"><Icon name="keyboard" :size="20" /> Type the code</button>
      </section>
      <footer class="wfo-foot">
        <button class="wfo-go wfo-go--wide" type="button">Finish scan</button>
      </footer>
    </template>
  </WfoShell>
  <WfoShell v-else :time="clockTime" :crumb="currentStop.street">
    <template #default>
      <section class="wfo-body">
        <p class="wfo-kicker">{{ currentStop.street }} · {{ currentStop.customer }}</p>
        <h1 class="wfo-verb wfo-verb--mid">Why can't<br />you deliver?</h1>
        <div class="wd-reasons">
          <button
            v-for="(reason, index) in FAILURE_REASONS"
            :key="reason"
            class="wfo-choice"
            :class="{ on: index === 0 }"
            type="button"
          >
            <span class="wfo-choice__dot">
              <Icon v-if="index === 0" name="check" :size="14" :stroke="3" />
            </span>
            <span class="wfo-row__t">{{ shortReason(reason) }}</span>
          </button>
        </div>
        <p class="wfo-label">Proof of attempt</p>
        <button class="wfo-row wd-proof" type="button">
          <span class="wfo-ico wfo-ico--done">
            <Icon name="check" :size="20" :stroke="2.6" />
          </span>
          <span class="wfo-row__t">Photo of the door<small>Required · taken 9:58</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row wd-proof" type="button">
          <span class="wfo-ico wfo-ico--done">
            <Icon name="check" :size="20" :stroke="2.6" />
          </span>
          <span class="wfo-row__t">Driver note<small>Required · added 9:58</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
      </section>
      <footer class="wfo-foot">
        <button class="wfo-go wfo-danger wfo-go--wide" type="button"><Icon name="box-x" :size="20" :stroke="2.2" /> Mark failed</button>
      </footer>
    </template>
    <template v-if="screen === `failconfirm`" #over>
      <div class="wfo-scrim"></div>
      <section class="wfo-sheet">
        <span class="wfo-sheet__grab"></span>
        <p class="wfo-kicker">{{ currentStop.street }} · {{ currentStop.customer }}</p>
        <h2 class="wfo-verb wfo-verb--mid">Mark this destination failed?</h2>
        <p class="wfo-note wfo-note--bad"><Icon name="alert" :size="18" /> The destination closes as Failed · Recipient Not Home. The {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece stay on the van and dispatch is notified.` : ` pieces stay on the van and dispatch is notified.` }}</p>
        <div class="wd-sheetbtns">
          <button class="wfo-ghost wfo-go--wide" type="button">Back</button>
          <button class="wfo-go wfo-danger wfo-go--wide" type="button"><Icon name="box-x" :size="20" :stroke="2.2" /> Mark failed</button>
        </div>
      </section>
    </template>
  </WfoShell>
</template>

<style scoped>
.wd-gap {
  margin-top: 16px;
}
.wd-steps {
  grid-template-columns: repeat(4, 1fr);
  margin-bottom: 16px;
}
.wd-now {
  margin: 4px 0;
}
.wd-btns {
  grid-template-columns: 1fr 1fr;
  align-self: stretch;
  gap: 8px;
  margin-top: 8px;
  display: grid;
}
.wd-btn {
  border-radius: 22px;
  height: 44px;
  padding: 0 12px;
  font-size: 15px;
}
.wd-top {
  align-self: flex-start;
}
.wd-endbar {
  padding: 8px var(--w-g) 30px;
  border-top: 1px solid var(--w-line);
  color: var(--w-ink-2);
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  font-size: 13px;
  display: flex;
}
.wd-endbar b {
  color: var(--w-ink);
}
.wd-endbar .wfo-link {
  margin: 0 -12px 0 0;
}
.wd-sheetbtns {
  flex-direction: column;
  gap: 8px;
  margin-top: 24px;
  display: flex;
}
.wfo .wd-sheetbtns > :deep(*) {
  flex: none;
}
.wd-pad {
  background: var(--w-paper-2);
  border-radius: 20px;
  height: 280px;
  margin-top: 16px;
  position: relative;
}
.wd-pad svg {
  width: 100%;
  height: 180px;
  position: absolute;
  top: 24px;
  left: 0;
}
.wd-pad__line {
  background: var(--w-line);
  height: 2px;
  position: absolute;
  bottom: 56px;
  left: 24px;
  right: 24px;
}
.wd-pad__foot {
  color: var(--w-ink-2);
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  position: absolute;
  bottom: 4px;
  left: 24px;
  right: 12px;
}
.wd-pad__foot button {
  height: 44px;
  color: var(--w-navy);
  cursor: pointer;
  background: 0 0;
  border: none;
  padding: 0 12px;
  font-size: 15px;
  font-weight: 700;
}
.wd-choice {
  min-height: 56px;
}
.wd-choice .wfo-chip {
  justify-content: center;
  min-width: 44px;
}
.wd-view {
  height: 300px;
  margin-top: 24px;
}
.wd-view__door {
  background: linear-gradient(#4d3a2b, #3a2b20);
  width: 180px;
  height: 250px;
  position: absolute;
  top: 24px;
  left: 64px;
  box-shadow: inset 0 0 0 8px #2d2119;
}
.wd-view__box {
  background: linear-gradient(160deg, #c99a62, #a6773f);
  position: absolute;
}
.wd-view__box--a {
  width: 100px;
  height: 80px;
  top: 216px;
  left: 58px;
}
.wd-view__box--b {
  width: 92px;
  height: 66px;
  top: 230px;
  left: 150px;
}
.wd-view__box--c {
  width: 64px;
  height: 48px;
  top: 174px;
  left: 92px;
}
.wd-view__ok {
  background: var(--w-go);
  color: var(--w-go-ink);
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  position: absolute;
  top: 12px;
  left: 12px;
}
.wd-thumbs {
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  display: flex;
}
.wd-thumbs__one {
  width: 56px;
  height: 56px;
  box-shadow: 0 0 0 2px var(--w-go);
  background: radial-gradient(110% 80% at 50% 30%, #6d6457 0%, #2a2620 80%);
  border-radius: 12px;
  position: relative;
  overflow: hidden;
}
.wd-thumbs__one span {
  background: #c99a62;
  width: 28px;
  height: 18px;
  position: absolute;
  bottom: 6px;
  left: 14px;
}
.wd-thumbs__add {
  border: 2px dashed var(--w-line);
  width: 56px;
  height: 56px;
  color: var(--w-ink-2);
  cursor: pointer;
  background: 0 0;
  border-radius: 12px;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wd-thumbs__t {
  margin: 0;
}
.wd-scan {
  background: radial-gradient(90% 80% at 50% 40%, #4b4f58 0%, #1c1f26 85%);
  height: 240px;
  margin-top: 24px;
}
.wd-scan__label {
  background: #f3efe7;
  border-radius: 6px;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 200px;
  padding: 12px 0 8px;
  display: flex;
  position: absolute;
  top: 60px;
  left: calc(50% - 100px);
  transform: rotate(-3deg);
}
.wd-scan__label small {
  color: #141414;
  font-size: 12px;
  font-weight: 700;
}
.wd-scan__frame {
  border: 3px solid var(--w-go);
  border-radius: 16px;
  width: 252px;
  height: 150px;
  position: absolute;
  top: 40px;
  left: calc(50% - 126px);
}
.wd-scan__laser {
  background: #ff5a4d;
  width: 220px;
  height: 2px;
  position: absolute;
  top: 112px;
  left: calc(50% - 110px);
  box-shadow: 0 0 8px #ff5a4d;
}
.wd-dlabel {
  color: #ffffffb3;
}
.wd-code {
  background: #ffffff1a;
  border-radius: 16px;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 8px 16px;
  display: flex;
}
.wd-code > svg {
  color: var(--w-go);
  flex: none;
}
.wd-code .wfo-field__t small {
  color: #ffffffa6;
}
.wd-code .wfo-field__btn {
  color: #fff;
}
.wd-type {
  margin-top: 8px;
}
.wd-reasons {
  border-top: 1px solid var(--w-line);
  grid-template-columns: 1fr 1fr;
  column-gap: 16px;
  margin-top: 16px;
  display: grid;
}
.wd-reasons .wfo-row__t {
  white-space: nowrap;
}
.wd-proof {
  border-bottom: 1px solid var(--w-line);
}
</style>
