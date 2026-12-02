<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import Banner from '@/components/ui/Banner.vue'
import { ASSET_INTENT_COPY, useDriverSession, type createDriverSession } from '@/modules/stores/driver-session'
import AssetIcon from '@/components/shared/AssetIcon.vue'
import IntentBadge from '@/components/next/assets/IntentBadge.vue'
import AssetRow from '@/components/next/assets/AssetRow.vue'
import CameraView from '@/components/shared/CameraView.vue'
import CheckRow from '@/components/ui/CheckRow.vue'

type DriverSession = ReturnType<typeof createDriverSession>

const { assetActions, assetFlow, pendingAssets, scannedAsset, STOP: stop } = useDriverSession() as DriverSession
const cameraState = computed(() =>
  assetFlow.scan === `matched` || assetFlow.scan === `problem` ? assetFlow.scan : `scanning`,
)
const cameraCode = computed(() => scannedAsset.value?.code ?? assetFlow.aim)
const asset = scannedAsset
const intentCopy = computed(() => (asset.value ? ASSET_INTENT_COPY[asset.value.intent] : ASSET_INTENT_COPY.drop))
const allChecksPassed = computed(() => assetFlow.checks.seal && assetFlow.checks.damage)
const manualCode = ref(``)
const codeNotFound = ref(false)
const codeInput = ref<HTMLInputElement>()
watch(
  () => assetFlow.scan,
  async (scanMode) => {
    if (scanMode === `manual`) {
      manualCode.value = ``
      codeNotFound.value = false
      await nextTick()
      codeInput.value?.focus()
    }
  },
)
function submitManualCode() {
  codeNotFound.value = !assetActions.scan(manualCode.value)
}
</script>

