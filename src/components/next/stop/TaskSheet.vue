<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { HANDOFF_OPTIONS } from '@/modules/data/demo-route'
import TextField from '@/components/ui/TextField.vue'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import { useDriverSession } from '@/modules/stores/driver-session'
import Chip from '@/components/ui/Chip.vue'
import DeliveryCode from '@/components/next/stop/DeliveryCode.vue'
import { protoSettings } from '@/modules/proto/board-screens'
import gh from '@/assets/img/gh.jpg'
import hh from '@/assets/img/hh.jpg'
import type { DeliveryTask } from '@/modules/data/demo-route'

const props = defineProps<{
  task?: DeliveryTask
}>()
const { actions, currentDestination, flow } = useDriverSession()
const photoTaken = ref(false)
const scannedCount = computed<number>({
  get: () => flow.scanned,
  set: (value) => (flow.scanned = value),
})
const allScanned = computed<boolean>(() => scannedCount.value >= currentDestination.value.pieces)
const torchOn = ref(false)
const manualEntry = ref(false)
const manualCode = ref(``)
const askMissingReason = ref(false)
const missingReason = ref(``)
const signerName = ref<string>(currentDestination.value.customer)
const handoffNote = ref(``)
const missingReasons = [`Package missing`, `Label damaged`, `Wrong package`, `Other`]
function addManualCode() {
  if (manualCode.value.trim() && !allScanned.value) {
    scannedCount.value++
    manualCode.value = ``
    manualEntry.value = false
  }
}
function finishScan() {
  if (!allScanned.value && !askMissingReason.value) askMissingReason.value = true
  else actions.finishTask(props.task.id)
}
const strokes = ref<string[]>([])
const signPad = ref<SVGSVGElement>()
let drawing = false
let autoScanTimer: ReturnType<typeof setTimeout> | undefined
onMounted(() => {
  if (props.task.kind === `scan`) {
    const scanNext = () => {
      if (manualEntry.value || askMissingReason.value || scannedCount.value >= Math.min(2, currentDestination.value.pieces)) return
      scannedCount.value++
      autoScanTimer = setTimeout(scanNext, 900)
    }
    autoScanTimer = setTimeout(scanNext, 900)
  }
})
onBeforeUnmount(() => clearTimeout(autoScanTimer))
function pointerToSvg(event: PointerEvent): string {
  const rect = signPad.value.getBoundingClientRect()
  const scale = rect.width / signPad.value.clientWidth || 1
  return `${((event.clientX - rect.left) / scale).toFixed(1)} ${((event.clientY - rect.top) / scale).toFixed(1)}`
}
function startStroke(event: PointerEvent) {
  drawing = true
  const target = event.target as Element
  target.setPointerCapture?.(event.pointerId)
  strokes.value.push(`M${pointerToSvg(event)}`)
}
function extendStroke(event: PointerEvent) {
  if (drawing) strokes.value[strokes.value.length - 1] += ` L${pointerToSvg(event)}`
}
function endStroke() {
  drawing = false
}
const canFinish = computed<boolean>(() =>
  props.task.kind === `photo`
    ? photoTaken.value
    : props.task.kind === `scan`
      ? askMissingReason.value
        ? missingReason.value !== ``
        : scannedCount.value > 0
      : props.task.kind === `signature`
        ? strokes.value.length > 0 && signerName.value.trim().length > 0
        : handoffNote.value.trim().length > 0,
)
const finishLabel = computed<string>(
  () =>
    ({
      photo: `Use Photo`,
      scan: askMissingReason.value ? `Finish with ${scannedCount.value} of ${currentDestination.value.pieces}` : `Finish Scan`,
      signature: `Save Signature`,
      note: `Save Note`,
      code: `Set Delivery Code`,
    })[props.task.kind],
)
</script>

