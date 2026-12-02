<script setup lang="ts">
import { computed } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'

type CellState = 'completed' | 'failed' | 'pending'

const props = withDefaults(
  defineProps<{
    completed?: number
    total?: number
    failed?: number
  }>(),
  {
    failed: 0,
  },
)
const cells = computed<CellState[]>(() =>
  Array.from(
    {
      length: props.total,
    },
    (_, index) => (index < props.completed ? `completed` : index < props.completed + props.failed ? `failed` : `pending`),
  ),
)
</script>

<template>
  <div
    v-if="designVariants.progress === `bar`"
    class="bar"
    role="progressbar"
    :aria-valuenow="completed + failed"
    :aria-valuemax="total"
  >
    <span class="bar__fill" :style="{ width: `${completed / total * 100}%` }"></span>
    <span class="bar__fail" :style="{ width: `${failed / total * 100}%` }"></span>
  </div>
  <div v-else class="cells" role="progressbar" :aria-valuenow="completed + failed" :aria-valuemax="total">
    <span v-for="(cell, index) in cells" :key="index" class="cells__cell" :class="`cells__cell--${cell}`"></span>
  </div>
</template>

<style scoped>
.bar {
  background: var(--c-surface-2);
  border-radius: 4px;
  gap: 2px;
  height: 8px;
  display: flex;
  overflow: hidden;
}
.bar__fill {
  background: var(--c-success);
  border-radius: 4px;
  transition: width 0.3s;
}
.bar__fail {
  background: var(--c-danger);
  border-radius: 4px;
  transition: width 0.3s;
}
.cells {
  gap: 2px;
  height: 6px;
  display: flex;
}
.cells__cell {
  background: var(--c-line);
  border-radius: 1px;
  flex: 1;
  transition: background-color 0.3s;
}
.cells__cell--completed {
  background: var(--c-success);
}
.cells__cell--failed {
  background: var(--c-danger);
}
</style>