<template>
  <div class="scanner">
    <StatusBar dark />
    <CameraView :code="cameraCode" :state="cameraState" :light="assetFlow.light" :compact="cameraState !== `scanning`" @tap="assetActions.scan(cameraCode)">
      <Transition name="fade" mode="out-in">
        <p v-if="cameraState === `scanning`" :key="`hint`" class="scanner__hint">Fit the barcode inside the frame</p>
        <p v-else :key="cameraState" class="scanner__result"> Scanned <span class="scanner__mono">{{ cameraCode }}</span></p>
      </Transition>
    </CameraView>
    <header class="scanner__top">
      <button
        class="scanner__glass scanner__glass--round"
        type="button"
        aria-label="Close Scanner"
        @click="assetActions.closeScanner()"
      >
        <Icon name="close" :size="20" :stroke="2.4" />
      </button>
      <span class="scanner__title"><span class="scanner__over">Current destination</span> {{ stop.name }}</span>
      <button
        v-if="cameraState === `scanning`"
        class="scanner__glass"
        :class="{ 'scanner__glass--on': assetFlow.light }"
        type="button"
        :aria-pressed="assetFlow.light"
        @click="assetActions.toggleLight()"
      ><Icon :name="assetFlow.light ? `flash` : `flash-off`" :size="16" :stroke="2.2" /> {{ assetFlow.light ? `Light On` : `Light Off` }}</button>
      <span v-else class="scanner__spacer"></span>
    </header>
    <Transition name="sheet" mode="out-in">
      <section :key="assetFlow.scan" class="sheet">
        <span class="sheet__grabber"></span>
        <template v-if="assetFlow.scan === `scanning`">
          <h2 class="sheet__title">Scan an Asset</h2>
          <p class="sheet__sub">{{ pendingAssets.length }} left at this destination</p>
          <div class="sheet__list">
            <AssetRow v-for="pendingAsset in pendingAssets" :key="pendingAsset.id" :asset="pendingAsset" badge compact @click="assetActions.scan(pendingAsset.code)" />
          </div>
          <AppButton variant="secondary" icon="keyboard" block @click="assetActions.manual()">Enter Code Instead</AppButton>
        </template>
        <template v-else-if="assetFlow.scan === `manual`">
          <h2 class="sheet__title">Enter Label Code</h2>
          <p class="sheet__sub">Type the code printed under the barcode</p>
          <form class="sheet__form" @submit.prevent="submitManualCode">
            <label class="code-input" :class="{ 'code-input--error': codeNotFound }">
              <Icon name="scan" :size="18" />
              <input
                ref="codeInput"
                class="code-input__field"
                placeholder="R4M-TRL-426"
                autocapitalize="characters"
                spellcheck="false"
                @input="codeNotFound = false"
                v-model="manualCode"
              />
            </label>
            <p v-if="codeNotFound" class="sheet__error">We couldn't find this code. Check it and try again.</p>
            <div class="sheet__actions">
              <AppButton block :disabled="!manualCode.trim()" @click="submitManualCode">Find Asset</AppButton>
              <button class="sheet__link sheet__link--center" type="button" @click="assetActions.rescan()">Back to Camera</button>
            </div>
          </form>
        </template>
        <template v-else-if="assetFlow.scan === `matched` && asset">
          <div class="sheet__asset">
            <AssetIcon :kind="asset.kind" />
            <div class="sheet__asset-text">
              <IntentBadge :intent="asset.intent" />
              <h2 class="sheet__name">{{ asset.name }}</h2>
              <p class="sheet__type">{{ asset.type }}</p>
            </div>
          </div>
          <div class="sheet__place">
            <span class="sheet__place-label">{{ intentCopy.where }}</span>
            <span class="sheet__place-value"><Icon name="pin" :size="20" />{{ asset.place }}</span>
          </div>
          <h3 class="sheet__h">Check before you confirm</h3>
          <div class="sheet__checks">
            <CheckRow
              label="Seal intact"
              :value="asset.seal"
              :checked="assetFlow.checks.seal"
              @toggle="assetActions.toggleCheck(`seal`)"
            />
            <CheckRow label="No new damage" :checked="assetFlow.checks.damage" @toggle="assetActions.toggleCheck(`damage`)" />
          </div>
          <AppButton v-if="allChecksPassed" icon="check" block @click="assetActions.confirm()">{{ intentCopy.confirm }}</AppButton>
          <AppButton v-else variant="danger" icon="alert-circle" block @click="assetActions.report(asset)">Report Damage</AppButton>
          <div class="sheet__links">
            <button v-if="allChecksPassed" class="sheet__link" type="button" @click="assetActions.report(asset)">Report Damage</button>
            <span v-else></span>
            <button class="sheet__link" type="button" @click="assetActions.rescan()">Wrong Asset? Scan Again</button>
          </div>
        </template>
        <template v-else-if="asset">
          <Banner
            tone="danger"
            icon="alert-circle"
            title="Not for this destination"
            :text="`Expected at ${asset.place}`"
          />
          <div class="sheet__asset sheet__asset--problem">
            <AssetIcon :kind="asset.kind" />
            <div class="sheet__asset-text">
              <h2 class="sheet__name">{{ asset.name }}</h2>
              <p class="sheet__type">{{ asset.type }}</p>
            </div>
          </div>
          <p class="sheet__body">This {{ asset.kind }} isn't on today's list for {{ stop.name }}. Leave it where it is.</p>
          <div class="sheet__actions">
            <AppButton icon="scan" block @click="assetActions.rescan()">Scan Again</AppButton>
            <AppButton variant="secondary" block @click="assetActions.report(asset)">Report a Problem</AppButton>
          </div>
        </template>
      </section>
    </Transition>
  </div>
</template>

