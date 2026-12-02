<script setup lang="ts">
import type { Component } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import Toast from '@/components/ui/Toast.vue'
import Backdrop from '@/components/next/Backdrop.vue'
import { protoSettings } from '@/modules/proto/board-screens'

withDefaults(
  defineProps<{
    bg?: string
    screen?: Component
    view?: Record<string, unknown>
    toast?: string
    action?: string
    pill?: string
    pillIcon?: string
    low?: boolean
    at?: number
  }>(),
  {
    low: false,
  },
)
</script>

<template>
  <NextScope>
    <component v-if="screen" :is="screen" v-bind="view" />
    <Backdrop v-else-if="bg" :bg="bg" />
    <button v-if="pill" class="mo-pill" type="button"><Icon v-if="pillIcon" :name="pillIcon" :size="18" /> {{ pill }}</button>
    <div
      v-if="toast"
      class="mo-toast"
      :class="{ 'mo-toast--low': low, 'mo-toast--next': protoSettings.design === `next` }"
      :style="at ? low ? { bottom: `${at}px` } : { top: `${at}px` } : undefined"
    >
      <Toast :text="toast" :action="action" />
    </div>
    <slot />
  </NextScope>
</template>

<style scoped>
.mo-toast {
  z-index: 70;
  position: absolute;
  top: 110px;
  left: 12px;
  right: 12px;
}
.mo-toast--next {
  left: 20px;
  right: 20px;
}
.mo-toast--next :deep(.toast) {
  padding-left: 20px;
}
.mo-toast--low {
  top: auto;
  bottom: 120px;
}
.mo-pill {
  z-index: 70;
  background: var(--c-surface);
  height: 44px;
  box-shadow: var(--shadow-float);
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  cursor: pointer;
  border: none;
  border-radius: 999px;
  align-items: center;
  gap: 8px;
  padding: 0 18px 0 14px;
  display: inline-flex;
  position: absolute;
  top: 58%;
  left: 50%;
  transform: translate(-50%);
}
</style>
