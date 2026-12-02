<script setup lang="ts">
import MenuSheet from '@/components/current/MenuSheet.vue'
import RouteOverview from '@/components/current/RouteOverview.vue'
import type { MenuItem } from '@/types/current'

const routeActions: MenuItem[] = [
  {
    icon: `route`,
    label: `Plan New Route`,
  },
  {
    icon: `edit`,
    label: `Edit Route`,
  },
  {
    icon: `refresh`,
    label: `Refresh Route`,
  },
  {
    icon: `copy`,
    label: `Duplicate Route`,
  },
  {
    icon: `search`,
    label: `Search in Route`,
    divider: true,
  },
  {
    icon: `export`,
    label: `Export Route`,
  },
  {
    icon: `flag`,
    label: `Finish Route`,
    divider: true,
  },
]
</script>

<template>
  <div class="scr">
    <RouteOverview state="started" />
    <MenuSheet :items="routeActions" />
  </div>
</template>

<style scoped>
.scr {
  position: absolute;
  inset: 0;
}
</style>
