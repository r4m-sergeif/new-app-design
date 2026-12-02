<script setup lang="ts">
import { computed } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'

const props = withDefaults(
  defineProps<{
    index?: number
  }>(),
  {
    index: 3,
  },
)
const destination = computed(() => demoDestinations[props.index])
const statuses = computed(() =>
  demoDestinations.map((_, index) => (index < props.index ? `completed` : `pending`)),
)
const focusPoints = computed(() =>
  [demoDestinations[props.index - 1], destination.value, demoDestinations[props.index + 1]].filter(
    (point) => !!point,
  ),
)
</script>

<template>
  <NextScope>
    <div class="dm">
      <MapView
        :statuses="statuses"
        :current="index"
        started
        :focus="focusPoints"
        :inset-top="120"
        :inset-bottom="300"
        :pad="60"
      />
      <StatusBar />
      <div class="dm__top">
        <IconButton icon="chevron-left" label="Back to destination" float />
        <IconButton icon="image" label="Street View" float />
      </div>
      <div class="dm__bottom">
        <div class="dm__title">
          <span class="dm__cap">Current destination · {{ destination.customer }}</span>
          <b>{{ destination.street }}</b>
          <span class="dm__city">{{ destination.city }}</span>
        </div>
        <section class="dm__panel">
          <button class="dm__go" type="button" aria-label="Navigate">
            <Icon name="navigate" :size="24" />
          </button>
          <div class="dm__facts">
            <span class="dm__fact">
              <small>ETA</small>
              <b>{{ destination.eta }}</b>
              <em>on plan</em>
            </span>
            <span class="dm__fact">
              <small>Service Time</small>
              <b>0h 05m</b>
            </span>
          </div>
          <div class="dm__acts">
            <AppButton variant="secondary" icon="info" block>Destination Info</AppButton>
            <IconButton icon="more" label="Destination actions" />
          </div>
        </section>
      </div>
    </div>
  </NextScope>
</template>

<style scoped>
.dm {
  background: var(--c-map-land);
  position: absolute;
  inset: 0;
}
.dm > :deep(.status) {
  z-index: 2;
  position: relative;
}
.dm__top {
  z-index: 3;
  top: 56px;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  justify-content: space-between;
  display: flex;
  position: absolute;
}
.dm__bottom {
  z-index: 3;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.dm__title {
  padding: 24px var(--sp-gutter) 16px;
  background: linear-gradient(transparent, color-mix(in srgb, var(--c-bg) 88%, transparent) 40%);
  flex-direction: column;
  display: flex;
}
.dm__cap {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.dm__title b {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
}
.dm__city {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
}
.dm__panel {
  padding: 20px var(--sp-gutter) 40px;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  flex-direction: column;
  gap: 16px;
  display: flex;
  position: relative;
}
.dm__go {
  top: -32px;
  right: var(--sp-gutter);
  border: 4px solid var(--c-surface);
  background: var(--c-action);
  width: 64px;
  height: 64px;
  color: var(--c-on-action);
  box-shadow: var(--shadow-action);
  cursor: pointer;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
  position: absolute;
}
.dm__facts {
  gap: 32px;
  display: flex;
}
.dm__fact {
  flex-direction: column;
  display: flex;
}
.dm__fact small {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--c-text-2);
}
.dm__fact b {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  font-weight: var(--fw-strong);
  font-variant-numeric: tabular-nums;
}
.dm__fact em {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-style: normal;
  font-weight: var(--fw-strong);
  color: var(--c-success);
}
.dm__acts {
  gap: 8px;
  display: flex;
}
</style>
