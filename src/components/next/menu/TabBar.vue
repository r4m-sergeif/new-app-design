<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

interface Tab {
  id: string
  label: string
  icon: string
}

defineProps<{
  active?: string
}>()
const tabs: Tab[] = [
  {
    id: `today`,
    label: `Today`,
    icon: `route`,
  },
  {
    id: `routes`,
    label: `Routes`,
    icon: `calendar`,
  },
  {
    id: `places`,
    label: `Places`,
    icon: `pin`,
  },
  {
    id: `you`,
    label: `You`,
    icon: `user`,
  },
]
</script>

<template>
  <nav class="tb" aria-label="Main">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      class="tb__tab"
      :class="{ 'tb__tab--on': tab.id === active }"
      type="button"
    >
      <span class="tb__icon">
        <Icon :name="tab.icon" :size="22" />
      </span>
      <span class="tb__label">{{ tab.label }}</span>
    </button>
  </nav>
</template>

<style scoped>
.tb {
  z-index: 50;
  border-top: 1px solid var(--c-line);
  background: var(--c-surface);
  grid-template-columns: repeat(4, 1fr);
  height: 84px;
  padding: 6px 8px 28px;
  display: grid;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.tb__tab {
  color: var(--c-text-3);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 2px;
  display: flex;
}
.tb__icon {
  border-radius: 999px;
  justify-content: center;
  align-items: center;
  width: 56px;
  height: 30px;
  transition: background 0.15s;
  display: inline-flex;
}
.tb__label {
  font-size: var(--fs-caption);
  line-height: 14px;
  font-weight: var(--fw-strong);
}
.tb__tab--on {
  color: var(--c-primary);
}
.tb__tab--on .tb__icon {
  background: var(--c-primary-soft);
}
</style>
