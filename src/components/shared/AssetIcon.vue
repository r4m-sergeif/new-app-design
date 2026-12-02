<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    kind?: string
    done?: boolean
    size?: string
  }>(),
  {
    done: false,
    size: `regular`,
  },
)
</script>

<template>
  <span class="asset-icon" :class="[`asset-icon--${size}`, { 'asset-icon--done': done }]">
    <Icon :name="kind" :size="size === `small` ? 18 : 22" :stroke="1.8" />
    <span v-if="done" class="asset-icon__check">
      <Icon name="check" :size="10" :stroke="3.4" />
    </span>
  </span>
</template>

<style scoped>
.asset-icon {
  border-radius: var(--r-md);
  background: var(--c-surface-2);
  width: 46px;
  height: 46px;
  color: var(--c-text-1);
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: relative;
}
.asset-icon--small {
  border-radius: var(--r-md);
  width: 36px;
  height: 36px;
}
.asset-icon--done {
  color: var(--c-text-3);
}
.asset-icon__check {
  border: 2px solid var(--c-surface);
  background: var(--c-success);
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 20px;
  height: 20px;
  display: inline-flex;
  position: absolute;
  bottom: -4px;
  right: -4px;
}
</style>
