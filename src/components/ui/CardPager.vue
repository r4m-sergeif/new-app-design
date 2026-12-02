<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import type { PagerStop } from '@/types/ui'

defineProps<{
  prev?: PagerStop | null
  next?: PagerStop | null
  dark?: boolean
}>()
defineEmits<{ prev: []; next: [] }>()
</script>

<template>
  <nav class="pager" :class="{ 'pager--dark': dark }" aria-label="Swipe between destinations">
    <button class="pager__btn" type="button" :disabled="!prev" @click="$emit(`prev`)">
      <Icon name="chevron-left" :size="18" :stroke="2.4" />
      <span class="pager__text">
        <small>Previous</small>
        <span>{{ prev?.street ?? `Start` }}</span>
      </span>
    </button>
    <span class="pager__swipe" aria-hidden="true">
      <i></i>
      <i></i>
      <i></i>
    </span>
    <button class="pager__btn pager__btn--next" type="button" :disabled="!next" @click="$emit(`next`)">
      <span class="pager__text">
        <small>Next</small>
        <span>{{ next?.street ?? `Finish` }}</span>
      </span>
      <Icon name="chevron-right" :size="18" :stroke="2.4" />
    </button>
  </nav>
</template>

<style scoped>
.pager {
  align-items: center;
  gap: 8px;
  display: flex;
}
.pager__btn {
  border-radius: var(--r-control);
  background: var(--c-surface-2);
  min-width: 0;
  min-height: 44px;
  color: var(--c-text-1);
  text-align: left;
  cursor: pointer;
  border: none;
  flex: 1;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  display: flex;
}
.pager__btn:disabled {
  opacity: 0.45;
  cursor: default;
}
.pager__btn--next {
  text-align: right;
  justify-content: flex-end;
}
.pager__text {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.pager__text small {
  color: var(--c-text-3);
  font-size: 12px;
  line-height: 14px;
}
.pager__text span {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  font-weight: var(--fw-strong);
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.pager__swipe {
  flex: none;
  gap: 4px;
  display: flex;
}
.pager__swipe i {
  background: var(--c-line-strong);
  border-radius: 50%;
  width: 4px;
  height: 4px;
}
.pager__swipe i:nth-child(2) {
  background: var(--c-text-2);
  border-radius: 2px;
  width: 16px;
}
.pager--dark .pager__btn {
  color: #fff;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  background: #ffffff24;
}
.pager--dark .pager__text small {
  color: #ffffffb8;
}
.pager--dark .pager__swipe i {
  background: #fff6;
}
.pager--dark .pager__swipe i:nth-child(2) {
  background: #fff;
}
</style>
