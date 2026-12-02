<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import FormGroup from '@/components/ui/FormGroup.vue'
import FormRow from '@/components/ui/FormRow.vue'
import Segmented from '@/components/ui/Segmented.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import StatusPill from '@/components/ui/StatusPill.vue'
import ScreenHeader from '@/components/ui/ScreenHeader.vue'
import MetricRow from '@/components/ui/MetricRow.vue'

interface TabOption {
  value: string
  label: string
}

interface LoadMetric {
  name: string
  planned: string
  /** Delivered share in percent. */
  done: number
  delivered: string
  left: string
}

const props = withDefaults(
  defineProps<{
    tab?: string
    state?: string
  }>(),
  {
    tab: `overview`,
    state: `ended`,
  },
)
defineEmits<{
  back: []
}>()
const activeTab = ref(props.tab)
const tabOptions: TabOption[] = [
  {
    value: `overview`,
    label: `Overview`,
  },
  {
    value: `distance`,
    label: `Distance`,
  },
  {
    value: `load`,
    label: `Load`,
  },
  {
    value: `money`,
    label: `Money`,
  },
]
const loadMetrics: LoadMetric[] = [
  {
    name: `Pieces`,
    planned: `38`,
    done: 18,
    delivered: `7`,
    left: `82%`,
  },
  {
    name: `Weight`,
    planned: `412 lb`,
    done: 21,
    delivered: `86 lb`,
    left: `79%`,
  },
  {
    name: `Cube`,
    planned: `96 ft³`,
    done: 19,
    delivered: `18 ft³`,
    left: `81%`,
  },
]
</script>

<template>
  <NextScope>
    <div class="rr">
      <StatusBar />
      <ScreenHeader
        back="Route"
        title="Route 0001"
        subtitle="Thursday, Nov 12 · New York time"
        @back="$emit(`back`)"
      >
        <StatusPill v-if="state === `ended`" class="rr__pill" tone="late">Ended early</StatusPill>
        <StatusPill v-else-if="state === `started`" class="rr__pill" tone="live">In progress · on plan</StatusPill>
        <StatusPill v-else class="rr__pill">Planned</StatusPill>
      </ScreenHeader>
      <div class="rr__tabs">
        <Segmented v-model="activeTab" :options="tabOptions" />
      </div>
      <div class="rr__body">
        <template v-if="activeTab === `overview`">
          <MetricRow :items="[{ label: `Destinations`, value: `15` }, { label: `Completed`, value: state === `planned` ? `0` : `3`, tone: `success` }, { label: `Pending`, value: state === `planned` ? `15` : `12` }]" />
          <FormGroup title="Timeline">
            <FormRow label="Created" value="Nov 12, 8:12 AM" />
            <FormRow label="Start Timezone" value="America/New_York" />
            <FormRow label="Scheduled Start" value="9:00 AM" />
            <FormRow v-if="!(state === `planned`)" label="Started" value="9:00 AM" hint="On time" />
            <FormRow label="Planned End" value="12:40 PM" />
            <FormRow v-if="state === `ended`" label="Ended" value="9:52 AM" hint="Ended early with 3 completed" />
            <FormRow v-else-if="state === `started`" label="Projected End" value="12:40 PM" hint="On plan" />
          </FormGroup>
          <FormGroup title="Destinations">
            <FormRow label="Pending" :value="state === `planned` ? `15` : `12`" />
            <FormRow label="Completed" :value="state === `planned` ? `0` : `3`" />
            <FormRow label="Failed" value="0" />
            <FormRow label="Skipped" value="0" />
          </FormGroup>
        </template>
        <template v-else-if="activeTab === `distance`">
          <MetricRow :items="[{ label: `Planned`, value: `17 mi` }, { label: `Driven`, value: `4.1 mi` }, { label: `On Route`, value: `54m` }]" />
          <FormGroup
            title="Distance"
            footer="Driven distance merges the phone's GPS with vehicle telematics when both are available."
          >
            <FormRow label="Planned" value="17 mi" />
            <FormRow label="Driven" value="4.1 mi" />
            <FormRow label="From Mobile App" value="4.1 mi" />
            <FormRow label="From Telematics" value="—" />
            <FormRow label="Merged" value="4.1 mi" />
          </FormGroup>
          <FormGroup title="Time · Planned vs Actual">
            <div class="cmp cmp--head"><span></span> <span>Planned</span><span>Actual</span></div>
            <div class="cmp">
              <span>Travel</span>
              <b>2h 50m</b>
              <b>39m</b>
            </div>
            <div class="cmp">
              <span>Service</span>
              <b>50m</b>
              <b>15m</b>
            </div>
            <div class="cmp">
              <span>Wait</span>
              <b>0m</b>
              <b>0m</b>
            </div>
            <div class="cmp">
              <span>Breaks</span>
              <b>0m</b>
              <b>0m</b>
            </div>
            <div class="cmp cmp--total">
              <span>Total</span>
              <b>3h 40m</b>
              <b>54m</b>
            </div>
          </FormGroup>
          <FormGroup title="Actual Duration">
            <FormRow label="User Actioned" hint="Start Route to End Route" value="54m" />
            <FormRow label="Total" hint="Including time before the first tap" value="58m" />
          </FormGroup>
        </template>
        <template v-else-if="activeTab === `load`">
          <section v-for="metric in loadMetrics" :key="metric.name" class="ld">
            <div class="ld__top">
              <b>{{ metric.name }}</b>
              <span>{{ metric.done }}% delivered</span>
            </div>
            <div class="ld__bar">
              <i :style="{ width: `${metric.done}%` }"></i>
            </div>
            <div class="ld__facts">
              <span>Planned <b>{{ metric.planned }}</b></span>
              <span>Delivered <b>{{ metric.delivered }}</b></span>
              <span>Left at end <b>{{ metric.left }}</b></span>
            </div>
          </section>
        </template>
        <template v-else>
          <MetricRow :items="[{ label: `Cost`, value: `$0` }, { label: `Revenue`, value: `$0` }, { label: `Collected`, value: `0%` }]" />
          <FormGroup title="Revenue" footer="Add prices to orders in the web app to track revenue per route.">
            <FormRow label="Planned" value="$0.00" />
            <FormRow label="Completed" value="$0.00" />
            <FormRow label="Left at End" value="0%" />
          </FormGroup>
        </template>
      </div>
    </div>
  </NextScope>
