<script setup lang="ts">
import { designVariants } from '@/modules/theme/design-systems'
import IconButton from '@/components/ui/IconButton.vue'

defineProps<{
  title?: string
  subtitle?: string
  tall?: boolean
}>()
defineEmits<{ close: [] }>()
</script>

<template>
  <div class="modal">
    <div class="modal__scrim" @click="$emit(`close`)"></div>
    <section class="modal__sheet" :class="{ 'modal__sheet--tall': tall }">
      <div class="modal__grabber"></div>
      <header class="modal__head">
        <div v-if="designVariants.sheetHead === `close`" class="modal__titles">
          <p v-if="subtitle" class="modal__cap">{{ subtitle }}</p>
          <h2 class="modal__title">{{ title }}</h2>
        </div>
        <div v-else class="modal__titles">
          <h2 class="modal__title">{{ title }}</h2>
          <p v-if="subtitle" class="modal__subtitle">{{ subtitle }}</p>
        </div>
        <IconButton icon="close" label="Close" @click="$emit(`close`)" />
      </header>
      <div class="modal__body">
        <slot />
      </div>
      <footer v-if="$slots.footer" class="modal__footer">
        <slot name="footer" />
      </footer>
    </section>
  </div>
</template>

<style scoped>
.modal {
  z-index: 60;
  flex-direction: column;
  justify-content: flex-end;
  display: flex;
  position: absolute;
  inset: 0;
}
.modal__scrim {
  background: color-mix(in srgb, var(--c-nav-bg) 48%, transparent);
  -webkit-backdrop-filter: blur(2px);
  backdrop-filter: blur(2px);
  animation: 0.18s fade;
  position: absolute;
  inset: 0;
}
.modal__sheet {
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  background: var(--c-surface);
  max-height: 88%;
  box-shadow: var(--shadow-sheet);
  flex-direction: column;
  animation: 0.24s cubic-bezier(0.2, 0.8, 0.2, 1) rise;
  display: flex;
  position: relative;
}
/* White ground: groups inside a sheet get a visible outline instead of a shadow; the shadow is for white cards on a grey ground.
   Applied to descendants with !important because the Typeface overlay forces tokens on every element
   (:root + 4x .r4m-next), so this selector has to outweigh it. */
:root .r4m-next.r4m-next.r4m-next.r4m-next .modal__sheet :deep(*) {
  --shadow-card: none !important;
  --card-border: 1px solid var(--c-line-strong) !important;
}
.modal__sheet--tall {
  height: 88%;
}
.modal__grabber {
  background: var(--c-line-strong);
  border-radius: 3px;
  width: 36px;
  height: 5px;
  margin: 10px auto 0;
}
.modal__head {
  padding: 14px 16px 16px var(--sp-gutter);
  align-items: flex-start;
  gap: 12px;
  display: flex;
}
.modal__titles {
  flex: 1;
  min-width: 0;
  padding-top: 6px;
}
.modal__title {
  margin: 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.modal__subtitle {
  color: var(--c-text-2);
  margin: 2px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.modal__body {
  min-height: 0;
  padding: 0 var(--sp-gutter) 20px;
  scrollbar-width: none;
  flex: 1;
  overflow-y: auto;
}
.modal__footer {
  padding: 14px var(--sp-gutter) 34px;
  border-top: 1px solid var(--c-line);
  gap: 10px;
  display: flex;
}
@keyframes rise {
  0% {
    transform: translateY(100%);
  }
}
@keyframes fade {
  0% {
    opacity: 0;
  }
}
.modal__cap {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-strong);
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--c-text-3);
  margin: 0;
}
</style>
