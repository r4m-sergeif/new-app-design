<script setup lang="ts">
withDefaults(
  defineProps<{
    height?: number
    grabber?: boolean
  }>(),
  {
    grabber: true,
  },
)
</script>

<template>
  <section class="sheet sheet--ui" :style="height ? { height: `${height}px` } : undefined">
    <div v-if="grabber" class="sheet__grabber"></div>
    <div class="sheet__body">
      <slot />
    </div>
    <div v-if="$slots.footer" class="sheet__footer">
      <slot name="footer" />
    </div>
  </section>
</template>

<style scoped>
.sheet {
  z-index: 20;
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  flex-direction: column;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
/* White ground: groups inside a sheet get a visible outline instead of a shadow; the shadow is for white cards on a grey ground.
   Applied to descendants with !important because the Typeface overlay forces tokens on every element
   (:root + 4x .r4m-next), so this selector has to outweigh it. */
:root .r4m-next.r4m-next.r4m-next.r4m-next .sheet :deep(*) {
  --shadow-card: none !important;
  --card-border: 1px solid var(--c-line-strong) !important;
}
.sheet__grabber {
  background: var(--c-line-strong);
  border-radius: 3px;
  flex: none;
  width: 36px;
  height: 5px;
  margin: 10px auto 6px;
}
.sheet__body {
  scrollbar-width: none;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.sheet__footer {
  padding: 12px var(--sp-gutter) 34px;
  border-top: 1px solid var(--c-line);
  background: var(--c-surface);
  flex: none;
}
</style>
