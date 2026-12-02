<script setup lang="ts">
import type { Component } from 'vue'
import { provideDarkScope } from '@/modules/theme/design-systems'

defineProps<{
  screen?: Component
  view?: Record<string, unknown>
}>()
provideDarkScope()
</script>

<template>
  <component :is="screen" v-bind="view" />
</template>
