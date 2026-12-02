<script setup lang="ts">
import DestinationCard from '@/components/current/DestinationCard.vue'
import MenuSheet from '@/components/current/MenuSheet.vue'
import type { MenuItem } from '@/types/current'

const destinationActions: MenuItem[] = [
  {
    icon: `navigate`,
    label: `Navigate`,
  },
  {
    icon: `flag`,
    label: `Arrived`,
  },
  {
    icon: `share`,
    label: `Share ETA`,
  },
  {
    icon: `note`,
    label: `Notes`,
  },
  {
    icon: `scan`,
    label: `Scan Label Code`,
  },
]
</script>

<template>
  <div class="scr">
    <DestinationCard />
    <MenuSheet :items="destinationActions" />
  </div>
</template>

<style scoped>
.scr {
  position: absolute;
  inset: 0;
}
</style>
