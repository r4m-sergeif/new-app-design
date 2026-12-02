<script setup lang="ts">
import NextScope from '@/components/ui/NextScope.vue'
import AppButton from '@/components/ui/AppButton.vue'
import Backdrop from '@/components/next/Backdrop.vue'

defineProps<{
  bg?: string
  title?: string
  text?: string
  steps?: string[]
  active?: number
}>()
</script>

<template>
  <NextScope>
    <Backdrop :bg="bg" />
    <div class="pg">
      <div class="pg__scrim"></div>
      <section class="pg__card">
        <span class="pg__spin"></span>
        <h2 class="pg__title">{{ title }}</h2>
        <p class="pg__text">{{ text }}</p>
        <ol class="pg__steps">
          <li v-for="(step, index) in steps" :key="step" :class="{ done: index < active, on: index === active }">{{ step }}</li>
        </ol>
        <AppButton class="pg__cancel" variant="secondary" block>Cancel</AppButton>
      </section>
    </div>
  </NextScope>
</template>

<style scoped>
.pg {
  z-index: 60;
  align-items: flex-end;
  display: flex;
  position: absolute;
  inset: 0;
}
.pg__scrim {
  background: color-mix(in srgb, var(--c-nav-bg) 48%, transparent);
  position: absolute;
  inset: 0;
}
.pg__card {
  width: 100%;
  padding: 28px var(--sp-gutter) 40px;
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  position: relative;
}
.pg__spin {
  border: 4px solid var(--c-primary-soft);
  border-top-color: var(--c-primary);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: 0.9s linear infinite spin;
  display: block;
}
.pg__title {
  margin: 18px 0 0;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.pg__text {
  color: var(--c-text-2);
  margin: 4px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.pg__steps {
  flex-direction: column;
  gap: 10px;
  margin: 20px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
}
.pg__cancel {
  margin-top: 24px;
}
.pg__steps li {
  color: var(--c-text-3);
  align-items: center;
  gap: 10px;
  display: flex;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.pg__steps li:before {
  content: '';
  border: 2px solid var(--c-line-strong);
  border-radius: 50%;
  flex: none;
  width: 10px;
  height: 10px;
}
.pg__steps li.done {
  color: var(--c-text-2);
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.pg__steps li.done:before {
  border-color: var(--c-success);
  background: var(--c-success);
}
.pg__steps li.on {
  color: var(--c-text-1);
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.pg__steps li.on:before {
  border-color: var(--c-primary);
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
