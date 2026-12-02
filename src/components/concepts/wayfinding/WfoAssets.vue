<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import { STOP_ASSETS, UNLISTED_ASSET } from '@/modules/stores/driver-session'
import AssetIcon from '@/components/shared/AssetIcon.vue'
import AssetIllustration from '@/components/shared/AssetIllustration.vue'
import Barcode from '@/components/shared/Barcode.vue'
import CameraView from '@/components/shared/CameraView.vue'
import WfoShell from '@/components/concepts/wayfinding/WfoShell.vue'
import type { WfoCellState } from '@/types/wayfinding'

defineProps<{
  screen?: string
}>()
const [dropOffAsset, pickUpAsset, pickedUpAsset] = STOP_ASSETS
const assetCells: WfoCellState[] = [0, 0, 1]
</script>

<template>
  <WfoShell v-if="screen === `list`" time="12:50" crumb="Depot yard" :cells="assetCells">
    <section class="wfo-body">
      <p class="wfo-kicker">Building B · after the route · 1 of 3 done</p>
      <h1 class="wfo-verb wfo-verb--mid">Two assets<br />to handle.</h1>
      <div class="wfo-field wa-gap">
        <Icon name="search" :size="20" />
        <span class="wfo-field__t wfo-field__t--ph">Find by name or label code</span>
      </div>
      <p class="wfo-label">To drop off</p>
      <div class="wfo-rows">
        <button class="wfo-row" type="button">
          <AssetIcon :kind="dropOffAsset.kind" />
          <span class="wfo-row__t">{{ dropOffAsset.name }}<small>{{ dropOffAsset.type }} · leave at {{ dropOffAsset.place }}</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
      </div>
      <p class="wfo-label">To pick up</p>
      <div class="wfo-rows">
        <button class="wfo-row" type="button">
          <AssetIcon :kind="pickUpAsset.kind" />
          <span class="wfo-row__t">{{ pickUpAsset.name }}<small>{{ pickUpAsset.type }} · from {{ pickUpAsset.place }}</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row wa-done" type="button">
          <AssetIcon :kind="pickedUpAsset.kind" done />
          <span class="wfo-row__t">{{ pickedUpAsset.name }}<small>Picked up 12:48 PM from {{ pickedUpAsset.place }}</small></span>
        </button>
      </div>
    </section>
    <footer class="wfo-foot wfo-foot--stack">
      <button class="wfo-link wa-center" type="button"><Icon name="chevron-left" :size="20" /> Back to the route</button>
      <button class="wfo-go wfo-go--wide" type="button"><Icon name="scan" :size="20" /> Scan an asset</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `detail`" time="12:51" :crumb="dropOffAsset.name" :cells="assetCells">
    <section class="wfo-body">
      <p class="wfo-kicker">Drop off · leave at {{ dropOffAsset.place }}</p>
      <h1 class="wfo-verb wfo-verb--mid">Drop off<br />{{ dropOffAsset.name }}.</h1>
      <p class="wfo-sub">{{ dropOffAsset.type }} · {{ dropOffAsset.features }}</p>
      <figure class="wa-fig">
        <AssetIllustration :kind="dropOffAsset.kind" :number="dropOffAsset.code.split(`-`).pop()" />
        <figcaption><Icon name="camera" :size="14" :stroke="2.2" /> Photo · {{ dropOffAsset.since }}</figcaption>
        <button class="wfo-round wfo-round--float wa-fig__cam" type="button" aria-label="Take photo">
          <Icon name="camera" :size="20" />
        </button>
      </figure>
      <div class="wa-code">
        <span class="wfo-field__t"><small>Label code</small>{{ dropOffAsset.code }}</span>
        <Barcode :code="dropOffAsset.code" :width="96" :height="36" color="#1e2b48" />
      </div>
      <dl class="wa-grid">
        <div>
          <dt>Serial</dt>
          <dd>{{ dropOffAsset.serial }}</dd>
        </div>
        <div>
          <dt>Seal</dt>
          <dd>{{ dropOffAsset.seal }}</dd>
        </div>
        <div v-for="spec in dropOffAsset.specs" :key="spec.label">
          <dt>{{ spec.label }}</dt>
          <dd>{{ spec.value }}</dd>
        </div>
      </dl>
      <button class="wfo-link wfo-link--danger wa-report" type="button"><Icon name="alert-circle" :size="20" /> Report damage or a problem</button>
    </section>
    <footer class="wfo-foot">
      <button class="wfo-go wfo-go--wide" type="button"><Icon name="scan" :size="20" /> Scan to drop off</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `scan`" time="12:52" bare dark>
    <template #under>
      <CameraView class="wa-camera" :code="dropOffAsset.code" />
    </template>
    <template #over>
      <section class="wfo-sheet">
        <span class="wfo-sheet__grab"></span>
        <p class="wfo-kicker">2 left in this yard</p>
        <h2 class="wfo-verb wfo-verb--mid wa-sheet-verb">Scan an asset.</h2>
        <div class="wfo-rows">
          <button class="wfo-row" type="button">
            <AssetIcon :kind="dropOffAsset.kind" size="small" />
            <span class="wfo-row__t">{{ dropOffAsset.name }}<small>Drop off · {{ dropOffAsset.place }}</small></span>
            <span class="wfo-chip">{{ dropOffAsset.code }}</span>
          </button>
          <button class="wfo-row" type="button">
            <AssetIcon :kind="pickUpAsset.kind" size="small" />
            <span class="wfo-row__t">{{ pickUpAsset.name }}<small>Pick up · {{ pickUpAsset.place }}</small></span>
            <span class="wfo-chip">{{ pickUpAsset.code }}</span>
          </button>
        </div>
        <button class="wfo-ghost wfo-go--wide wa-gap" type="button"><Icon name="keyboard" :size="20" /> Enter code instead</button>
      </section>
    </template>
    <template #default>
      <header class="wa-camtop">
        <button class="wfo-round wfo-round--glass" type="button" aria-label="Close scanner">
          <Icon name="close" :size="22" />
        </button>
        <span class="wa-camtop__t"><small>Depot yard</small>Building B</span>
        <button class="wa-light" type="button"><Icon name="flash-off" :size="18" /> Light off</button>
      </header>
      <p class="wa-hint">Fit the barcode inside the frame</p>
    </template>
  </WfoShell>
  <WfoShell v-else-if="screen === `code`" time="12:52" crumb="Scan an asset" :cells="assetCells">
    <section class="wfo-body">
      <p class="wfo-kicker">Type the code printed under the barcode</p>
      <h1 class="wfo-verb wfo-verb--mid">Enter the<br />label code.</h1>
      <div class="wfo-field wfo-field--focus wa-gap wa-bad">
        <Icon name="scan" :size="20" />
        <span class="wfo-field__t">
          <span>R4M-TRL-462<i class="wfo-caret"></i></span>
        </span>
        <button class="wfo-field__btn" type="button" aria-label="Clear">
          <Icon name="close" :size="18" />
        </button>
      </div>
      <p class="wa-err"><Icon name="alert-circle" :size="16" /> We couldn't find this code. Check it and try again.</p>
      <p class="wfo-label">Expected here</p>
      <div class="wfo-rows">
        <button class="wfo-row" type="button">
          <AssetIcon :kind="dropOffAsset.kind" size="small" />
          <span class="wfo-row__t">{{ dropOffAsset.name }}<small>{{ dropOffAsset.code }}</small></span>
        </button>
        <button class="wfo-row" type="button">
          <AssetIcon :kind="pickUpAsset.kind" size="small" />
          <span class="wfo-row__t">{{ pickUpAsset.name }}<small>{{ pickUpAsset.code }}</small></span>
        </button>
      </div>
    </section>
    <footer class="wfo-foot wfo-foot--stack">
      <button class="wfo-link wa-center" type="button"><Icon name="camera" :size="20" /> Back to camera</button>
      <button class="wfo-go wfo-go--wide" type="button">Find asset</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `match`" time="12:53" :crumb="dropOffAsset.name" :cells="assetCells">
    <div class="wa-strip">
      <span class="wa-label">
        <Barcode :code="dropOffAsset.code" :width="150" :height="44" />
        <small>{{ dropOffAsset.code }}</small>
      </span>
      <span class="wa-frame wa-frame--ok"></span>
      <span class="wa-strip__tag wa-strip__tag--ok"><Icon name="check" :size="14" :stroke="3" /> Scanned {{ dropOffAsset.code }}</span>
    </div>
    <section class="wfo-body">
      <p class="wfo-kicker">Drop off · {{ dropOffAsset.type }}</p>
      <h1 class="wfo-verb wfo-verb--mid">Leave it at<br />{{ dropOffAsset.place }}.</h1>
      <p class="wfo-label">Check before you confirm</p>
      <div class="wfo-rows">
        <button class="wfo-row" type="button">
          <span class="wa-check on">
            <Icon name="check" :size="16" :stroke="3" />
          </span>
          <span class="wfo-row__t">Seal intact<small>Seal {{ dropOffAsset.seal }}</small></span>
        </button>
        <button class="wfo-row" type="button">
          <span class="wa-check on">
            <Icon name="check" :size="16" :stroke="3" />
          </span>
          <span class="wfo-row__t">No new damage</span>
        </button>
      </div>
      <div class="wfo-links">
        <button class="wfo-link wfo-link--danger" type="button"><Icon name="alert-circle" :size="20" /> Report damage</button>
        <button class="wfo-link wfo-link--end" type="button"><Icon name="scan" :size="20" /> Wrong asset?</button>
      </div>
    </section>
    <footer class="wfo-foot">
      <div class="wfo-slide">
        <span class="wfo-slide__knob">
          <Icon name="drop" :size="24" :stroke="2.2" />
        </span>
        <span class="wfo-slide__label">Slide to drop off</span>
        <button class="wfo-slide__tap" type="button">Tap</button>
      </div>
    </footer>
  </WfoShell>
  <WfoShell v-else time="12:53" :crumb="UNLISTED_ASSET.name" :cells="assetCells">
    <div class="wa-strip">
      <span class="wa-label">
        <Barcode :code="UNLISTED_ASSET.code" :width="150" :height="44" />
        <small>{{ UNLISTED_ASSET.code }}</small>
      </span>
      <span class="wa-frame wa-frame--bad"></span>
      <span class="wa-strip__tag wa-strip__tag--bad"><Icon name="alert-circle" :size="14" :stroke="2.4" /> Scanned {{ UNLISTED_ASSET.code }}</span>
    </div>
    <section class="wfo-body">
      <p class="wfo-kicker">Not for this yard · expected at {{ UNLISTED_ASSET.place }}</p>
      <h1 class="wfo-verb wfo-verb--mid">Leave it<br />where it is.</h1>
      <div class="wa-asset">
        <AssetIcon :kind="UNLISTED_ASSET.kind" />
        <span class="wfo-row__t">{{ UNLISTED_ASSET.name }}<small>{{ UNLISTED_ASSET.type }}</small></span>
      </div>
      <p class="wfo-note wfo-note--bad"><Icon name="alert-circle" :size="18" /> This trailer isn't on today's list for Building B.</p>
    </section>
    <footer class="wfo-foot wfo-foot--stack">
      <button class="wfo-ghost wfo-go--wide" type="button"><Icon name="alert-circle" :size="20" /> Report a problem</button>
      <button class="wfo-go wfo-go--wide" type="button"><Icon name="scan" :size="20" /> Scan again</button>
    </footer>
  </WfoShell>
