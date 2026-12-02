<script setup lang="ts">
import EL from '@/assets/img/EL.jpg'
</script>

<template>
  <img class="sp" :src="EL" alt="" draggable="false" />
</template>

<style scoped>
.sp {
  object-fit: cover;
  object-position: 50% 50%;
  width: 100%;
  height: 100%;
  display: block;
}
</style>
