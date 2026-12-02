<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import StreetView from '@/components/shared/StreetView.vue'

interface StreetParts {
  no: string
  rest: string
}

withDefaults(
  defineProps<{
    street?: string
    hint?: string
    compact?: boolean
  }>(),
  {
    compact: false,
  },
)
const splitStreet = (street: string): StreetParts => {
  const match = /^(\d+)\s+(.*)$/.exec(street)
  return match
    ? {
        no: match[1],
        rest: match[2],
      }
    : {
        no: ``,
        rest: street,
      }
}
</script>

<template>
  <figure class="frame" :class="{ 'frame--compact': compact }">
    <div class="frame__view">
      <StreetView />
      <button class="frame__expand" type="button" aria-label="Open Street View">
        <Icon name="export" :size="18" :stroke="2.2" />
      </button>
      <span class="frame__marker">
        <span class="frame__flag">Entrance</span>
      </span>
    </div>
    <figcaption v-if="!compact" class="frame__cap">
      <span class="frame__no">{{ splitStreet(street).no }}</span>
      <span class="frame__text">
        <span class="frame__street">{{ splitStreet(street).rest }}</span>
        <span v-if="hint" class="frame__hint">{{ hint }}</span>
      </span>
    </figcaption>
  </figure>
</template>

<style scoped>
.frame {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  margin: 0;
  overflow: hidden;
}
.frame__view {
  aspect-ratio: 328/200;
  position: relative;
}
.frame--compact .frame__view {
  aspect-ratio: 328/150;
}
.frame--compact .frame__marker {
  top: 47%;
}
.frame__expand {
  width: 40px;
  height: 40px;
  color: var(--c-text-1);
  cursor: pointer;
  background: #fffffff0;
  border: none;
  border-radius: 8px;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: flex;
  position: absolute;
  top: 8px;
  right: 8px;
}
.frame__marker {
  width: 0;
  height: 0;
  position: absolute;
  top: 47%;
  left: 48%;
}
.frame__flag {
  background: var(--c-primary);
  color: #fff;
  white-space: nowrap;
  border-radius: 6px;
  padding: 5px 9px;
  font-size: 12px;
  font-weight: 700;
  line-height: 14px;
  position: absolute;
  bottom: 8px;
  left: 0;
  transform: translate(-50%);
  box-shadow: 0 0 0 2px #fff;
}
.frame__flag:after {
  content: '';
  background: var(--c-primary);
  z-index: -1;
  width: 10px;
  height: 10px;
  margin-left: -5px;
  position: absolute;
  bottom: -6px;
  left: 50%;
  transform: rotate(45deg);
}
.frame__cap {
  border-top: 1px solid var(--c-line);
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  display: flex;
}
.frame__no {
  background: var(--c-text-1);
  color: #fff;
  text-align: center;
  border-radius: 6px;
  flex: none;
  min-width: 52px;
  padding: 4px 8px;
  font-size: 22px;
  font-weight: 700;
  line-height: 28px;
}
.frame__text {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.frame__street {
  font-size: var(--fs-body);
  font-weight: 600;
  line-height: 22px;
}
.frame__hint {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
}
</style>