<template>
  <DeliveryCode v-if="task.kind === `code`" @close="actions.closeSheet()" @set="actions.setCode" />
  <ModalSheet v-else :title="task.label" :subtitle="`${currentDestination.street} · ${currentDestination.customer}`" @close="actions.closeSheet()">
    <template #footer>
      <AppButton v-if="task.kind === `photo` && !photoTaken" icon="camera" block @click="photoTaken = true">Take Photo</AppButton>
      <template v-else>
        <AppButton v-if="task.kind === `photo`" variant="secondary" block @click="photoTaken = false">Retake</AppButton>
        <AppButton
          v-if="task.kind === `scan`"
          block
          :variant="allScanned || askMissingReason ? `primary` : `secondary`"
          :disabled="!canFinish"
          @click="finishScan"
        >{{ finishLabel }}</AppButton>
        <AppButton v-else block :disabled="!canFinish" @click="actions.finishTask(task.id)">{{ finishLabel }}</AppButton>
      </template>
    </template>
    <template #default>
      <div v-if="task.kind === `photo`" class="viewfinder" :class="{ 'viewfinder--shot': photoTaken }">
        <img
          v-if="protoSettings.design === `next`"
          class="viewfinder__photo"
          :src="hh"
          alt=""
          draggable="false"
        />
        <svg v-else viewBox="0 0 300 220" class="viewfinder__scene">
          <rect width="300" height="220" fill="#5b5148"></rect>
          <rect y="150" width="300" height="70" fill="#3b342e"></rect>
          <rect x="40" y="20" width="90" height="150" fill="#7b6a5a"></rect>
          <path d="M150 110h90v70h-90z" fill="#c99a62"></path>
          <path d="M150 110l20-14h90l-20 14z" fill="#ddb47c"></path>
          <path d="M240 110l20-14v70l-20 14z" fill="#a9824f"></path>
          <rect x="185" y="125" width="34" height="16" fill="#f3efe7"></rect>
        </svg>
        <span v-if="photoTaken" class="viewfinder__done"><Icon name="check" :size="16" :stroke="3" />Photo taken</span>
        <span v-else class="viewfinder__hint">Show the package and the door</span>
      </div>
      <template v-else-if="task.kind === `scan`">
        <div
          class="viewfinder viewfinder--scan"
          :class="{ 'viewfinder--lit': torchOn, 'viewfinder--real': protoSettings.design === `next` }"
        >
          <img
            v-if="protoSettings.design === `next`"
            class="viewfinder__label"
            :src="gh"
            alt=""
            draggable="false"
          />
          <button
            class="scan__torch"
            :class="{ 'scan__torch--on': torchOn }"
            type="button"
            :aria-pressed="torchOn"
            @click="torchOn = !torchOn"
          ><Icon :name="torchOn ? `flash` : `flash-off`" :size="16" :stroke="2.2" /> {{ torchOn ? `Light On` : `Light Off` }}</button>
          <span class="scan__count" :class="{ 'scan__count--done': allScanned }">{{ scannedCount }} of {{ currentDestination.pieces }} scanned</span>
          <div class="scan__frame" :class="{ 'scan__frame--ok': allScanned }">
            <svg v-if="!(protoSettings.design === `next`)" viewBox="0 0 160 60" width="160" height="60">
              <g fill="#141414">
                <rect x="4" width="3" height="48"></rect>
                <rect x="10" width="1.5" height="48"></rect>
                <rect x="14" width="4" height="48"></rect>
                <rect x="21" width="2" height="48"></rect>
                <rect x="26" width="1.5" height="48"></rect>
                <rect x="30" width="5" height="48"></rect>
                <rect x="38" width="2" height="48"></rect>
                <rect x="43" width="3" height="48"></rect>
                <rect x="49" width="1.5" height="48"></rect>
                <rect x="53" width="4" height="48"></rect>
                <rect x="60" width="2" height="48"></rect>
                <rect x="65" width="3" height="48"></rect>
                <rect x="71" width="1.5" height="48"></rect>
                <rect x="75" width="5" height="48"></rect>
                <rect x="83" width="2" height="48"></rect>
                <rect x="88" width="3" height="48"></rect>
                <rect x="94" width="1.5" height="48"></rect>
                <rect x="98" width="4" height="48"></rect>
                <rect x="105" width="2" height="48"></rect>
                <rect x="110" width="3" height="48"></rect>
                <rect x="116" width="1.5" height="48"></rect>
                <rect x="120" width="5" height="48"></rect>
                <rect x="128" width="2" height="48"></rect>
                <rect x="133" width="3" height="48"></rect>
                <rect x="139" width="1.5" height="48"></rect>
                <rect x="143" width="4" height="48"></rect>
                <rect x="150" width="2" height="48"></rect>
              </g>
              <text x="80" y="58" text-anchor="middle" font-size="8" fill="#141414">{{ currentDestination.orderId }}</text>
            </svg>
            <span v-if="!allScanned" class="scan__line"></span>
          </div>
          <span class="viewfinder__hint">{{ allScanned ? `All labels match order ${currentDestination.orderId}` : `Point the camera at the next label` }}</span>
        </div>
        <div v-if="askMissingReason" class="scan__why">
          <p class="scan__why-title">{{ currentDestination.pieces - scannedCount }} {{ currentDestination.pieces - scannedCount === 1 ? `package is` : `packages are` }} not scanned. Why?</p>
          <div class="note__presets">
            <Chip v-for="option in missingReasons" :key="option" :selected="missingReason === option" @click="missingReason = option">{{ option }}</Chip>
          </div>
        </div>
        <div v-else-if="manualEntry" class="scan__manual">
          <TextField
            v-model="manualCode"
            label="Label Code"
            placeholder="Type the code under the barcode"
            icon="keyboard"
          />
          <AppButton variant="secondary" :disabled="!manualCode.trim()" @click="addManualCode">Add Code</AppButton>
        </div>
        <template v-else-if="allScanned"></template>
        <AppButton v-else class="scan__link" variant="secondary" icon="keyboard" block @click="manualEntry = true">Enter Code Instead</AppButton>
      </template>
      <div v-else-if="task.kind === `signature`" class="sign">
        <TextField
          v-model="signerName"
          class="sign__name"
          label="Signed by"
          placeholder="Recipient name"
          icon="user"
        />
        <svg
          ref="signPad"
          class="sign__pad"
          @pointerdown.prevent="startStroke"
          @pointermove.prevent="extendStroke"
          @pointerup="endStroke"
          @pointerleave="endStroke"
        >
          <path
            v-for="(stroke, strokeIndex) in strokes"
            :key="strokeIndex"
            :d="stroke"
            fill="none"
            stroke="var(--c-text-1)"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          ></path>
        </svg>
        <div class="sign__line">
          <span>Sign above · {{ signerName || `Recipient` }}</span>
          <button v-if="strokes.length" type="button" class="sign__clear" @click="strokes = []">Clear</button>
        </div>
      </div>
      <div v-else class="note">
        <div class="note__presets">
          <Chip v-for="option in HANDOFF_OPTIONS" :key="option" :selected="handoffNote === option" @click="handoffNote = option">{{ option }}</Chip>
        </div>
        <textarea
          class="note__input"
          rows="4"
          placeholder="Add a note for the dispatcher"
          v-model="handoffNote"
        ></textarea>
      </div>
    </template>
  </ModalSheet>
