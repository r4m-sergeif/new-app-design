<script lang="ts">
const ON_BOARD_SINCE = `8:41 AM`
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { STOP_ASSETS, UNLISTED_ASSET } from '@/modules/stores/driver-session'
import AssetIcon from '@/components/shared/AssetIcon.vue'
import AssetIllustration from '@/components/shared/AssetIllustration.vue'
import Barcode from '@/components/shared/Barcode.vue'
import CameraView from '@/components/shared/CameraView.vue'
import PuoShell from '@/components/concepts/pulse/PuoShell.vue'

const props = defineProps<{
  screen?: string
}>()
const [dropOffAsset, pickUpAsset, pickedUpAsset] = STOP_ASSETS
const clockTime = computed(() => (props.screen === `list` ? `12:44` : props.screen === `asset` ? `12:45` : `12:46`))
const cameraState = computed(() => (props.screen === `match` ? `matched` : props.screen === `wrong` ? `problem` : `scanning`))
const scannedCode = computed(() => (props.screen === `wrong` ? UNLISTED_ASSET.code : dropOffAsset.code))
</script>

<template>
  <PuoShell
    :head="screen === `list` || screen === `asset` ? `push` : `none`"
    :time="clockTime"
    :title="screen === `asset` ? dropOffAsset.name : `Building B yard`"
    :sub="screen === `asset` ? `${dropOffAsset.type} · ${dropOffAsset.features}` : `Assets · depot · 1 of 3 done`"
  >
    <template v-if="screen === `list`">
      <section class="puo-hero puo-hero--md">
        <span class="puo-hero__k">Yard gate closes in</span>
        <span class="puo-hero__v">46 min</span>
        <span class="puo-hero__m">Gate closes 1:30 PM · 2 assets left</span>
      </section>
      <div class="as-bar">
        <i :style="{ width: `33%` }"></i>
      </div>
      <div class="puo-search">
        <Icon name="search" :size="20" />
        <span>Find by name or label code</span>
      </div>
      <p class="puo-cap">To drop off · 1</p>
      <div class="puo-list">
        <div class="puo-ev as-row">
          <AssetIcon :kind="dropOffAsset.kind" size="small" />
          <span class="puo-ev__b">
            <b>{{ dropOffAsset.name }}</b>
            <small>Leave at {{ dropOffAsset.place }} · since {{ ON_BOARD_SINCE }}</small>
          </span>
          <Icon name="chevron-right" :size="18" />
        </div>
      </div>
      <p class="puo-cap">To pick up · 1</p>
      <div class="puo-list">
        <div class="puo-ev as-row">
          <AssetIcon :kind="pickUpAsset.kind" size="small" />
          <span class="puo-ev__b">
            <b>{{ pickUpAsset.name }}</b>
            <small>Pick up from {{ pickUpAsset.place }}</small>
          </span>
          <Icon name="chevron-right" :size="18" />
        </div>
      </div>
      <p class="puo-cap">Done · 1</p>
      <div class="puo-list">
        <div class="puo-ev puo-ev--ok as-row">
          <AssetIcon :kind="pickedUpAsset.kind" size="small" done />
          <span class="puo-ev__b">
            <b>{{ pickedUpAsset.name }}</b>
            <small>Picked up from {{ pickedUpAsset.place }}</small>
          </span>
          <span class="puo-ev__r puo-ok">12:41</span>
        </div>
      </div>
      <div class="puo-cta">
        <div class="puo-pair">
          <button class="puo-sec" type="button">Back to destination</button>
          <button class="puo-go" type="button"><Icon name="scan" :size="22" /> Scan asset</button>
        </div>
      </div>
    </template>
    <template v-else-if="screen === `asset`">
      <section class="puo-card as-banner">
        <Icon name="drop" :size="22" />
        <span class="puo-ev__b">
          <b>Drop off at {{ dropOffAsset.place }}</b>
          <small>On board since {{ ON_BOARD_SINCE }}</small>
        </span>
        <span class="as-banner__v">
          <b>4h 04m</b>
          <small>on board</small>
        </span>
      </section>
      <figure class="as-photo">
        <AssetIllustration :kind="dropOffAsset.kind" :number="dropOffAsset.code.split(`-`).pop()" />
        <figcaption><Icon name="camera" :size="14" /> Photo · {{ ON_BOARD_SINCE }}</figcaption>
        <button class="puo-icon" type="button" aria-label="Take photo">
          <Icon name="camera" :size="20" />
        </button>
      </figure>
      <section class="puo-card as-code">
        <div class="as-code__top">
          <span>
            <small>Label code</small>
            <b>{{ dropOffAsset.code }}</b>
          </span>
          <Barcode :code="dropOffAsset.code" :width="88" :height="36" color="currentColor" />
        </div>
        <div class="as-grid">
          <span>
            <small>Serial number</small>
            <b>{{ dropOffAsset.serial }}</b>
          </span>
          <span>
            <small>Seal number</small>
            <b>{{ dropOffAsset.seal }}</b>
          </span>
        </div>
      </section>
      <p class="puo-cap">Specifications</p>
      <section class="puo-facts as-specs">
        <span v-for="spec in dropOffAsset.specs" :key="spec.label">
          <small>{{ spec.label }}</small>
          <b>{{ spec.value }}</b>
        </span>
      </section>
      <div class="puo-cta">
        <button class="puo-go" type="button"><Icon name="scan" :size="22" /> Scan to drop off</button>
      </div>
    </template>
    <template v-else>
      <CameraView class="as-cam" :code="scannedCode" :state="cameraState" />
      <header class="puo-push">
        <button class="puo-icon" type="button" aria-label="Close scanner">
          <Icon name="close" :size="22" :stroke="2.4" />
        </button>
        <span class="puo-push__t">
          <b>Building B yard</b>
          <small>Scan an asset · 12:46</small>
        </span>
        <button v-if="screen === `scan`" class="puo-chip" type="button"><Icon name="flash-off" :size="16" /> Light off</button>
      </header>
      <section class="puo-sheet as-sheet">
        <span class="puo-sheet__grab"></span>
        <template v-if="screen === `scan`">
          <div class="as-sheet__head">
            <b>Scan an asset</b>
            <span class="puo-delta puo-delta--blue">2 left here</span>
          </div>
          <div class="puo-list as-pend">
            <div v-for="asset in [dropOffAsset, pickUpAsset]" :key="asset.id" class="puo-ev">
              <AssetIcon :kind="asset.kind" size="small" />
              <span class="puo-ev__b">
                <b>{{ asset.name }}</b>
                <small>{{ asset.code }} · {{ asset.intent === `drop` ? `Drop off` : `Pick up` }}</small>
              </span>
            </div>
          </div>
          <button class="puo-sec puo-sec--wide as-full" type="button"><Icon name="keyboard" :size="20" /> Enter code instead</button>
        </template>
        <template v-else-if="screen === `match`">
          <div class="as-hit">
            <AssetIcon :kind="dropOffAsset.kind" />
            <span class="puo-ev__b">
              <small class="puo-ok">Expected · Drop off</small>
              <b>{{ dropOffAsset.name }}</b>
              <small>{{ dropOffAsset.type }}</small>
            </span>
            <span class="as-hit__at">
              <small>Leave at</small>
              <b>{{ dropOffAsset.place }}</b>
            </span>
          </div>
          <p class="puo-cap as-cap">Check before you confirm</p>
          <div class="puo-group">
            <div class="puo-row">
              <i class="as-check"></i>
              <span class="puo-row__b">
                <b>Seal intact</b>
                <small>{{ dropOffAsset.seal }}</small>
              </span>
            </div>
            <div class="puo-row">
              <i class="as-check"></i>
              <span class="puo-row__b">
                <b>No new damage</b>
              </span>
            </div>
          </div>
          <button class="puo-go as-full" type="button"><Icon name="check" :size="22" /> Confirm drop off</button>
          <div class="as-links">
            <button class="puo-link" type="button">Report damage</button>
            <button class="puo-link" type="button">Wrong asset? Rescan</button>
          </div>
        </template>
        <template v-else>
          <div class="as-warn">
            <Icon name="alert-circle" :size="22" />
            <span class="puo-ev__b">
              <b>Not for this destination</b>
              <small>Expected at {{ UNLISTED_ASSET.place }}</small>
            </span>
          </div>
          <div class="as-hit">
            <AssetIcon :kind="UNLISTED_ASSET.kind" />
            <span class="puo-ev__b">
              <b>{{ UNLISTED_ASSET.name }}</b>
              <small>{{ UNLISTED_ASSET.type }} · {{ UNLISTED_ASSET.code }}</small>
            </span>
          </div>
          <p class="as-text">This trailer isn't on today's list for Building B yard. Leave it where it is.</p>
          <div class="puo-pair">
            <button class="puo-sec" type="button">Report a problem</button>
            <button class="puo-go" type="button"><Icon name="scan" :size="20" /> Scan again</button>
          </div>
        </template>
      </section>
    </template>
  </PuoShell>
