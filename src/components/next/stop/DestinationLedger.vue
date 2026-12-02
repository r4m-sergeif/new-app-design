<script setup lang="ts">
import { computed, ref } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'
import Toast from '@/components/ui/Toast.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import StatusPill from '@/components/ui/StatusPill.vue'
import LedgerHeader from '@/components/next/stop/LedgerHeader.vue'
import StreetFrame from '@/components/next/stop/StreetFrame.vue'
import CardPager from '@/components/ui/CardPager.vue'

const props = withDefaults(
  defineProps<{
    index?: number
    delay?: number
    current?: number
  }>(),
  {
    index: 3,
    delay: 0,
    current: 3,
  },
)
const emit = defineEmits<{
  back: []
  navigate: []
  arrive: []
  more: []
  info: []
  step: [delta: number]
  current: []
}>()
const isCurrent = computed<boolean>(() => props.index === props.current)
const destination = computed(() => demoDestinations[props.index] ?? demoDestinations[0])
const toMinutes = (time: string): number => {
  const match = /(\d+):(\d+) ?(AM|PM)?/.exec(time)
  return match ? ((Number(match[1]) % 12) + (match[3] === `PM` ? 12 : 0)) * 60 + Number(match[2]) : 0
}
const isLate = computed<boolean>(() => {
  const windowEnd = destination.value.window.split(`–`)[1] ?? ``
  const meridiem = /(AM|PM)$/.exec(windowEnd)?.[1] ?? ``
  return toMinutes(destination.value.eta) > toMinutes(windowEnd.includes(`M`) ? windowEnd : `${windowEnd} ${meridiem}`)
})
const toast = ref<string | null>(null)
function showToast(text: string) {
  toast.value = text
  setTimeout(() => (toast.value = null), 2200)
}
</script>

<template>
  <div class="ds">
    <StatusBar />
    <LedgerHeader
      :eyebrow="isCurrent ? `Current destination · Delivery` : props.index > current ? `Upcoming · Delivery` : `Visited · Delivery`"
      :title="destination.street"
      :subtitle="destination.city"
      @back="emit(`back`)"
    >
      <template #right>
        <button class="ds__icon" type="button" aria-label="Destination actions" @click="emit(`more`)">
          <Icon name="more" :size="22" :stroke="2.4" />
        </button>
      </template>
    </LedgerHeader>
    <div class="ds__scroll">
      <CardPager
        :prev="demoDestinations[index - 1]"
        :next="demoDestinations[index + 1]"
        @prev="emit(`step`, -1)"
        @next="emit(`step`, 1)"
      />
      <p v-if="destination.note" class="note notice">
        <Icon name="note" :size="18" />
        <span>{{ destination.note }}</span>
      </p>
      <StreetFrame :street="destination.street" :hint="destination.city" :compact="designVariants.streetView !== `plate`" />
      <section class="card">
        <div class="eta">
          <span class="eta__value" :class="{ 'eta__value--late': isLate }">{{ destination.eta }}</span>
          <StatusPill v-if="isLate" class="eta__pill" tone="late" icon="clock">Late</StatusPill>
          <AppButton
            v-if="isCurrent"
            class="eta__share"
            size="small"
            variant="secondary"
            icon="share"
            @click="showToast(`ETA ${destination.eta} sent to ${destination.customer}`)"
          >Share ETA</AppButton>
        </div>
        <p class="eta__hint">Window {{ destination.window }} · Service 5 min<template v-if="delay > 0"> · {{ delay }} min behind plan</template></p>
        <div class="who">
          <button class="who__main" type="button" @click="emit(`info`)">
            <span class="who__name">{{ destination.customer }}</span>
            <span class="who__meta">{{ destination.pieces }} {{ destination.pieces === 1 ? `piece` : `pieces` }} · Order {{ destination.orderId }}</span>
            <span class="who__link">Destination Info<Icon name="chevron-right" :size="16" /></span>
          </button>
          <button
            class="who__call"
            type="button"
            aria-label="Call customer"
            @click="showToast(`Calling ${destination.customer}`)"
          >
            <Icon name="phone" :size="22" />
          </button>
        </div>
      </section>
    </div>
    <footer v-if="isCurrent" class="dock">
      <AppButton variant="secondary" icon="flag" block @click="emit(`arrive`)">Arrived</AppButton>
      <AppButton icon="navigate" block @click="emit(`navigate`)">Navigate</AppButton>
    </footer>
    <footer v-else class="dock">
      <AppButton variant="secondary" icon="navigate" block @click="emit(`navigate`)">Navigate</AppButton>
      <AppButton icon="undo" block @click="emit(`current`)">Current Destination</AppButton>
    </footer>
    <div v-if="toast" class="ds__toast">
      <Toast :text="toast" />
    </div>
  </div>
</template>

<style scoped>
.ds {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.ds__icon {
  border-radius: var(--r-control);
  width: 48px;
  height: 48px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  margin-right: -6px;
  padding: 0;
  display: flex;
}
.ds__scroll {
  gap: var(--sp-gap);
  min-height: 0;
  padding: 14px var(--sp-gutter) 20px;
  scrollbar-width: none;
  flex-direction: column;
  flex: 1;
  display: flex;
  overflow-y: auto;
}
.ds__scroll > :deep(*) {
  flex: none;
}
.card {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
}
.eta {
  padding: 14px var(--sp-card) 0;
  align-items: center;
  gap: 12px;
  display: flex;
}
.eta__value {
  letter-spacing: -0.02em;
  font-size: 26px;
  font-weight: 700;
  line-height: 32px;
}
.eta__pill,
.eta__share {
  margin-left: auto;
}
.eta__pill + .eta__share {
  margin-left: 0;
}
.eta__value--late {
  color: var(--c-warning);
}
.eta__hint {
  padding: 0 var(--sp-card) 14px;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 2px 0 0;
}
.who {
  padding: 12px 12px 12px var(--sp-card);
  border-top: 1px solid var(--c-line);
  align-items: center;
  gap: 12px;
  display: flex;
}
.who__main {
  min-width: 0;
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  flex-direction: column;
  flex: 1;
  align-items: flex-start;
  padding: 0;
  display: flex;
}
.who__link {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--c-primary);
  align-items: center;
  gap: 2px;
  margin-top: 4px;
  font-weight: 700;
  display: inline-flex;
}
.who__name {
  font-size: var(--fs-body);
  font-weight: 700;
  line-height: 24px;
}
.who__meta {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
}
.who__call {
  border: 1px solid var(--btn-2-border);
  border-radius: var(--r-control);
  background: var(--c-surface);
  width: 52px;
  height: 52px;
  color: var(--c-primary);
  cursor: pointer;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: flex;
}
.note {
  --tone: var(--c-warning);
  border-radius: var(--r-card);
  background: var(--c-warning-soft);
  font-size: var(--fs-small);
  gap: 10px;
  margin: 0;
  padding: 12px 16px;
  font-weight: 500;
  line-height: 21px;
  display: flex;
}
.note :deep(.icon) {
  color: var(--c-warning);
  margin-top: 1px;
}
.dock {
  padding: 12px var(--sp-gutter) 34px;
  border-top: 1px solid var(--c-line);
  background: var(--c-surface);
  flex: none;
  gap: 10px;
  display: flex;
}
.ds__toast {
  z-index: 70;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  position: absolute;
  bottom: 120px;
}
</style>
