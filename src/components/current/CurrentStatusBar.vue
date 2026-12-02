<script setup lang="ts">
withDefaults(
  defineProps<{
    dark?: boolean
  }>(),
  {
    dark: false,
  },
)
</script>

<template>
  <div class="sb" :class="{ 'sb--dark': dark }">
    <span class="sb__time">6:13</span><span class="sb__icons"><svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect y="7" width="3" height="4" rx="1"></rect><rect x="4.7" y="5" width="3" height="6" rx="1"></rect><rect x="9.3" y="2.5" width="3" height="8.5" rx="1"></rect><rect x="14" width="3" height="11" rx="1"></rect></svg><svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor"><path d="M7.5 2.2c2 0 3.9.8 5.3 2.1l1-1A9 9 0 0 0 7.5.7 9 9 0 0 0 1.2 3.3l1 1a7.4 7.4 0 0 1 5.3-2.1zm0 3c1.2 0 2.3.5 3.1 1.3l1-1a6 6 0 0 0-8.2 0l1 1a4.4 4.4 0 0 1 3.1-1.3zm0 3c.5 0 .8.2 1.1.5L7.5 9.8 6.4 8.7c.3-.3.6-.5 1.1-.5z"></path></svg><svg width="25" height="11" viewBox="0 0 25 11" fill="none"><rect x="0.5" y="0.5" width="21" height="10" rx="3" stroke="currentColor" opacity="0.4"></rect><rect x="2" y="2" width="16" height="7" rx="1.5" fill="currentColor"></rect><rect x="23" y="4" width="1.4" height="3" rx="0.7" fill="currentColor" opacity="0.4"></rect></svg></span>
  </div>
</template>

<style scoped>
.sb {
  z-index: 90;
  color: #000;
  pointer-events: none;
  justify-content: space-between;
  align-items: center;
  height: 50px;
  padding: 2px 26px 0 38px;
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.sb--dark {
  color: #fff;
}
.sb__time {
  font-family: -apple-system, system-ui, sans-serif;
  font-size: 16px;
  font-weight: 600;
}
.sb__icons {
  align-items: center;
  gap: 5px;
  display: flex;
}
</style>
