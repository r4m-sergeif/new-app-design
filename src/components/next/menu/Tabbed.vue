<script setup lang="ts">
import type { Component } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import TabBar from '@/components/next/menu/TabBar.vue'

defineProps<{
  /** Screen component rendered above the tab bar. */
  screen?: Component
  /** Props passed to `screen`. */
  view?: Record<string, unknown>
  /** Id of the highlighted tab. */
  active?: string
}>()
</script>

<template>
  <NextScope>
    <div class="tv">
      <component :is="screen" v-bind="view" />
    </div>
    <TabBar :active="active" />
  </NextScope>
</template>

<style scoped>
.tv {
  position: absolute;
  inset: 0 0 84px;
  overflow: hidden;
}
</style>
