<script setup lang="ts">
withDefaults(
  defineProps<{
    dark?: boolean
    time?: string
  }>(),
  {
    dark: false,
    time: `9:05`,
  },
)
</script>

<template>
  <div class="sb" :class="{ 'sb--dark': dark }">
    <span class="sb__time">{{ time }}</span>
    <span class="sb__ic"><svg width="16" height="11" viewBox="0 0 18 12" fill="currentColor"><path d="M1 7h2v4H1zM5 5h2v6H5zM9 3h2v8H9zM13 1h2v10h-2z"></path></svg><svg width="15" height="11" viewBox="0 0 16 12" fill="currentColor"><path d="M8 3c1.8 0 3.5.7 4.7 1.9l1-1A8 8 0 0 0 8 1.5 8 8 0 0 0 2.3 3.9l1 1A6.6 6.6 0 0 1 8 3zm0 2.6c1 0 2 .4 2.7 1.1l1-1a5.3 5.3 0 0 0-7.4 0l1 1A3.9 3.9 0 0 1 8 5.6zm0 2.6c.5 0 .9.2 1.2.5L8 10.5 6.8 8.7c.3-.3.7-.5 1.2-.5z"></path></svg><svg width="22" height="11" viewBox="0 0 24 12" fill="currentColor"><rect x="0.5" y="1" width="20" height="10" rx="2.5" fill="none" stroke="currentColor"></rect><rect x="2" y="2.5" width="16" height="7" rx="1"></rect><rect x="21.5" y="4" width="1.5" height="4" rx="0.7"></rect></svg></span>
  </div>
</template>

<style scoped>
.sb {
  z-index: 30;
  color: #111;
  pointer-events: none;
  justify-content: space-between;
  align-items: center;
  height: 28px;
  padding: 4px 14px 0;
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
  font-size: 13px;
  font-weight: 600;
}
.sb__ic {
  align-items: center;
  gap: 4px;
  display: flex;
}
</style>
