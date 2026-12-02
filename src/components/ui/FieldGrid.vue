<script setup lang="ts">
import type { FieldItem } from '@/types/ui'

withDefaults(
  defineProps<{
    items?: FieldItem[]
    columns?: number
  }>(),
  {
    columns: 2,
  },
)
</script>

<template>
  <dl class="fields" :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }">
    <div v-for="item in items" :key="item.label" class="fields__item" :class="{ 'fields__item--wide': item.wide }">
      <dt class="fields__label">{{ item.label }}</dt>
      <dd
        class="fields__value"
        :class="{ 'fields__value--mono': item.mono, 'fields__value--hero': item.wide && item.mono }"
      >{{ item.value }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.fields {
  gap: 14px 12px;
  margin: 0;
  display: grid;
}
.fields__item {
  min-width: 0;
}
.fields__item--wide {
  grid-column: 1/-1;
}
.fields__label {
  color: var(--c-text-2);
  font-family: var(--ts-overline-family);
  font-size: var(--ts-overline-size);
  font-weight: var(--ts-overline-weight);
  line-height: var(--ts-overline-lh);
  letter-spacing: var(--ts-overline-ls);
  text-transform: var(--ts-overline-tt);
}
.fields__value {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  text-overflow: ellipsis;
  margin: 2px 0 0;
  overflow: hidden;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.fields__value--mono {
  font-family: var(--ts-mono-l-family);
  font-size: var(--ts-mono-l-size);
  font-weight: var(--ts-mono-l-weight);
  line-height: var(--ts-mono-l-lh);
  letter-spacing: var(--ts-mono-l-ls);
  text-transform: var(--ts-mono-l-tt);
}
.fields__value--hero {
  font-size: var(--fs-headline);
  letter-spacing: 0.04em;
  font-weight: 600;
  line-height: 30px;
}
</style>
