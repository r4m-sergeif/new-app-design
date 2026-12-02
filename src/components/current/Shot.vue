<script setup lang="ts">
defineProps<{
  src?: string
  alt?: string
}>()
</script>

<template>
  <img class="shot" :src="src" :alt="alt ?? ``" draggable="false" />
</template>

<style scoped>
.shot {
  object-fit: cover;
  object-position: top center;
  -webkit-user-select: none;
  user-select: none;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
</style>

