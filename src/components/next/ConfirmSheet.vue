<script setup lang="ts">
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import Backdrop from '@/components/next/Backdrop.vue'
import ModalSheet from '@/components/ui/ModalSheet.vue'

withDefaults(
  defineProps<{
    bg?: string
    title?: string
    text?: string
    confirm?: string
    cancel?: string
    tone?: string
    icon?: string
    subtitle?: string
  }>(),
  {
    cancel: `Cancel`,
    tone: `primary`,
  },
)
</script>

<template>
  <NextScope>
    <Backdrop :bg="bg" />
    <ModalSheet :title="title" :subtitle="subtitle">
      <template #footer>
        <AppButton variant="secondary" block>{{ cancel }}</AppButton>
        <AppButton :variant="tone === `danger` ? `danger` : `primary`" block>{{ confirm }}</AppButton>
      </template>
      <template #default>
        <div class="cf" :class="`cf--${tone}`">
          <span v-if="icon" class="cf__icon">
            <Icon :name="icon" :size="22" />
          </span>
          <p class="cf__text">{{ text }}</p>
        </div>
      </template>
    </ModalSheet>
  </NextScope>
</template>

<style scoped>
.cf {
  align-items: flex-start;
  gap: 14px;
  padding: 4px 0 12px;
  display: flex;
}
.cf__icon {
  background: var(--c-primary-soft);
  width: 44px;
  height: 44px;
  color: var(--c-primary);
  border-radius: var(--r-md);
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.cf--danger .cf__icon {
  background: var(--c-danger-soft);
  color: var(--c-danger);
}
.cf__text {
  color: var(--c-text-2);
  margin: 0;
  padding-top: 2px;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
</style>