</template>

<style scoped>
.rr {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.rr__pill {
  margin-top: 10px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.rr__tabs {
  padding: 16px var(--sp-gutter) 0;
}
.rr__body {
  gap: var(--sp-section);
  min-height: 0;
  padding: 18px var(--sp-gutter) 40px;
  scrollbar-width: none;
  flex-direction: column;
  flex: 1;
  display: flex;
  overflow-y: auto;
}
.cmp {
  min-height: 46px;
  font-size: var(--fs-body);
  font-variant-numeric: tabular-nums;
  grid-template-columns: 1fr 80px 80px;
  align-items: center;
  padding: 0 16px;
  display: grid;
  position: relative;
}
.cmp + .cmp:before {
  content: '';
  background: var(--c-line);
  height: 1px;
  position: absolute;
  top: 0;
  left: 16px;
  right: 0;
}
.cmp b {
  text-align: right;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.cmp--head {
  min-height: 34px;
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-3);
}
.cmp--head span {
  text-align: right;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.cmp--head span:first-child {
  text-align: left;
}
.cmp--total b {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.cmp--total b:last-child {
  color: var(--c-danger);
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.ld {
  padding: var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
}
.ld__top {
  font-size: var(--fs-body);
  justify-content: space-between;
  align-items: baseline;
  display: flex;
}
.ld__top span {
  color: var(--c-text-2);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.ld__bar {
  background: var(--c-surface-2);
  border-radius: 4px;
  height: 8px;
  margin: 10px 0 12px;
}
.ld__bar i {
  background: var(--c-success);
  border-radius: 4px;
  height: 100%;
  display: block;
}
.ld__facts {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--c-text-2);
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  display: grid;
}
.ld__facts b {
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
  display: block;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.rr__body > :deep(*) {
  flex-shrink: 0;
}
.ld__facts > span {
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.cmp > span {
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.cmp--head > span {
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.ld__top > b {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
</style>
