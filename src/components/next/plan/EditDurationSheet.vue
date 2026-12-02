<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import AppButton from '@/components/ui/AppButton.vue'
import Backdrop from '@/components/next/Backdrop.vue'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import EditWheel from '@/components/ui/EditWheel.vue'

const props = withDefaults(
  defineProps<{
    bg?: string
    title?: string
    subtitle?: string
    hours?: number
    minutes?: number
    seconds?: number
  }>(),
  {
    hours: 0,
    minutes: 5,
    seconds: 0,
  },
)
const pad2 = (value: number) => String(value).padStart(2, `0`)
const hourOptions = Array.from(
  {
    length: 24,
  },
  (_, hour) => String(hour),
)
const sixtyOptions = Array.from(
  {
    length: 60,
  },
  (_, value) => pad2(value),
)
const selectedHours = ref(String(props.hours))
const selectedMinutes = ref(pad2(props.minutes))
const selectedSeconds = ref(pad2(props.seconds))
</script>

<template>
  <NextScope>
    <Backdrop :bg="bg" />
    <ModalSheet :title="title" :subtitle="subtitle">
      <template #footer>
        <AppButton block>Confirm</AppButton>
      </template>
      <template #default>
        <p class="du__big">{{ selectedHours }}<span>h</span> {{ selectedMinutes }}<span>m</span> {{ selectedSeconds }}<span>s</span></p>
        <div class="du__wheels">
          <span class="du__band"></span>
          <EditWheel v-model="selectedHours" :options="hourOptions" label="Hours" unit="h" />
          <EditWheel v-model="selectedMinutes" :options="sixtyOptions" label="Minutes" unit="m" />
          <EditWheel v-model="selectedSeconds" :options="sixtyOptions" label="Seconds" unit="s" />
        </div>
      </template>
    </ModalSheet>
  </NextScope>
</template>

<style scoped>
.du__big {
  font-variant-numeric: tabular-nums;
  margin: 0 0 12px;
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
.du__big span {
  color: var(--c-text-2);
  margin-left: 2px;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.du__wheels {
  gap: 8px;
  margin-bottom: 8px;
  display: flex;
  position: relative;
}
.du__band {
  border-radius: var(--r-control);
  background: var(--c-surface-2);
  height: 44px;
  position: absolute;
  top: 88px;
  left: 0;
  right: 0;
}
</style>
