<script setup lang="ts">
import { useInDarkScope } from '@/modules/theme/design-systems'

withDefaults(
  defineProps<{
    dark?: boolean
    time?: string
  }>(),
  {
    dark: false,
    time: `9:41`,
  },
)
const inDarkScope = useInDarkScope()
</script>

<template>
  <div class="status" :class="{ 'status--dark': dark || inDarkScope }">
    <span class="status__time">{{ time }}</span>
    <span class="status__icons"><svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"></rect><rect x="5" y="5.5" width="3" height="6.5" rx="1"></rect><rect x="10" y="3" width="3" height="9" rx="1"></rect><rect x="15" y="0" width="3" height="12" rx="1"></rect></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.4c2.2 0 4.2.9 5.7 2.3l1.1-1.1A9.6 9.6 0 0 0 8 .8 9.6 9.6 0 0 0 1.2 3.6l1.1 1.1A8 8 0 0 1 8 2.4zm0 3.2c1.3 0 2.5.5 3.4 1.4l1.1-1.1A6.4 6.4 0 0 0 8 4a6.4 6.4 0 0 0-4.5 1.9L4.6 7A4.8 4.8 0 0 1 8 5.6zm0 3.2c.5 0 .9.2 1.2.5L8 10.5 6.8 9.3c.3-.3.7-.5 1.2-.5z"></path></svg><svg width="27" height="12" viewBox="0 0 27 12" fill="none"><rect x="0.5" y="0.5" width="23" height="11" rx="3.5" stroke="currentColor" opacity="0.4"></rect><rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor"></rect><rect x="25" y="4" width="1.5" height="4" rx="0.75" fill="currentColor" opacity="0.4"></rect></svg></span>
  </div>
</template>

<style scoped>
.status {
  z-index: 90;
  color: #000;
  pointer-events: none;
  justify-content: space-between;
  align-items: center;
  height: 54px;
  padding: 4px 30px 0 44px;
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.status--dark {
  color: #fff;
}
.status__time {
  font-family: var(--ts-system-family);
  font-size: var(--ts-system-size);
  font-weight: var(--ts-system-weight);
  line-height: var(--ts-system-lh);
  letter-spacing: var(--ts-system-ls);
  text-transform: var(--ts-system-tt);
}
.status__icons {
  align-items: center;
  gap: 6px;
  display: flex;
}
.status__time {
  color: var(--c-text-1);
}
</style>
