<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

defineProps<{
  text?: string
  action?: string
}>()
defineEmits<{ action: [] }>()
</script>

<template>
  <div class="toast" role="status">
    <Icon name="check" :size="18" :stroke="2.6" class="toast__icon" />
    <span class="toast__text">{{ text }}</span>
    <button v-if="action" class="toast__action" type="button" @click="$emit(`action`)">{{ action }}</button>
  </div>
</template>

<style scoped>
.toast {
  border-radius: var(--r-card);
  background: var(--c-nav-bg);
  min-height: 56px;
  color: var(--c-nav-ink);
  box-shadow: var(--shadow-sheet);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  align-items: center;
  gap: 10px;
  padding: 6px 6px 6px 14px;
  animation: 0.22s cubic-bezier(0.2, 0.8, 0.2, 1) pop;
  display: flex;
}
.toast__icon {
  color: #4ade80;
}
.toast__text {
  flex: 1;
  min-width: 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.toast__action {
  border-radius: var(--r-control);
  color: #fff;
  height: 44px;
  cursor: pointer;
  background: #ffffff1f;
  border: none;
  flex: none;
  padding: 0 14px;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
@keyframes pop {
  0% {
    opacity: 0;
    transform: translateY(8px);
  }
}
</style>
