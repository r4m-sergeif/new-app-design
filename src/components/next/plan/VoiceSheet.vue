<script setup lang="ts">
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import Backdrop from '@/components/next/Backdrop.vue'

defineProps<{
  bg?: string
}>()
</script>

<template>
  <NextScope>
    <Backdrop :bg="bg" />
    <div class="vo">
      <div class="vo__scrim"></div>
      <section class="vo__sheet">
        <span class="vo__mic">
          <i></i>
          <i></i>
          <Icon name="mic" :size="30" />
        </span>
        <p class="vo__state">Listening…</p>
        <p class="vo__heard">“200 Park <span>Avenue</span>”</p>
        <p class="vo__hint">Say a street address, place or customer name</p>
        <span class="vo__lang">English (US)</span>
        <p class="vo__legal">Speech is converted to text by Google</p>
        <AppButton variant="secondary" block>Cancel</AppButton>
      </section>
    </div>
  </NextScope>
</template>

<style scoped>
.vo {
  z-index: 60;
  align-items: flex-end;
  display: flex;
  position: absolute;
  inset: 0;
}
.vo__scrim {
  background: color-mix(in srgb, var(--c-nav-bg) 48%, transparent);
  position: absolute;
  inset: 0;
}
.vo__sheet {
  width: 100%;
  padding: 34px var(--sp-gutter) 36px;
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  text-align: center;
  flex-direction: column;
  align-items: center;
  display: flex;
  position: relative;
}
.vo__mic {
  background: var(--c-action);
  width: 84px;
  height: 84px;
  color: var(--c-on-action);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: relative;
}
.vo__mic i {
  background: var(--c-action);
  opacity: 0.25;
  border-radius: 50%;
  animation: 1.6s ease-out infinite pulse;
  position: absolute;
  inset: 0;
}
.vo__mic i + i {
  animation-delay: 0.8s;
}
.vo__mic :deep(svg) {
  position: relative;
}
.vo__state {
  color: var(--c-primary);
  margin: 34px 0 0;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.vo__heard {
  margin: 6px 0 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.vo__heard span {
  color: var(--c-text-3);
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.vo__hint {
  color: var(--c-text-2);
  margin: 6px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.vo__lang {
  background: var(--c-surface-2);
  color: var(--c-text-2);
  border-radius: 999px;
  margin: 14px 0 0;
  padding: 4px 12px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.vo__legal {
  color: var(--c-text-3);
  margin: 8px 0 20px;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
@keyframes pulse {
  to {
    opacity: 0;
    transform: scale(1.9);
  }
}
</style>