<style scoped>
.scanner {
  background: var(--c-nav-bg);
  position: absolute;
  inset: 0;
}
.scanner__top {
  z-index: 10;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  display: flex;
  position: absolute;
  top: 54px;
  left: 0;
  right: 0;
}
.scanner__title {
  min-width: 0;
  white-space: nowrap;
  color: #fff;
  flex-direction: column;
  flex: 1;
  display: flex;
  overflow: hidden;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.scanner__over {
  color: var(--c-nav-ink-2);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.scanner__glass {
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  height: 44px;
  color: #fff;
  cursor: pointer;
  background: #ffffff1f;
  border: 1px solid #ffffff24;
  border-radius: 22px;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  transition:
    background-color 0.16s,
    color 0.16s;
  display: inline-flex;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.scanner__glass--round {
  justify-content: center;
  width: 40px;
  padding: 0;
}
.scanner__glass--on {
  color: var(--c-text-1);
  background: #fff;
}
.scanner__spacer {
  width: 40px;
}
.scanner__hint,
.scanner__result {
  white-space: nowrap;
  margin: 0;
  position: absolute;
  top: 376px;
  left: 50%;
  transform: translate(-50%);
}
.scanner__hint {
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  color: #fff;
  background: #0000008c;
  border-radius: 18px;
  padding: 8px 14px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.scanner__result {
  color: #fffc;
  top: 294px;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.scanner__mono {
  color: #fff;
  margin-left: 4px;
  font-family: var(--ts-mono-family);
  font-size: var(--ts-mono-size);
  font-weight: var(--ts-mono-weight);
  line-height: var(--ts-mono-lh);
  letter-spacing: var(--ts-mono-ls);
  text-transform: var(--ts-mono-tt);
}
.sheet {
  z-index: 20;
  padding: 0 var(--sp-gutter) 34px;
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.sheet__grabber {
  background: var(--c-line-strong);
  border-radius: 3px;
  width: 36px;
  height: 5px;
  margin: 8px auto 14px;
  display: block;
}
.sheet__title {
  margin: 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.sheet__sub {
  color: var(--c-text-2);
  margin: 2px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.sheet__list {
  margin: 8px 0 24px;
}
.sheet__list > :deep(* + *) {
  border-top: 1px solid var(--c-line);
}
.sheet__form {
  margin-top: 16px;
}
.code-input {
  border: 2px solid var(--c-primary);
  border-radius: var(--r-control);
  height: 58px;
  box-shadow: 0 0 0 4px var(--c-primary-soft);
  color: var(--c-text-2);
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  display: flex;
}
.code-input--error {
  border-color: var(--c-danger);
  box-shadow: 0 0 0 4px var(--c-danger-soft);
}
.code-input__field {
  min-width: 0;
  font-family:
    ui-monospace,
    SF Mono,
    Menlo,
    monospace;
  font-size: var(--fs-title);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--c-text-1);
  background: 0 0;
  border: none;
  outline: none;
  flex: 1;
  font-weight: 600;
}
.code-input__field::placeholder {
  color: var(--c-text-3);
  font-weight: 500;
}
.sheet__error {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--c-danger);
  margin: 8px 0 0;
}
.sheet__actions {
  flex-direction: column;
  gap: 10px;
  margin-top: 16px;
  display: flex;
}
.sheet__asset {
  align-items: flex-start;
  gap: 14px;
  display: flex;
}
.sheet__asset--problem {
  align-items: center;
  margin-top: 16px;
}
.sheet__asset-text {
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  display: flex;
}
.sheet__name {
  margin: 6px 0 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.sheet__asset--problem .sheet__name {
  margin: 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.sheet__type {
  color: var(--c-text-2);
  margin: 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.sheet__place {
  border-radius: var(--r-card);
  background: var(--c-surface-2);
  flex-direction: column;
  margin-top: 16px;
  padding: 12px 16px;
  display: flex;
}
.sheet__place-label {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.sheet__place-value {
  align-items: center;
  gap: 6px;
  margin-top: 2px;
  display: inline-flex;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.sheet__place-value .icon {
  color: var(--c-primary);
}
.sheet__h {
  margin: 18px 0 2px;
  font-family: var(--ts-overline-family);
  font-size: var(--ts-overline-size);
  font-weight: var(--ts-overline-weight);
  line-height: var(--ts-overline-lh);
  letter-spacing: var(--ts-overline-ls);
  text-transform: var(--ts-overline-tt);
}
.sheet__checks {
  margin-bottom: 24px;
}
.sheet__body {
  color: var(--c-text-2);
  margin: 14px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.sheet__links {
  justify-content: space-between;
  margin-top: 6px;
  display: flex;
}
.sheet__link {
  height: 40px;
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
  padding: 0 2px;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.sheet__link--center {
  align-self: center;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.18s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.sheet-enter-active {
  transition: transform 0.32s cubic-bezier(0.2, 0.9, 0.25, 1);
}
.sheet-leave-active {
  transition: transform 0.16s ease-in;
}
.sheet-enter-from,
.sheet-leave-to {
  transform: translateY(100%);
}
</style>
