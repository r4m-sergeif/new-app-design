<script setup lang="ts">
import { computed, ref } from 'vue'
import { designClassList, designCssVars } from '@/modules/theme/design-systems'
import Toast from '@/components/ui/Toast.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormGroup from '@/components/ui/FormGroup.vue'
import FormRow from '@/components/ui/FormRow.vue'
import IconButton from '@/components/ui/IconButton.vue'
import Segmented from '@/components/ui/Segmented.vue'
import { DELIVERY_TASKS, demoDestinations } from '@/modules/data/demo-route'
import StatusPill from '@/components/ui/StatusPill.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import Switch from '@/components/ui/Switch.vue'
import TextField from '@/components/ui/TextField.vue'
import Banner from '@/components/ui/Banner.vue'
import ActionRow from '@/components/ui/ActionRow.vue'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import TaskRow from '@/components/next/stop/TaskRow.vue'
import Radio from '@/components/ui/Radio.vue'
import Chip from '@/components/ui/Chip.vue'
import Checkbox from '@/components/ui/Checkbox.vue'
import SearchField from '@/components/ui/SearchField.vue'
import GoButton from '@/components/ui/GoButton.vue'
import DestinationRow from '@/components/next/route/DestinationRow.vue'
import KpiStrip from '@/components/ui/KpiStrip.vue'
import { isKitDesign, protoSettings } from '@/modules/proto/board-screens'

