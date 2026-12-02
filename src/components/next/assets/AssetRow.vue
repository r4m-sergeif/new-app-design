<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { ASSET_INTENT_COPY, type STOP_ASSETS } from '@/modules/stores/driver-session'
import AssetIcon from '@/components/shared/AssetIcon.vue'
import IntentBadge from '@/components/next/assets/IntentBadge.vue'

type Asset = (typeof STOP_ASSETS)[number]

const props = withDefaults(
  defineProps<{
    asset?: Asset
    doneAt?: string
    badge?: boolean
    compact?: boolean
  }>(),
  {
    badge: false,
    compact: false,
  },
)
defineEmits<{
  click: []
}>()
const meta = computed(() => [props.asset.type, props.asset.place].join(` · `))
</script>

<template>
  <button
    class="asset-row"
    :class="{ 'asset-row--compact': compact, 'asset-row--done': doneAt }"
    type="button"
    @click="$emit(`click`)"
  >
    <AssetIcon :kind="asset.kind" :done="!!doneAt" :size="compact ? `small` : `regular`" />
    <span class="asset-row__text">
      <span class="asset-row__name">{{ asset.name }}</span>
      <span v-if="!compact" class="asset-row__code">{{ asset.code }}</span>
      <span v-if="doneAt" class="asset-row__done"><Icon name="check" :size="13" :stroke="3" /> {{ ASSET_INTENT_COPY[asset.intent].verb }} {{ doneAt }}</span>
      <template v-else-if="compact"></template>
      <span v-else class="asset-row__meta">{{ meta }}</span>
    </span>
    <IntentBadge v-if="badge" :intent="asset.intent" />
    <Icon v-else name="chevron-right" :size="18" class="asset-row__chevron" />
  </button>
</template>

<style scoped>
.asset-row {
  border: var(--card-border);
  width: 100%;
  box-shadow: var(--shadow-card);
  border-radius: var(--r-card);
  background: var(--c-surface);
  text-align: left;
  cursor: pointer;
  align-items: center;
  gap: 14px;
  padding: 16px;
  transition:
    transform 0.12s,
    box-shadow 0.16s;
  display: flex;
}
.asset-row:active {
  transform: scale(0.985);
}
.asset-row--compact {
  box-shadow: none;
  background: 0 0;
  border: none;
  border-radius: 0;
  gap: 12px;
  padding: 10px 0;
}
.asset-row__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.asset-row__name {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.asset-row--done .asset-row__name {
  color: var(--c-text-2);
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.asset-row__code {
  color: var(--c-text-1);
  margin-top: 1px;
  font-family: var(--ts-mono-family);
  font-size: var(--ts-mono-size);
  font-weight: var(--ts-mono-weight);
  line-height: var(--ts-mono-lh);
  letter-spacing: var(--ts-mono-ls);
  text-transform: var(--ts-mono-tt);
}
.asset-row--done .asset-row__code {
  color: var(--c-text-3);
  font-family: var(--ts-mono-family);
  font-size: var(--ts-mono-size);
  font-weight: var(--ts-mono-weight);
  line-height: var(--ts-mono-lh);
  letter-spacing: var(--ts-mono-ls);
  text-transform: var(--ts-mono-tt);
}
.asset-row__meta,
.asset-row__done {
  color: var(--c-text-2);
  margin-top: 2px;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.asset-row__done {
  color: color-mix(in srgb, var(--c-success) 72%, #000);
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
.asset-row__chevron {
  color: var(--c-text-3);
}
</style>
