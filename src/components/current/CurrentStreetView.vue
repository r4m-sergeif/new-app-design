<script setup lang="ts">
import Yl from '@/assets/img/Yl.jpg'

withDefaults(
  defineProps<{
    seed?: number
  }>(),
  {
    seed: 0,
  },
)
</script>

<template>
  <img class="sv" :src="Yl" alt="" draggable="false" />
</template>

<style scoped>
.sv {
  object-fit: cover;
  object-position: 50% 55%;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
