<script setup lang="ts">
import { provideDarkScope } from '@/modules/theme/design-systems'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import StatusBar from '@/components/ui/StatusBar.vue'

const props = withDefaults(
  defineProps<{
    time?: string
    light?: boolean
    dock?: string
  }>(),
  {
    time: `9:50`,
    light: false,
  },
)
if (!props.light) provideDarkScope()
</script>

<template>
  <NextScope>
    <div class="pua" :class="{ 'pua--light': light }">
      <StatusBar :time="time" :dark="!light" />
      <nav v-if="dock" class="pua-dock" aria-label="Main">
        <button :class="{ on: dock === `day` }" type="button"><Icon name="clock" :size="20" /> Day</button>
        <button :class="{ on: dock === `map` }" type="button"><Icon name="map" :size="20" /> Map</button>
        <button :class="{ on: dock === `feed` }" type="button"><Icon name="list" :size="20" /> Feed<i v-if="!(dock === `feed`)">2</i></button>
      </nav>
      <slot />
    </div>
  </NextScope>
</template>