const isKit = computed(() => isKitDesign(protoSettings.design))
const cssVars = computed(() => designCssVars.value as Record<string, string>)
const cssVarEntries = computed(() => Object.entries(cssVars.value))
const colorVars = computed(() => cssVarEntries.value.filter(([name, value]) => name.startsWith(`--c-`) && /^#|rgb/.test(value)))
const typeScale = computed(() =>
  cssVarEntries.value
    .filter(([name]) => /^--fs-/.test(name))
    .map(([name, value]) => ({
      k: name,
      v: value,
      lh: cssVars.value[name.replace(`--fs-`, `--lh-`)],
    })),
)
const metricVars = computed(() => cssVarEntries.value.filter(([name]) => /^--(h|r|sp)-/.test(name)))
const fontName = computed(() => (cssVars.value[`--font`] ?? ``).split(`,`)[0].replace(/['"]/g, ``))
const brandSwatches = [
  [`Navy`, `#333E94`],
  [`Deep navy`, `#1E2B48`],
  [`Lime`, `#80BF00`],
  [`Pin orange`, `#FF6400`],
  [`Route blue`, `#3F7FE8`],
  [`White on green`, `#FFFFFF`],
]
const segment = ref(`all`)
const switchOn = ref(true)
const switchOff = ref(false)
</script>

<template>
  <div class="kit">
    <section class="kit__col">
      <h3 class="kit__h">Colour</h3>
      <div class="sw">
        <div v-for="[name, value] in isKit ? brandSwatches.map(([name, value]) => [name, value]) : colorVars" :key="name" class="sw__item">
          <span class="sw__chip" :style="{ background: value }"></span>
          <span class="sw__name">{{ name.replace(`--`, ``) }}</span>
          <span class="sw__val">{{ value }}</span>
        </div>
      </div>
    </section>
    <section class="kit__col">
      <h3 class="kit__h">Type</h3>
      <p class="kit__font">{{ isKit ? `Open Sans` : fontName }}</p>
      <div v-if="!isKit" class="ts r4m-next" :class="designClassList" :style="designCssVars">
        <div v-for="row in typeScale" :key="row.k" class="ts__row">
          <span class="ts__name">{{ row.k.replace(`--`, ``) }} · {{ row.v }}/{{ row.lh }}</span>
          <span class="ts__sample" :style="{ fontSize: row.v, lineHeight: row.lh }">Deliver to 200 E 61st St</span>
        </div>
      </div>
      <h3 v-if="!isKit" class="kit__h kit__h--gap">Size and radius</h3>
      <div v-if="!isKit" class="mt">
        <div v-for="[name, value] in metricVars" :key="name" class="mt__row">
          <span class="mt__name">{{ name.replace(`--`, ``) }}</span>
          <span class="mt__val">{{ value }}</span>
        </div>
      </div>
    </section>
    <template v-if="!isKit">
      <section class="kit__col">
        <h3 class="kit__h">Buttons</h3>
        <div class="surface r4m-next" :class="designClassList" :style="designCssVars">
          <div class="stack">
            <AppButton icon="navigate" block>Navigate</AppButton>
            <AppButton variant="secondary" icon="flag" block>Arrived</AppButton>
            <AppButton variant="success" icon="check" block>Done</AppButton>
            <AppButton variant="danger" icon="flag" block>End Route</AppButton>
            <AppButton variant="quiet" block>Not now</AppButton>
            <div class="pair">
              <AppButton size="small" block>Save</AppButton>
              <AppButton size="small" variant="secondary" block>Cancel</AppButton>
            </div>
            <div class="row">
              <IconButton icon="search" label="Search" />
              <IconButton icon="more" label="More" />
              <IconButton icon="layers" label="Layers" float />
              <IconButton icon="locate" label="Locate" float />
              <GoButton label="Navigate" />
            </div>
          </div>
        </div>
        <h3 class="kit__h kit__h--gap">Controls</h3>
        <div class="surface r4m-next" :class="designClassList" :style="designCssVars">
          <div class="stack">
            <Segmented
              v-model="segment"
              :options="[{ value: `up`, label: `Upcoming`, count: 12 }, { value: `done`, label: `Visited`, count: 3 }, { value: `all`, label: `All`, count: 15 }]"
            />
            <SearchField placeholder="Search address or customer" />
            <TextField label="Recipient Name" placeholder="Sam Okafor" icon="user" />
            <div class="row">
              <Chip selected>Front Door</Chip>
              <Chip>Back Door</Chip>
              <Chip>Lockbox</Chip>
            </div>
            <div class="row">
              <StatusPill tone="live">Live</StatusPill>
              <StatusPill tone="done">Done</StatusPill>
              <StatusPill tone="late">+12 min</StatusPill>
              <StatusPill tone="failed">Failed</StatusPill>
            </div>
            <div class="row">
              <Switch v-model="switchOn" />
              <Switch v-model="switchOff" />
              <Checkbox :checked="true" />
              <Checkbox :checked="false" />
              <Radio :checked="true" />
              <Radio :checked="false" />
            </div>
            <ProgressBar :completed="3" :total="15" />
          </div>
        </div>
      </section>
      <section class="kit__col">
        <h3 class="kit__h">Lists</h3>
        <div class="surface surface--flush r4m-next" :class="designClassList" :style="designCssVars">
          <DestinationRow :destination="demoDestinations[0]" status="completed" />
          <DestinationRow :destination="demoDestinations[3]" />
          <DestinationRow
            :destination="demoDestinations[4]"
            status="failed"
            reason="Recipient not home"
            last
          />
        </div>
        <div class="surface r4m-next" :class="designClassList" :style="designCssVars">
          <SectionHeader title="Required Tasks" :count="4" />
          <TaskRow :task="DELIVERY_TASKS[0]" :done="true" />
          <TaskRow :task="DELIVERY_TASKS[1]" :done="false" />
        </div>
        <div class="surface r4m-next" :class="designClassList" :style="designCssVars">
          <FormGroup title="Route">
            <FormRow label="Route End" value="End Anywhere" icon="flag" chevron />
            <FormRow label="Service Time" value="5 min" icon="clock" chevron />
          </FormGroup>
          <div class="actions">
            <ActionRow icon="share" label="Share ETA" hint="Text the arrival time" tone="primary" />
            <ActionRow icon="close" label="Delete Route" tone="danger" />
          </div>
        </div>
      </section>
      <section class="kit__col">
        <h3 class="kit__h">Feedback</h3>
        <div class="surface r4m-next" :class="designClassList" :style="designCssVars">
          <div class="stack">
            <Banner
              icon="info"
              title="Order is not optimized yet"
              text="Hold the button below to find the fastest order"
            />
            <Banner icon="check" tone="success" title="Route saved" text="Finish about 12:40 PM" />
            <Banner icon="alert" tone="danger" title="Running late" text="+12 min · finish 12:52 PM" />
            <Toast text="ETA sent to Sam Okafor" action="Undo" />
            <KpiStrip :items="[{ label: `Completed`, value: `3`, tone: `success` }, { label: `Pending`, value: `12` }, { label: `Failed`, value: `0`, tone: `danger` }]" />
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.kit {
  color: #e7e9ee;
  align-items: flex-start;
  gap: 72px;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  display: flex;
}
.kit__col {
  flex-direction: column;
  gap: 24px;
  width: 430px;
  display: flex;
}
.kit__h {
  letter-spacing: -0.01em;
  margin: 0;
  font-size: 30px;
  font-weight: 700;
  line-height: 36px;
}
.kit__h--gap {
  margin-top: 40px;
}
.kit__font {
  color: #9aa3b2;
  margin: -8px 0 0;
  font-size: 18px;
}
.sw {
  grid-template-columns: 1fr 1fr;
  gap: 14px 16px;
  display: grid;
}
.sw__item {
  grid-template-rows: auto auto;
  grid-template-columns: 44px 1fr;
  align-items: center;
  column-gap: 12px;
  display: grid;
}
.sw__chip {
  border-radius: 12px;
  grid-row: span 2;
  width: 44px;
  height: 44px;
  box-shadow: inset 0 0 0 1px #ffffff24;
}
.sw__name {
  color: #e7e9ee;
  font-size: 15px;
  font-weight: 600;
}
.sw__val {
  color: #8b93a1;
  font-family:
    ui-monospace,
    SF Mono,
    Menlo,
    monospace;
  font-size: 13px;
}
.ts,
.surface {
  background: var(--c-bg);
  font-family: var(--font);
  color: var(--c-text-1);
}
.ts {
  border-radius: 24px;
  flex-direction: column;
  gap: 14px;
  padding: 24px;
  display: flex;
  position: relative;
}
.ts__row {
  flex-direction: column;
  gap: 4px;
  display: flex;
}
.ts__name {
  color: var(--c-text-3);
  font-family:
    ui-monospace,
    SF Mono,
    Menlo,
    monospace;
  font-size: 12px;
}
.ts__sample {
  color: var(--c-text-1);
  font-weight: 700;
}
.mt {
  border-top: 1px solid #33363c;
  flex-direction: column;
  display: flex;
}
.mt__row {
  border-bottom: 1px solid #33363c;
  justify-content: space-between;
  padding: 10px 0;
  font-size: 16px;
  display: flex;
}
.mt__name {
  color: #cdd2da;
}
.mt__val {
  color: #8b93a1;
  font-family:
    ui-monospace,
    SF Mono,
    Menlo,
    monospace;
}
.surface {
  border-radius: 28px;
  padding: 20px 16px;
  position: relative;
  overflow: hidden;
}
.surface--flush {
  padding: 8px 0;
}
.stack {
  flex-direction: column;
  gap: 14px;
  display: flex;
}
.pair {
  gap: 10px;
  display: flex;
}
.row {
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  display: flex;
}
.actions {
  border-radius: var(--r-card);
  background: var(--c-surface);
  margin-top: 16px;
  overflow: hidden;
}
</style>
