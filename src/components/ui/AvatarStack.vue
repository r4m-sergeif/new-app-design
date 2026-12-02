<script setup lang="ts">
import type { AvatarPerson } from '@/types/ui'

defineProps<{
  people?: AvatarPerson[]
}>()
</script>

<template>
  <span class="stack">
    <span
      v-for="person in people"
      :key="person.initials"
      class="stack__avatar"
      :style="{ background: person.color }"
      :title="person.name"
    >{{ person.initials }}</span>
  </span>
</template>

<style scoped>
.stack {
  display: inline-flex;
}
.stack__avatar {
  width: 28px;
  height: 28px;
  box-shadow: 0 0 0 2px var(--c-surface);
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  margin-left: -4px;
  display: inline-flex;
  font-family: var(--ts-label-family);
  font-size: var(--ts-label-size);
  font-weight: var(--ts-label-weight);
  line-height: var(--ts-label-lh);
  letter-spacing: var(--ts-label-ls);
  text-transform: var(--ts-label-tt);
}
.stack__avatar:first-child {
  margin-left: 0;
  font-family: var(--ts-label-family);
  font-size: var(--ts-label-size);
  font-weight: var(--ts-label-weight);
  line-height: var(--ts-label-lh);
  letter-spacing: var(--ts-label-ls);
  text-transform: var(--ts-label-tt);
}
</style>
