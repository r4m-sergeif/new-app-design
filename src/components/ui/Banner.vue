<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    title?: string
    text?: string
    icon?: string
    tone?: string
  }>(),
  {
    tone: `info`,
  },
)
</script>

<template>
  <div class="banner notice" :class="`banner--${tone}`" role="status">
    <span class="banner__icon">
      <Icon :name="icon" :size="18" :stroke="2.2" />
    </span>
    <span class="banner__text">
      <span class="banner__title">{{ title }}</span>
      <span v-if="text" class="banner__sub">{{ text }}</span>
    </span>
  </div>
</template>

<style scoped>
.banner {
  border-radius: var(--r-card);
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  display: flex;
}
.banner--info {
  background: var(--c-pressed);
  --tone: var(--c-primary);
}
.banner--danger {
  background: var(--c-danger-soft);
  --tone: color-mix(in srgb, var(--c-danger) 86%, #000);
}
.banner--success {
  background: var(--c-success-soft);
  --tone: color-mix(in srgb, var(--c-success) 70%, #000);
}
.banner__icon {
  background: var(--tone);
  color: #fff;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 36px;
  height: 36px;
  display: inline-flex;
}
.banner__text {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.banner__title {
  color: var(--tone);
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.banner__sub {
  color: var(--c-text-2);
  margin-top: 1px;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
</style>
