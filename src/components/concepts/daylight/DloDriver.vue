<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { DELIVERY_TASKS, currentDriver, demoDestinations } from '@/modules/data/demo-route'
import { STOP_ASSETS } from '@/modules/stores/driver-session'
import AssetIcon from '@/components/shared/AssetIcon.vue'
import AssetIllustration from '@/components/shared/AssetIllustration.vue'
import Barcode from '@/components/shared/Barcode.vue'
import { createMapProjection } from '@/modules/utils/map-projection-and-time'
import DloBase from '@/components/concepts/daylight/DloBase.vue'
import type { DloScene } from '@/types/daylight'

type DriverScreen = 'pod' | 'signame' | 'alist' | 'adetail'

/** A section of the assets list (to drop off / to pick up / done). */
interface AssetGroup {
  label: string
  a: (typeof STOP_ASSETS)[number]
  sub: string
  done: boolean
}

const props = defineProps<{
  screen?: DriverScreen
}>()
const currentStop = demoDestinations[currentStopIndex]
const [dropAsset, pickupAsset, pickedUpAsset] = STOP_ASSETS
const screenScenes: Record<DriverScreen, DloScene> = {
  pod: {
    time: `9:56`,
    insetBottom: 610,
    wash: `soft`,
  },
  signame: {
    time: `9:58`,
    insetBottom: 520,
    wash: `strong`,
  },
  alist: {
    time: `9:59`,
    insetBottom: 560,
    wash: `soft`,
  },
  adetail: {
    time: `10:01`,
    insetBottom: 600,
    wash: `soft`,
  },
}
const scene = computed<DloScene>(() => ({
  ...screenScenes[props.screen],
  focus: [demoDestinations[2], currentStop, demoDestinations[4]],
  pad: 30,
  insetTop: 100,
}))
const project = computed(() => createMapProjection(scene.value))
const stopPoint = computed(() => project.value(currentStop))
const podTasks = [`scan`, `photo`, `signature`, `note`].map((taskId) =>
  DELIVERY_TASKS.find((task) => task.id === taskId),
)
const assetGroups: AssetGroup[] = [
  {
    label: `To drop off`,
    a: dropAsset,
    sub: `${dropAsset.code} · 53 ft van · Door 12`,
    done: false,
  },
  {
    label: `To pick up`,
    a: pickupAsset,
    sub: `${pickupAsset.code} · 20 ft · Yard C-07`,
    done: false,
  },
  {
    label: `Done`,
    a: pickedUpAsset,
    sub: `Picked up 9:58 AM · Yard C-02`,
    done: true,
  },
]
</script>

