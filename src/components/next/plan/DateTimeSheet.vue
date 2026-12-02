<script lang="ts">
/** Day of the month that is "today" in the demo calendar. */
const TODAY = 16
</script>

<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import Backdrop from '@/components/next/Backdrop.vue'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import EditWheel from '@/components/ui/EditWheel.vue'

const props = withDefaults(
  defineProps<{
    bg?: string
    mode?: 'date' | 'time'
    time?: string
  }>(),
  {
    time: `9:00 AM`,
  },
)
const weekdayLetters = [`S`, `M`, `T`, `W`, `T`, `F`, `S`]
const monthDays = Array.from(
  {
    length: 30,
  },
  (_, index) => index + 1,
)
const selectedDay = ref(12)
const hourOptions = Array.from(
  {
    length: 12,
  },
  (_, index) => String(index + 1),
)
const minuteOptions = Array.from(
  {
    length: 60,
  },
  (_, index) => String(index).padStart(2, `0`),
)
const periodOptions = [`AM`, `PM`]
const [, initialHour = `9`, initialMinute = `00`, initialPeriod = `AM`] = /(\d+):(\d+) (AM|PM)/.exec(props.time) ?? []
const selectedHour = ref(initialHour)
const selectedMinute = ref(initialMinute)
const selectedPeriod = ref(initialPeriod)
function setToNow() {
  const now = new Date()
  selectedHour.value = String(now.getHours() % 12 || 12)
  selectedMinute.value = String(now.getMinutes()).padStart(2, `0`)
  selectedPeriod.value = now.getHours() >= 12 ? `PM` : `AM`
}
</script>

<template>
  <NextScope>
    <Backdrop :bg="bg" />
    <ModalSheet v-if="mode === `date`" title="Start Date" subtitle="Route 0001 · Thu, Nov 12">
      <template #footer>
        <AppButton variant="secondary" block>Today</AppButton>
        <AppButton block>Set Date</AppButton>
      </template>
      <template #default>
        <div class="cal">
          <div class="cal__head">
            <b>November 2026</b>
            <span class="cal__nav">
              <IconButton icon="chevron-left" label="Previous month" />
              <IconButton icon="chevron-right" label="Next month" />
            </span>
          </div>
          <div class="cal__grid">
            <span v-for="(letter, index) in weekdayLetters" :key="`w${index}`" class="cal__week">{{ letter }}</span>
            <button
              v-for="day in monthDays"
              :key="day"
              class="cal__day"
              :class="{ 'cal__day--on': day === selectedDay, 'cal__day--today': day === TODAY }"
              type="button"
              @click="selectedDay = day"
            >{{ day }}</button>
          </div>
        </div>
      </template>
    </ModalSheet>
    <ModalSheet v-else title="Start Time" subtitle="Route 0001 · Thu, Nov 12">
      <template #footer>
        <AppButton variant="secondary" block @click="setToNow">Now</AppButton>
        <AppButton block>Set Time</AppButton>
      </template>
      <template #default>
        <p class="tm__big">{{ selectedHour }}:{{ selectedMinute }} <span>{{ selectedPeriod }}</span></p>
        <div class="tm__wheels">
          <span class="tm__band"></span>
          <EditWheel v-model="selectedHour" :options="hourOptions" label="Hour" />
          <span class="tm__colon">:</span>
          <EditWheel v-model="selectedMinute" :options="minuteOptions" label="Minute" />
          <EditWheel v-model="selectedPeriod" :options="periodOptions" label="AM or PM" />
        </div>
      </template>
    </ModalSheet>
  </NextScope>
</template>

<style scoped>
.cal__head {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  display: flex;
}
.cal__nav {
  gap: 6px;
  display: flex;
}
.cal__grid {
  grid-template-columns: repeat(7, 1fr);
  row-gap: 4px;
  display: grid;
}
.cal__week {
  height: 28px;
  text-align: center;
  color: var(--c-text-3);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.cal__day {
  width: 44px;
  height: 44px;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 50%;
  justify-self: center;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.cal__day--today {
  color: var(--c-primary);
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.cal__day--on {
  background: var(--c-primary);
  color: #fff;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.tm__big {
  font-variant-numeric: tabular-nums;
  margin: 0 0 14px;
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
.tm__big span {
  color: var(--c-text-2);
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.tm__wheels {
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  display: flex;
  position: relative;
}
.tm__band {
  border-radius: var(--r-control);
  background: var(--c-surface-2);
  height: 44px;
  position: absolute;
  top: 88px;
  left: 0;
  right: 0;
}
.tm__colon {
  flex: none;
  position: relative;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.cal__head > b {
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
</style>
