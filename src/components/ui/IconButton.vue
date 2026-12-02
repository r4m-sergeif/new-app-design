<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    icon?: string
    label?: string
    float?: boolean
    badge?: string | number
    dark?: boolean
  }>(),
  {
    float: false,
    dark: false,
  },
)
defineEmits<{ click: [] }>()
</script>

<template>
  <button
    class="icon-btn"
    :class="{ 'icon-btn--float': float, 'icon-btn--dark': dark }"
    type="button"
    :aria-label="label"
    :title="label"
    @click="$emit(`click`)"
  >
    <Icon :name="icon" :size="20" />
    <span v-if="badge" class="icon-btn__badge">{{ badge }}</span>
  </button>
</template>

<style scoped>
.icon-btn {
  border: 1px solid var(--btn-2-border);
  border-radius: var(--r-control);
  background: var(--btn-2-bg);
  width: 44px;
  height: 44px;
  color: var(--c-text-1);
  cursor: pointer;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
  position: relative;
}
.icon-btn--float {
  border-radius: var(--r-float);
  background: var(--c-surface);
  width: 44px;
  height: 44px;
  box-shadow: var(--shadow-float);
  border: none;
}
.icon-btn--dark {
  color: var(--c-nav-ink);
  background: 0 0;
  border-color: #0000;
}
.icon-btn__badge {
  background: var(--c-primary);
  color: #fff;
  min-width: 16px;
  height: 16px;
  font-family: var(--font);
  border-radius: 8px;
  padding: 0 4px;
  font-size: 12px;
  font-weight: 700;
  line-height: 16px;
  position: absolute;
  top: 4px;
  right: 4px;
}
</style>
