<script setup lang="ts">
import NextScope from '@/components/ui/NextScope.vue'
import Backdrop from '@/components/next/Backdrop.vue'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import ActionRow from '@/components/ui/ActionRow.vue'
import type { ActionGroup } from '@/types/ui'

defineProps<{
  bg?: string
  title?: string
  subtitle?: string
  groups?: ActionGroup[]
  foot?: string
}>()
</script>

<template>
  <NextScope>
    <Backdrop :bg="bg" />
    <ModalSheet :title="title" :subtitle="subtitle">
      <template v-for="(group, groupIndex) in groups" :key="groupIndex">
        <p v-if="group.label" class="am-label">{{ group.label }}</p>
        <div class="am-group" :class="{ 'am-group--danger': group.items.every(item => item.tone === `danger`) }">
          <ActionRow
            v-for="item in group.items"
            :key="item.label"
            :icon="item.icon"
            :label="item.label"
            :hint="item.hint"
            :tone="item.tone"
            :chevron="item.chevron"
          />
        </div>
      </template>
      <p v-if="foot" class="am-foot">{{ foot }}</p>
    </ModalSheet>
  </NextScope>
</template>

<style scoped>
.am-label {
  color: var(--c-text-3);
  margin: 4px 0 8px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.am-group {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  margin-bottom: 16px;
  overflow: hidden;
}
.am-group--danger {
  margin-top: 22px;
}
.am-foot {
  text-align: center;
  color: var(--c-text-3);
  margin: 4px 0 14px;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
</style>
