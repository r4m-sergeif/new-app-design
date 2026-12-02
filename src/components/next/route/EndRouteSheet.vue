<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { demoDestinations, demoRoute } from '@/modules/data/demo-route'
import MetricRow from '@/components/ui/MetricRow.vue'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import { addMinutesToClockTime, estimateRouteFinish } from '@/modules/stores/driver-session'

const props = withDefaults(
  defineProps<{
    visited?: number
    failed?: number
    delay?: number
  }>(),
  {
    visited: 3,
    failed: 0,
    delay: 0,
  },
)
defineEmits<{
  end: []
  keep: []
}>()
const finish = computed(() => estimateRouteFinish(props.delay))
const remaining = computed(() => demoDestinations.slice(props.visited))
const shownRemaining = computed(() => remaining.value.slice(0, 3))
const hiddenCount = computed(() => remaining.value.length - shownRemaining.value.length)
</script>

<template>
  <ModalSheet title="End Route Now?" :subtitle="demoRoute.name" @close="$emit(`keep`)">
    <template #footer>
      <AppButton variant="secondary" block @click="$emit(`keep`)">Keep Driving</AppButton>
      <AppButton variant="danger" icon="flag" block @click="$emit(`end`)">End Route</AppButton>
    </template>
    <template #default>
      <MetricRow
        class="stats"
        :items="[{ label: `Completed`, value: String(visited - failed), tone: `success` }, { label: `Failed`, value: String(failed) }, { label: `Pending`, value: String(remaining.length), tone: `warning` }]"
      />
      <div class="warn notice">
        <Icon name="info" :size="18" />
        <p><b>{{ remaining.length }} destinations stay Pending.</b> You can reopen the route later. </p>
      </div>
      <p class="finish">
        <span>Predicted finish</span>
        <b :class="{ 'finish--late': finish.late }">{{ finish.late ? `${finish.delta} · ${finish.time}` : finish.time }}</b>
      </p>
      <p class="label">Still on Your Route</p>
      <ul class="left">
        <li v-for="destination in shownRemaining" :key="destination.id" class="left__row">
          <span class="left__eta">{{ delay ? addMinutesToClockTime(destination.eta, delay) : destination.eta }}</span>
          <span class="left__text">
            <span class="left__street">{{ destination.street }}</span>
            <span class="left__meta">{{ destination.customer }} · {{ String(destination.window).replace(/:00/g, ``) }}</span>
          </span>
        </li>
        <li v-if="hiddenCount > 0" class="left__more">and {{ hiddenCount }} more destinations</li>
      </ul>
    </template>
  </ModalSheet>
</template>

<style scoped>
.stats {
  padding: 16px var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
}
.warn {
  --tone: var(--c-warning);
  margin-top: var(--sp-gap);
  border-radius: var(--r-card);
  background: var(--c-warning-soft);
  color: var(--c-text-1);
  align-items: flex-start;
  gap: 10px;
  padding: 16px;
  display: flex;
}
.warn :deep(.icon) {
  color: color-mix(in srgb, var(--c-warning) 72%, #000);
  flex: none;
  margin-top: 2px;
}
.warn p {
  color: var(--c-text-2);
  margin: 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.warn b {
  color: var(--c-text-1);
  margin-bottom: 2px;
  display: block;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.finish {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  margin: 16px 0 0;
  display: flex;
}
.finish b {
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.finish b.finish--late {
  color: var(--c-danger);
}
.label {
  color: var(--c-text-3);
  margin: 20px 0 8px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.left {
  margin: 0;
  padding: 0;
  list-style: none;
}
.left__row {
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  display: flex;
}
.left__row + .left__row {
  border-top: 1px solid var(--c-line);
}
.left__eta {
  white-space: nowrap;
  width: 72px;
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  flex: none;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.left__text {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.left__street {
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.left__meta {
  color: var(--c-text-3);
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.left__more {
  color: var(--c-text-2);
  padding: 8px 0 0 84px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.finish > span {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
</style>
