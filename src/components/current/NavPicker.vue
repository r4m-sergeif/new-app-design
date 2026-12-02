<script setup lang="ts">
import DestinationCard from '@/components/current/DestinationCard.vue'
import MenuSheet from '@/components/current/MenuSheet.vue'
import type { MenuItem } from '@/types/current'

const navApps: MenuItem[] = [
  {
    icon: `navigate`,
    label: `Route4Me In-App Navigation`,
    active: true,
  },
  {
    icon: `map`,
    label: `Maps`,
  },
  {
    icon: `navigate`,
    label: `Waze`,
  },
  {
    icon: `map`,
    label: `HERE WeGo`,
  },
  {
    icon: `locate`,
    label: `Uber`,
  },
  {
    icon: `navigate`,
    label: `CoPilot GPS`,
  },
]
</script>

<template>
  <div class="scr">
    <DestinationCard />
    <MenuSheet title="Send to Navigation App" :items="navApps" />
  </div>
</template>

<style scoped>
.scr {
  position: absolute;
  inset: 0;
}
</style>