</template>

<style scoped>
.as-bar {
  height: 8px;
  margin: 16px var(--p-g) 0;
  background: var(--p-s2);
  border-radius: 4px;
}
.as-bar i {
  background: var(--p-ok);
  border-radius: 4px;
  height: 100%;
  display: block;
}
.as-row {
  cursor: pointer;
}
.as-row > svg:last-child {
  color: var(--p-ink-3);
}
.as-banner {
  align-items: center;
  gap: 12px;
  margin-top: 20px;
  padding: 8px 16px;
  display: flex;
}
.as-banner > svg {
  color: var(--p-blue);
  flex: none;
}
.as-banner__v {
  flex-direction: column;
  align-items: flex-end;
  display: flex;
}
.as-banner__v b {
  color: var(--p-warn);
  font-size: 22px;
  line-height: 28px;
}
.as-banner__v small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.as-photo {
  height: 168px;
  margin: 12px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: #e9edf3;
  border-radius: 16px;
  position: relative;
  overflow: hidden;
}
.as-photo figcaption {
  background: #121b33d9;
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
.as-photo .puo-icon {
  position: absolute;
  bottom: 8px;
  right: 8px;
}
.as-code {
  margin-top: 12px;
  padding: 12px 16px;
}
.as-code__top {
  border-bottom: 1px solid var(--p-line);
  justify-content: space-between;
  align-items: center;
  padding-bottom: 8px;
  display: flex;
}
.as-code__top span,
.as-grid span {
  flex-direction: column;
  display: flex;
}
.as-code small,
.as-grid small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.as-code__top b {
  font-size: 20px;
  line-height: 28px;
}
.as-grid {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 8px;
  display: grid;
}
.as-grid b {
  font-size: 15px;
}
.as-specs {
  margin-top: 0;
}
.as-specs b {
  font-size: 15px;
}
.as-cam {
  inset: 0 0 260px;
  position: absolute !important;
}
.as-sheet {
  z-index: 6;
}
.as-sheet__head {
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.as-sheet__head b {
  font-size: 20px;
  line-height: 28px;
}
.as-pend {
  margin: 8px 0;
}
.as-full {
  width: 100%;
  margin-top: 8px;
}
.as-hit {
  align-items: center;
  gap: 12px;
  display: flex;
}
.as-hit .puo-ev__b b {
  font-size: 20px;
  line-height: 28px;
}
.as-hit__at {
  flex-direction: column;
  align-items: flex-end;
  display: flex;
}
.as-hit__at small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.as-hit__at b {
  white-space: nowrap;
  font-size: 17px;
}
.as-cap {
  margin-top: 16px !important;
}
.as-check {
  background: var(--p-go);
  border-radius: 6px;
  flex: none;
  width: 24px;
  height: 24px;
  position: relative;
}
.as-check:after {
  border: solid var(--p-go-ink);
  content: '';
  border-width: 0 3px 3px 0;
  width: 6px;
  height: 12px;
  position: absolute;
  top: 3px;
  left: 8px;
  transform: rotate(45deg);
}
.as-links {
  gap: 8px;
  display: flex;
}
.as-links .puo-link {
  white-space: nowrap;
}
.as-warn {
  background: color-mix(in srgb, var(--p-bad) 16%, transparent);
  color: var(--p-bad);
  border-radius: 14px;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  padding: 8px 16px;
  display: flex;
}
.as-warn .puo-ev__b small {
  color: var(--p-ink);
}
.as-text {
  color: var(--p-ink-2);
  margin: 12px 0 20px;
  font-size: 15px;
  line-height: 22px;
}
</style>
