<script setup lang="ts">
import { computed } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import MetricRow from '@/components/ui/MetricRow.vue'
import { addMinutesToClockTime } from '@/modules/stores/driver-session'
import NumberBadge from '@/components/ui/NumberBadge.vue'
import { protoSettings } from '@/modules/proto/board-screens'
import type { Destination } from '@/modules/data/demo-route'

const props = withDefaults(
  defineProps<{
    destination?: Destination
    late?: number
  }>(),
  {
    late: 0,
  },
)
defineEmits<{
  navigate: []
  arrive: []
  share: []
  call: []
}>()
const eta = computed(() => (props.late ? addMinutesToClockTime(props.destination.eta, props.late) : props.destination.eta))
</script>

<template>
  <article v-if="protoSettings.design === `next`" class="calm">
    <div class="calm__top">
      <div class="calm__titles">
        <span class="calm__over">Next destination</span>
        <h2 class="calm__street">{{ destination.street }}</h2>
      </div>
      <div class="calm__icons">
        <IconButton icon="phone" label="Call" @click="$emit(`call`)" />
        <IconButton icon="share" label="Share ETA" @click="$emit(`share`)" />
      </div>
    </div>
    <div class="calm__info">
      <p class="calm__meta calm__meta--eta">ETA <b :class="{ calm__late: late }">{{ eta }}</b><span v-if="late" class="calm__pill">+{{ late }} min</span></p>
      <p class="calm__meta">{{ destination.customer }} · {{ destination.pieces }}{{ destination.pieces === 1 ? ` piece · ` : ` pieces · ` }}{{ destination.window }}</p>
    </div>
    <p v-if="destination.note" class="calm__note">
      <Icon name="note" :size="16" />
      <span>{{ destination.note }}</span>
    </p>
    <div class="calm__actions">
      <AppButton icon="navigate" block @click="$emit(`navigate`)">Navigate</AppButton>
      <AppButton variant="secondary" icon="flag" block @click="$emit(`arrive`)">Arrived</AppButton>
    </div>
  </article>
  <article v-else class="next" :class="{ 'next--circuit': designVariants.nextCard === `chips` }">
    <template v-if="designVariants.nextCard === `chips`">
      <h2 class="next__street">{{ destination.street }}</h2>
      <p class="next__city">{{ destination.city }}</p>
      <div class="next__chips">
        <span class="next__chip" :class="{ 'next__chip--late': late }"><span class="next__dot"></span>ETA {{ eta }}<template v-if="late"> · +{{ late }} min</template></span>
        <span class="next__chip"><Icon name="clock" :size="16" />{{ destination.window }}</span>
        <span class="next__chip"><Icon name="box" :size="16" />{{ destination.pieces }}</span>
      </div>
    </template>
    <template v-else>
      <div class="next__head">
        <NumberBadge value="" large />
        <div class="next__titles">
          <span class="next__caption">Next Destination<template v-if="late"> · <b class="next__late">+{{ late }} min</b></template></span>
          <h2 class="next__street">{{ destination.street }}</h2>
          <p class="next__city">{{ destination.city }}</p>
        </div>
      </div>
      <MetricRow
        class="next__metrics"
        :items="[{ label: `ETA`, value: eta, tone: late ? `danger` : undefined }, { label: `Time Window`, value: destination.window.replace(` AM`, ``).replace(` PM`, ``) }, { label: `Pieces`, value: String(destination.pieces) }]"
      />
    </template>
    <p class="next__customer">
      <Icon name="users" :size="16" />
      <span>{{ destination.customer }}</span>
    </p>
    <p v-if="destination.note" class="next__note">
      <Icon name="note" :size="16" />
      <span>{{ destination.note }}</span>
    </p>
    <div class="next__actions">
      <AppButton icon="navigate" block @click="$emit(`navigate`)">Navigate</AppButton>
      <AppButton variant="secondary" icon="flag" block @click="$emit(`arrive`)">Arrived</AppButton>
      <AppButton variant="secondary" icon="share" block @click="$emit(`share`)">Share ETA</AppButton>
      <AppButton variant="secondary" icon="phone" block @click="$emit(`call`)">Call</AppButton>
    </div>
  </article>
