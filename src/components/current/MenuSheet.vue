<script setup lang="ts">
import CurrentIcon from '@/components/current/CurrentIcon.vue'
import type { MenuItem } from '@/types/current'

defineProps<{
  title?: string
  items?: MenuItem[]
}>()
</script>

<template>
  <div class="ms">
    <div class="ms__scrim"></div>
    <section class="ms__sheet">
      <span class="ms__grab"></span>
      <h2 v-if="title" class="ms__title">{{ title }}</h2>
      <template v-for="(item, index) in items" :key="index">
        <div v-if="item.divider" class="ms__div"></div>
        <button class="ms__item" :class="{ 'ms__item--active': item.active }" type="button">
          <span class="ms__ic">
            <CurrentIcon :name="item.icon" :size="22" />
          </span>
          <span class="ms__txt">
            <b>{{ item.label }}</b>
            <small v-if="item.sub">{{ item.sub }}</small>
          </span>
        </button>
      </template>
    </section>
  </div>
</template>

<style scoped>
.ms {
  z-index: 50;
  flex-direction: column;
  justify-content: flex-end;
  display: flex;
  position: absolute;
  inset: 0;
}
.ms__scrim {
  background: #0006;
  position: absolute;
  inset: 0;
}
.ms__sheet {
  background: var(--c-surface);
  border-radius: 16px 16px 0 0;
  padding: 8px 0 28px;
  position: relative;
  box-shadow: 0 -4px 20px #0000002e;
}
.ms__grab {
  background: #cfd6de;
  border-radius: 3px;
  width: 36px;
  height: 5px;
  margin: 4px auto 6px;
  display: block;
}
.ms__title {
  font-size: var(--fs-title);
  font-weight: var(--fw-regular);
  color: var(--c-text-2);
  margin: 6px 0 4px;
  padding: 0 20px;
}
.ms__item {
  width: 100%;
  font-family: var(--font);
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 16px;
  padding: 14px 20px;
  display: flex;
}
.ms__ic {
  color: var(--c-text-2);
}
.ms__item--active .ms__ic {
  color: var(--c-brand);
}
.ms__txt b {
  font-size: var(--fs-body);
  font-weight: var(--fw-regular);
  color: var(--c-text-1);
}
.ms__txt small {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  display: block;
}
.ms__div {
  background: var(--c-line);
  height: 1px;
  margin: 4px 0;
}
</style>
