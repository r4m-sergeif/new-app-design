<script setup lang="ts">
import { computed } from 'vue'
import StreetView from '@/components/shared/StreetView.vue'

const props = defineProps<{
  tag?: string
  street?: string
  city?: string
}>()
const houseNumber = computed<string>(() => props.street.match(/^\d+/)?.[0] ?? ``)
const streetName = computed<string>(() => props.street.replace(/^\d+\s*/, ``))
</script>

<template>
  <div class="plate" aria-label="Street view">
    <div class="plate__photo">
      <StreetView />
      <header class="plate__bar">
        <slot name="left" />
        <slot name="right" />
      </header>
      <div class="plate__sign">
        <span class="plate__num">{{ houseNumber }}</span>
        <span class="plate__name">{{ streetName }}</span>
      </div>
      <span class="plate__stop">{{ tag }}</span>
    </div>
    <div class="plate__strip">
      <span class="plate__city">{{ city }}</span>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.plate {
  background: var(--c-nav-bg);
  color: var(--c-nav-ink);
  flex: none;
}
.plate__photo {
  height: 268px;
  position: relative;
  overflow: hidden;
}
.plate__photo > :deep(:first-child) {
  position: absolute;
  inset: 0;
}
.plate__bar {
  top: 54px;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  justify-content: space-between;
  display: flex;
  position: absolute;
}
.plate__bar :deep(.icon-btn) {
  border: 2px solid var(--c-text-1);
  background: var(--c-surface);
  width: 48px;
  height: 48px;
  color: var(--c-text-1);
}
.plate__sign {
  left: var(--sp-gutter);
  border: 3px solid var(--c-text-1);
  background: var(--c-surface);
  max-width: 230px;
  box-shadow: 0 0 0 3px var(--c-surface);
  color: var(--c-text-1);
  border-radius: 6px;
  flex-direction: column;
  padding: 8px 14px 10px;
  display: flex;
  position: absolute;
  bottom: 16px;
}
.plate__num {
  letter-spacing: -0.01em;
  font-size: 64px;
  font-weight: 800;
  font-stretch: 70%;
  line-height: 58px;
}
.plate__name {
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
  font-size: 20px;
  font-weight: 800;
  line-height: 24px;
  overflow: hidden;
}
.plate__stop {
  right: var(--sp-gutter);
  border-radius: var(--r-control);
  background: var(--c-action);
  color: var(--c-on-action);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  flex-direction: column;
  align-items: flex-end;
  padding: 8px 12px;
  font-size: 20px;
  font-weight: 800;
  font-stretch: 70%;
  line-height: 24px;
  display: flex;
  position: absolute;
  bottom: 16px;
}
.plate__stop small {
  letter-spacing: 0.1em;
  text-transform: uppercase;
  font-size: 12px;
  line-height: 14px;
}
.plate__stop i {
  font-size: 18px;
  font-style: normal;
}
.plate__strip {
  min-height: 52px;
  padding: 8px var(--sp-gutter);
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  display: flex;
}
.plate__city {
  font-size: var(--fs-small);
  color: var(--c-nav-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 600;
  overflow: hidden;
}
</style>