</template>

<style scoped>
.calm {
  flex-direction: column;
  gap: 14px;
  padding: 4px 16px 16px;
  display: flex;
}
.calm__top {
  align-items: flex-start;
  gap: 12px;
  display: flex;
}
.calm__titles {
  flex: 1;
  min-width: 0;
}
.calm__over {
  color: var(--c-text-2);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.calm__meta b {
  color: var(--c-text-1);
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.calm__meta b.calm__late {
  color: var(--c-danger);
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.calm__pill {
  background: var(--c-danger-soft);
  color: var(--c-danger);
  border-radius: 999px;
  margin-left: 8px;
  padding: 0 8px;
  display: inline-block;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.calm__street {
  margin: 2px 0 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.calm__meta {
  color: var(--c-text-2);
  margin: 2px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.calm__info {
  margin-top: -6px;
}
.calm__icons {
  flex: none;
  gap: 8px;
  display: flex;
}
.calm__note {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-1);
  gap: 8px;
  margin: 0;
  display: flex;
}
.calm__note :deep(.icon) {
  color: var(--c-warning);
  flex: none;
  margin-top: 2px;
}
.calm__actions {
  gap: 10px;
  display: flex;
}
.calm__actions > :deep(*) {
  flex: 1 1 0;
  min-width: 0;
}
.next {
  flex-direction: column;
  gap: 12px;
  padding: 4px 16px 16px;
  display: flex;
}
.next__head {
  gap: 12px;
  display: flex;
}
.next__titles {
  min-width: 0;
}
.next__caption {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-3);
}
.next__street {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 0;
}
.next__city {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 0;
}
.next__metrics {
  border-top: 1px solid var(--c-line);
  border-bottom: 1px solid var(--c-line);
  padding: 12px 0;
}
.next__customer,
.next__note {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  align-items: flex-start;
  gap: 8px;
  margin: 0;
  display: flex;
}
.next__customer :deep(.icon),
.next__note :deep(.icon) {
  color: var(--c-text-3);
  margin-top: 1px;
}
.next__note {
  border-radius: var(--r-control);
  background: var(--c-warning-soft);
  color: var(--c-text-1);
  padding: 10px 12px;
}
.next__note :deep(.icon) {
  color: var(--c-warning);
}
.next__actions {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
  display: grid;
}
.next--circuit {
  padding: 6px var(--sp-gutter) 24px;
  gap: 16px;
}
.next--circuit .next__street {
  font-size: var(--fs-display);
  line-height: var(--lh-display);
}
.next--circuit .next__city {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  margin-top: -14px;
}
.next__chips {
  flex-wrap: wrap;
  gap: 8px;
  display: flex;
}
.next__chip {
  background: var(--c-surface-2);
  height: 34px;
  font-size: var(--fs-small);
  font-weight: var(--fw-medium);
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
  border-radius: 17px;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  display: inline-flex;
}
.next__chip :deep(.icon) {
  color: var(--c-text-2);
}
.next__chip:first-child {
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.next__dot {
  background: var(--c-pin);
  width: 8px;
  height: 8px;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--c-pin) 22%, transparent);
  border-radius: 50%;
}
.next--circuit .next__customer {
  font-weight: var(--fw-medium);
  color: var(--c-text-1);
  align-items: center;
}
.next--circuit .next__note {
  border-radius: var(--r-control);
  padding: 12px 16px;
}
.next--circuit .next__actions {
  margin-top: 2px;
}
.next--circuit .next__actions > :deep(:nth-child(-n + 2)) {
  order: 1;
}
.next__chip--late,
.next__late {
  color: var(--c-danger);
}
.calm__note > span {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
</style>