</template>

<style scoped>
.viewfinder {
  border-radius: var(--r-card);
  background: #111;
  justify-content: center;
  align-items: center;
  height: 300px;
  display: flex;
  position: relative;
  overflow: hidden;
}
.viewfinder__scene {
  object-fit: cover;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
.viewfinder--shot .viewfinder__scene {
  animation: 0.26s flash;
}
.viewfinder__hint,
.viewfinder__done {
  border-radius: var(--r-control);
  color: #fff;
  white-space: nowrap;
  background: #0000008c;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  display: inline-flex;
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translate(-50%);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.viewfinder__done {
  background: var(--c-success);
}
.viewfinder--scan {
  background: #2d2a27;
}
.viewfinder__photo {
  object-fit: cover;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
.viewfinder__label {
  width: 540px;
  max-width: none;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-52%, -59%);
}
.viewfinder--lit .viewfinder__label {
  filter: brightness(1.12);
}
.viewfinder--real .scan__frame {
  background: 0 0;
  width: 232px;
  height: 104px;
  padding: 0;
}
.scan__frame {
  outline-offset: 14px;
  background: #f4f1ea;
  border-radius: var(--r-sm);
  outline: 3px solid #ffffffb3;
  padding: 18px 22px 12px;
  transition: outline-color 0.2s;
  position: relative;
}
.scan__frame--ok {
  outline-color: var(--c-success);
}
.scan__line {
  background: #ff3b30;
  height: 2px;
  animation: 1.2s ease-in-out infinite alternate sweep;
  position: absolute;
  top: 50%;
  left: 10px;
  right: 10px;
  box-shadow: 0 0 8px #ff3b30;
}
.scan__torch {
  color: #fff;
  height: 44px;
  cursor: pointer;
  background: #00000080;
  border: none;
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  display: inline-flex;
  position: absolute;
  top: 12px;
  right: 12px;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.scan__torch--on {
  color: #111;
  background: #fff;
}
.viewfinder--lit {
  background: #5a554e;
}
.scan__count {
  color: #fff;
  height: 32px;
  font-variant-numeric: tabular-nums;
  background: #00000080;
  border-radius: 999px;
  align-items: center;
  padding: 0 12px;
  display: inline-flex;
  position: absolute;
  top: 12px;
  left: 12px;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.scan__count--done {
  background: var(--c-success);
}
.scan__link {
  margin-top: 12px;
}
.scan__manual {
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
  display: flex;
}
.scan__why {
  margin-top: 12px;
}
.scan__why-title {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  font-weight: var(--fw-strong);
  margin: 0 0 8px;
}
.sign__name {
  margin-bottom: 12px;
}
.sign__pad {
  border-radius: var(--r-card);
  background: var(--c-surface-2);
  touch-action: none;
  cursor: crosshair;
  width: 100%;
  height: 240px;
  display: block;
}
.sign__line {
  border-top: 1px dashed var(--c-line-strong);
  font-size: var(--fs-small);
  color: var(--c-text-3);
  justify-content: space-between;
  margin-top: 8px;
  padding-top: 8px;
  display: flex;
}
.sign__clear {
  color: var(--c-primary);
  font-weight: var(--fw-strong);
  cursor: pointer;
  background: 0 0;
  border: none;
  padding: 0;
}
.note__presets {
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
  display: flex;
}
.note__input {
  border: 1px solid var(--c-line);
  border-radius: var(--r-control);
  background: var(--c-surface);
  width: 100%;
  font-family: var(--font);
  font-size: var(--fs-body);
  color: var(--c-text-1);
  resize: none;
  padding: 12px;
}
.note__input:focus {
  outline: 2px solid var(--c-primary);
  outline-offset: -1px;
}
@keyframes flash {
  0% {
    filter: brightness(3);
  }
}
@keyframes sweep {
  0% {
    transform: translateY(-26px);
  }
  to {
    transform: translateY(26px);
  }
}
.sign__line > span {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
</style>