</template>

<style scoped>
.wa-gap {
  margin-top: 16px;
}
.wa-center {
  align-self: center;
  margin: 0;
}
.wa-done .wfo-row__t {
  color: var(--w-ink-2);
}
.wa-fig {
  background: linear-gradient(#eef2f9, #dfe5ef);
  border-radius: 20px;
  height: 132px;
  margin: 16px 0 0;
  padding: 8px 8px 0;
  position: relative;
  overflow: hidden;
}
.wa-fig :deep(.illustration) {
  width: 100%;
  height: 116px;
}
.wa-fig figcaption {
  background: var(--w-paper);
  color: var(--w-ink-2);
  border-radius: 999px;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  position: absolute;
  top: 12px;
  left: 12px;
}
.wa-fig__cam {
  position: absolute;
  top: 8px;
  right: 8px;
}
.wa-code {
  background: var(--w-paper-2);
  border-radius: 16px;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  padding: 8px 16px;
  display: flex;
}
.wa-code .wfo-field__t {
  font-size: 15px;
}
.wa-grid {
  border-top: 2px solid var(--w-ink);
  grid-template-columns: repeat(3, 1fr);
  gap: 12px 16px;
  margin: 16px 0 0;
  padding-top: 12px;
  display: grid;
}
.wa-grid dt {
  color: var(--w-ink-2);
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
}
.wa-grid dd {
  white-space: nowrap;
  margin: 2px 0 0;
  font-size: 15px;
  font-weight: 800;
  line-height: 20px;
}
.wa-report {
  margin-top: 8px;
}
.wa-camera {
  position: absolute;
  inset: 0;
}
.wa-camtop {
  z-index: 2;
  margin: 54px var(--w-g) 0;
  align-items: center;
  gap: 12px;
  display: flex;
  position: relative;
}
.wa-camtop__t {
  color: #fff;
  flex-direction: column;
  flex: 1;
  font-size: 15px;
  font-weight: 700;
  display: flex;
}
.wa-camtop__t small {
  color: #ffffffb3;
  font-size: 12px;
  font-weight: 600;
}
.wa-light {
  color: #fff;
  cursor: pointer;
  background: #ffffff24;
  border: none;
  border-radius: 22px;
  align-items: center;
  gap: 6px;
  height: 44px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
}
.wa-hint {
  z-index: 2;
  color: #fff;
  background: #1e2b48b3;
  border-radius: 999px;
  align-self: center;
  margin: 16px 0 0;
  padding: 6px 14px;
  font-size: 13px;
  font-weight: 600;
  position: relative;
}
.wa-sheet-verb {
  margin-bottom: 8px;
}
.wa-bad {
  box-shadow: inset 0 0 0 2px var(--w-red);
}
.wa-err {
  color: var(--w-red);
  align-items: center;
  gap: 6px;
  margin: 8px 0 0;
  font-size: 13px;
  font-weight: 600;
  display: flex;
}
.wa-strip {
  height: 168px;
  margin: 16px var(--w-g) 0;
  background: radial-gradient(90% 80% at 50% 40%, #4b4f58 0%, #1c1f26 85%);
  border-radius: 16px;
  position: relative;
  overflow: hidden;
}
.wa-label {
  background: #f3efe7;
  border-radius: 6px;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 180px;
  padding: 10px 0 8px;
  display: flex;
  position: absolute;
  top: 28px;
  left: calc(50% - 90px);
  transform: rotate(-3deg);
}
.wa-label small {
  color: #141414;
  font-size: 12px;
  font-weight: 700;
}
.wa-frame {
  border: 3px solid var(--w-go);
  border-radius: 16px;
  width: 220px;
  height: 104px;
  position: absolute;
  top: 16px;
  left: calc(50% - 110px);
}
.wa-frame--bad {
  border-color: #e5484d;
}
.wa-strip__tag {
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  position: absolute;
  bottom: 8px;
  left: 8px;
}
.wa-strip__tag--ok {
  background: var(--w-go);
  color: var(--w-go-ink);
}
.wa-strip__tag--bad {
  color: #fff;
  background: #e5484d;
}
.wa-check {
  border: 2px solid var(--w-line);
  width: 28px;
  height: 28px;
  color: var(--w-go-ink);
  border-radius: 8px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wa-check.on {
  border-color: var(--w-go);
  background: var(--w-go);
}
.wa-asset {
  background: var(--w-paper-2);
  border-radius: 16px;
  align-items: center;
  gap: 12px;
  margin-top: 24px;
  padding: 12px 16px;
  display: flex;
}
</style>