<template>
  <DloBase
    :time="scene.time"
    map="started"
    :focus="scene.focus"
    :pad="scene.pad"
    :inset-top="scene.insetTop"
    :inset-bottom="scene.insetBottom"
    :wash="scene.wash"
  >
    <span class="ring" :style="{ left: `${stopPoint.x}px`, top: `${stopPoint.y}px` }"></span>
    <template v-if="screen === `pod`">
      <header class="top">
        <button class="pill gl" type="button">
          <span class="pill__avatar" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
          <span class="pill__text">
            <b>Thu, Nov 12</b>
            <small>Route 0001</small>
          </span>
          <Icon name="chevron-down" :size="16" />
        </button>
        <button class="round gl" type="button" aria-label="Search">
          <Icon name="search" :size="20" />
        </button>
      </header>
      <section class="card gl">
        <div class="head">
          <div>
            <p class="cap cap--ok"><Icon name="check-circle" :size="16" /> Arrived 9:55 · opens 10:00</p>
            <h2 class="h2">{{ currentStop.street }}</h2>
            <p class="sub">{{ currentStop.customer }}</p>
          </div>
          <button class="round round--sm gl" type="button" aria-label="Call">
            <Icon name="phone" :size="18" />
          </button>
          <button class="round round--sm gl" type="button" aria-label="More">
            <Icon name="more" :size="18" />
          </button>
        </div>
        <p class="ids">Order ID <b>{{ currentStop.orderId }}</b> · Receipt ID <b>{{ currentStop.receipt }}</b></p>
        <p class="note"><Icon name="note" :size="16" /> {{ currentStop.note }}</p>
        <div class="rows mt8">
          <div class="srow">
            <Icon name="box" :size="20" />
            <span class="srow__text">
              <b>Unload Items</b>
              <small>{{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece for this destination` : ` pieces for this destination` }}</small>
            </span>
            <button class="unload" type="button">Unload</button>
          </div>
          <button class="srow" type="button">
            <Icon name="trailer" :size="20" />
            <span class="srow__text">
              <b>Assets</b>
              <small>1 drop-off · 1 pickup</small>
            </span>
            <span class="badge badge--muted">1 of 3</span>
            <Icon name="chevron-right" :size="16" class="srow__chev" />
          </button>
        </div>
        <p class="label">Proof of delivery · 0 of 4 required done</p>
        <div class="rows">
          <button
            v-for="(task, index) in podTasks"
            :key="task.id"
            class="srow task"
            :class="{ 'task--part': index === 0 }"
            type="button"
          >
            <span class="task__check"></span>
            <span class="srow__text">
              <b>{{ task.label }}</b>
              <small>{{ index === 0 ? `2 of 3 scanned` : task.required ? `Required` : `Optional` }}</small>
            </span>
          </button>
          <button class="srow task" type="button">
            <span class="task__check"></span>
            <span class="srow__text">
              <b>Delivery Code</b>
              <small>Not set · Optional</small>
            </span>
            <Icon name="chevron-right" :size="16" class="srow__chev" />
          </button>
        </div>
        <div class="row">
          <button class="ghost gl grow" type="button">Can't Complete</button>
          <AppButton class="grow" variant="secondary" disabled>4 required left</AppButton>
        </div>
      </section>
    </template>
    <template v-if="screen === `signame`">
      <header class="top">
        <button class="round gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="title gl">
          <b>{{ currentStop.street }}</b>
          <small>{{ currentStop.customer }} · {{ currentStop.pieces }}{{ currentStop.pieces === 1 ? ` piece` : ` pieces` }}</small>
        </span>
      </header>
      <section class="card gl">
        <p class="cap">Signature · required</p>
        <h2 class="h2">Who signed?</h2>
        <div class="sig">
          <svg viewBox="0 0 300 80" class="sig__ink">
            <path d="M14 56c14-30 24-40 30-30s-4 32 4 30 18-38 26-34 0 32 10 30 20-26 28-22 2 20 12 18 14-14 24-12 8 8 18 8 16-6 28-10"></path>
          </svg>
          <span class="badge badge--ok">Signed 9:58 AM</span>
        </div>
        <div class="field field--focus mt12">
          <span class="field__text">
            <small>Recipient name</small>
            <span>{{ currentStop.customer }}<i class="caret"></i></span>
          </span>
          <Icon name="close" :size="18" />
        </div>
        <div class="chips mt12">
          <button class="chip chip--on" type="button">{{ currentStop.customer }}</button>
          <button class="chip" type="button">Doorman</button>
          <button class="chip" type="button">Front desk</button>
          <button class="chip" type="button">Neighbor</button>
        </div>
        <AppButton class="mt20" block icon="check">Set Name</AppButton>
      </section>
    </template>
    <template v-if="screen === `alist`">
      <div class="tag tag--left tag--far" :style="{ left: `${stopPoint.x}px`, top: `${stopPoint.y}px` }">
        <span class="tag__body gl">
          <small>Arrived 9:55</small>
          <b>3 assets here</b>
        </span>
      </div>
      <header class="top">
        <button class="round gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="title gl">
          <b>Assets · {{ currentStop.street }}</b>
          <small>1 of 3 done</small>
        </span>
      </header>
      <section class="card gl">
        <div class="field">
          <Icon name="search" :size="18" />
          <span class="field__text">
            <span class="ph">Find by name or label code</span>
          </span>
        </div>
        <template v-for="group in assetGroups" :key="group.label">
          <p class="label">{{ group.label }} · 1</p>
          <div class="rows">
            <button class="srow" type="button">
              <AssetIcon :kind="group.a.kind" :done="group.done" size="small" />
              <span class="srow__text">
                <b>{{ group.a.name }}</b>
                <small>{{ group.sub }}</small>
              </span>
              <Icon name="chevron-right" :size="16" class="srow__chev" />
            </button>
          </div>
        </template>
        <AppButton class="mt" block icon="scan">Scan Asset</AppButton>
      </section>
    </template>
    <template v-if="screen === `adetail`">
      <header class="top">
        <button class="round gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="title gl">
          <b>{{ dropAsset.name }}</b>
          <small>{{ currentStop.street }} · drop off</small>
        </span>
      </header>
      <section class="card gl">
        <div class="shot">
          <AssetIllustration kind="trailer" number="426" />
          <span class="shot__tag"><Icon name="camera" :size="14" /> Photo · 7:12 AM</span>
          <button class="round round--sm gl shot__btn" type="button" aria-label="Retake photo">
            <Icon name="camera" :size="18" />
          </button>
        </div>
        <p class="cap cap--route mt12"><Icon name="drop" :size="16" /> Drop off at Door 12 · on board since 7:12 AM</p>
        <h2 class="h2">{{ dropAsset.name }}</h2>
        <p class="sub">{{ dropAsset.type }} · {{ dropAsset.features }}</p>
        <div class="code">
          <span class="srow__text">
            <small>Label code</small>
            <b class="code__val">{{ dropAsset.code }}</b>
          </span>
          <Barcode :code="dropAsset.code" :width="96" :height="36" />
        </div>
        <div class="facts facts--2 facts--sm mt8">
          <span>
            <small>Serial</small>
            <b>{{ dropAsset.serial }}</b>
          </span>
          <span>
            <small>Seal</small>
            <b>{{ dropAsset.seal }}</b>
          </span>
        </div>
        <div class="facts facts--2 facts--sm mt8">
          <span v-for="spec in dropAsset.specs.slice(1)" :key="spec.label">
            <small>{{ spec.label }}</small>
            <b>{{ spec.value }}</b>
          </span>
        </div>
        <AppButton class="mt" block icon="scan">Scan to Drop Off</AppButton>
      </section>
    </template>
  </DloBase>
</template>

<style scoped>
.mt {
  margin-top: 16px;
}
.mt12 {
  margin-top: 12px;
}
.mt8 {
  margin-top: 8px;
}
.mt20 {
  margin-top: 20px;
}
.tag--far {
  margin-top: -34px;
  margin-left: -18px;
}
.unload {
  background: var(--c-primary-soft);
  height: 44px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  cursor: pointer;
  border: none;
  border-radius: 14px;
  flex: none;
  padding: 0 16px;
}
.note {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  align-items: center;
  gap: 8px;
  margin: 10px 0 0;
  display: flex;
}
.ids {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 8px 0 0;
}
.ids b {
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
}
.task {
  min-height: 56px;
}
.task__check {
  border: 2px solid #14213d40;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 22px;
  height: 22px;
  display: inline-flex;
}
.task--done .task__check {
  border-color: var(--c-success);
  background: var(--c-success);
  color: #fff;
}
.task--done small {
  font-weight: var(--fw-strong);
  color: var(--c-success);
}
.task--part .task__check {
  border-color: var(--c-route);
  border-right-color: #14213d40;
}
.task--part small {
  font-weight: var(--fw-strong);
  color: var(--c-route);
}
.sig {
  background: #ffffffd9;
  border-radius: 18px;
  justify-content: flex-end;
  align-items: flex-end;
  height: 96px;
  margin-top: 12px;
  padding: 8px;
  display: flex;
  position: relative;
  box-shadow: inset 0 0 0 1px #14213d1a;
}
.dlo--night .sig {
  background: #ffffff0f;
}
.sig__ink {
  width: calc(100% - 32px);
  height: calc(100% - 28px);
  position: absolute;
  inset: 8px 16px 20px;
}
.sig__ink path {
  fill: none;
  stroke: var(--c-text-1);
  stroke-width: 3px;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.shot {
  background: linear-gradient(#dfe6f1, #f4f6fa);
  border-radius: 20px;
  height: 132px;
  margin: -6px -6px 0;
  padding: 12px 8px 8px;
  position: relative;
}
.shot__tag {
  height: 26px;
  font-size: 12px;
  font-weight: var(--fw-strong);
  color: #fff;
  background: #0f172999;
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  display: inline-flex;
  position: absolute;
  top: 10px;
  left: 10px;
}
.shot__btn {
  position: absolute;
  top: 8px;
  right: 8px;
}
.code {
  border-top: 1px solid #14213d14;
  border-bottom: 1px solid #14213d14;
  align-items: center;
  gap: 12px;
  margin-top: 12px;
  padding: 10px 0;
  display: flex;
}
.code .code__val {
  font-size: var(--fs-title);
  letter-spacing: 0.02em;
}
</style>
