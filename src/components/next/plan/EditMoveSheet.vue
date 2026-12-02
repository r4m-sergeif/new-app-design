<script setup lang="ts">
import { computed, ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import PlanDestinationsList from '@/components/next/plan/PlanDestinationsList.vue'
import ModalSheet from '@/components/ui/ModalSheet.vue'

interface MoveOption {
  key: number
  after: string
  before: string
  arrive: string
  here: boolean
}

const props = withDefaults(
  defineProps<{
    stop?: number
    from?: number
  }>(),
  {
    stop: 5,
    from: 3,
  },
)
function addMinutes(time: string, minutes: number) {
  const match = /(\d+):(\d+) (AM|PM)/.exec(time)
  if (!match) return time
  const total = ((Number(match[1]) % 12) + (match[3] === `PM` ? 12 : 0)) * 60 + Number(match[2]) + minutes
  const hour = Math.floor(total / 60) % 24
  return `${hour % 12 || 12}:${String(total % 60).padStart(2, `0`)} ${hour >= 12 ? `PM` : `AM`}`
}
const movingStop = computed(() => demoDestinations[props.stop])
const options = computed<MoveOption[]>(() => {
  const candidates = demoDestinations.filter((_, index) => index >= props.from && index !== props.stop)
  return candidates.map((destination, index) => {
    const next = candidates[index + 1]
    const isCurrentSpot = demoDestinations.indexOf(destination) === props.stop - 1
    return {
      key: destination.id,
      after: destination.street,
      before: next ? next.street : `End of route`,
      arrive: addMinutes(destination.eta, 12),
      here: isCurrentSpot,
    }
  })
})
const selectedIndex = ref(options.value.findIndex((option) => option.after === demoDestinations[props.stop + 2]?.street))
</script>

<template>
  <NextScope>
    <PlanDestinationsList mode="edit" />
    <ModalSheet title="Move After" :subtitle="`${movingStop.street} · ${movingStop.customer}`" tall>
      <template #footer>
        <AppButton block :disabled="options[selectedIndex]?.here">Move Here</AppButton>
      </template>
      <template #default>
        <div class="mv">
          <button
            v-for="(option, index) in options"
            :key="option.key"
            class="mv__row"
            :class="{ 'mv__row--on': index === selectedIndex }"
            type="button"
            role="radio"
            :aria-checked="index === selectedIndex"
            @click="selectedIndex = index"
          >
            <span class="mv__radio">
              <i></i>
            </span>
            <span class="mv__text">
              <span class="mv__title">After {{ option.after }}</span>
              <span v-if="option.here" class="mv__sub mv__here">Current spot</span>
              <span v-else class="mv__sub">Before {{ option.before }}</span>
            </span>
            <span class="mv__side">
              <span class="mv__time"><Icon name="clock" :size="12" :stroke="2.4" />{{ option.arrive }}</span>
            </span>
          </button>
        </div>
      </template>
    </ModalSheet>
  </NextScope>
</template>

<style scoped>
.mv {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  overflow: hidden;
}
.mv__row {
  width: 100%;
  min-height: 60px;
  font-family: var(--font);
  text-align: left;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  display: flex;
  position: relative;
}
.mv__row + .mv__row:before {
  content: '';
  background: var(--c-line);
  height: 1px;
  position: absolute;
  top: 0;
  left: 48px;
  right: 0;
}
.mv__row--on {
  background: var(--c-primary-soft);
}
.mv__radio {
  border: 2px solid var(--c-line-strong);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 20px;
  height: 20px;
  display: inline-flex;
}
.mv__row--on .mv__radio {
  border-color: var(--c-primary);
}
.mv__row--on .mv__radio i {
  background: var(--c-primary);
  border-radius: 50%;
  width: 10px;
  height: 10px;
}
.mv__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.mv__title {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.mv__sub {
  color: var(--c-text-2);
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.mv__side {
  flex-direction: column;
  flex: none;
  align-items: flex-end;
  gap: 4px;
  display: flex;
}
.mv__time {
  font-variant-numeric: tabular-nums;
  color: var(--c-text-2);
  align-items: center;
  gap: 4px;
  display: inline-flex;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.mv__here {
  color: var(--c-primary);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
</style>
