<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { DELIVERY_CODE_OPTIONS } from '@/modules/data/demo-route'
import { useOptionalDriverSession } from '@/modules/stores/driver-session'
import type { DeliveryTask, DeliveryTaskKind } from '@/modules/data/demo-route'

const props = defineProps<{
  task?: DeliveryTask
  done?: boolean
}>()
defineEmits<{
  open: []
}>()
const session = useOptionalDriverSession()
const taskIcons: Record<DeliveryTaskKind, string> = {
  photo: `camera`,
  scan: `scan`,
  signature: `signature`,
  note: `note`,
  code: `door`,
}
const doneLabels: Partial<Record<DeliveryTaskKind, string>> = {
  photo: `1 photo attached`,
  signature: `Signed`,
  note: `Note added`,
}
const icon = computed<string>(() => taskIcons[props.task.kind])
const metaText = computed<string>(() => {
  const kind = props.task.kind
  if (kind === `scan`) {
    const pieces: number = session?.currentDestination.value.pieces ?? 3
    const scanned: number = session ? session.flow.scanned : props.done ? pieces : 0
    return props.done
      ? scanned >= pieces
        ? `${pieces} of ${pieces} scanned`
        : `${scanned} of ${pieces} scanned · reason given`
      : scanned > 0
        ? `${scanned} of ${pieces} scanned`
        : `Required`
  }
  if (kind === `code`) {
    const codeOption = DELIVERY_CODE_OPTIONS.find((option) => option.code === session?.flow.code)
    return props.done && codeOption ? `${codeOption.code} · ${codeOption.label}` : `Not set · Optional`
  }
  return props.done ? doneLabels[kind] : props.task.required ? `Required` : `Optional`
})
</script>

<template>
  <button
    class="task"
    :class="{ 'task--done': done, 'task--required': task.required }"
    type="button"
    @click="$emit(`open`)"
  >
    <span class="task__icon">
      <Icon :name="icon" :size="20" />
    </span>
    <span class="task__text">
      <span class="task__label">{{ task.label }}</span>
      <span
        class="task__meta"
        :class="{ 'task__meta--progress': !done && task.kind === `scan` && metaText !== `Required`, 'task__meta--keep': task.kind === `scan` && metaText !== `Required` || task.kind === `code` }"
      >{{ metaText }}</span>
    </span>
    <span class="task__state">
      <Icon v-if="done" name="check" :size="16" :stroke="3" />
      <Icon v-else name="chevron-right" :size="18" />
    </span>
  </button>
</template>

<style scoped>
.task {
  border: var(--card-border);
  width: 100%;
  min-height: 72px;
  box-shadow: var(--shadow-card);
  border-radius: var(--r-card);
  background: var(--c-surface);
  text-align: left;
  cursor: pointer;
  align-items: center;
  gap: 14px;
  padding: 14px 16px 14px 14px;
  display: flex;
}
.task__icon {
  border-radius: calc(var(--r-control) - 2px);
  background: var(--c-primary-soft);
  width: 46px;
  height: 46px;
  color: var(--c-primary);
  flex: none;
  justify-content: center;
  align-items: center;
  display: flex;
}
.task__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.task__label {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.task__meta {
  color: var(--c-text-3);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.task__state {
  width: 26px;
  height: 26px;
  color: var(--c-text-3);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: flex;
}
.task__meta--progress {
  color: var(--c-text-2);
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.task--done .task__icon {
  background: var(--c-success-soft);
  color: color-mix(in srgb, var(--c-success) 68%, #000);
}
.task--done .task__meta {
  font-weight: var(--fw-strong);
  color: color-mix(in srgb, var(--c-success) 68%, #000);
}
.task--done .task__state {
  background: var(--c-success);
  color: #fff;
}
</style>
