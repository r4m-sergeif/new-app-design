<script setup lang="ts">
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import StatusPill from '@/components/ui/StatusPill.vue'
import Backdrop from '@/components/next/Backdrop.vue'
import { isOptionOn } from '@/options'

interface DrawerItem {
  icon: string
  label: string
  hint?: string
}

withDefaults(
  defineProps<{
    bare?: boolean
  }>(),
  {
    bare: false,
  },
)
defineEmits<{
  close: []
}>()
const routeItems: DrawerItem[] = [
  {
    icon: `list`,
    label: `All Routes`,
    hint: `Calendar and history`,
  },
  {
    icon: `plus`,
    label: `New Route`,
  },
]
const appItems: DrawerItem[] = [
  {
    icon: `layers`,
    label: `Settings`,
  },
  {
    icon: `shield`,
    label: `Help`,
  },
  {
    icon: `note`,
    label: `Share Feedback`,
  },
]
</script>

<template>
  <NextScope>
    <Backdrop v-if="!bare" bg="today" />
    <div class="md">
      <div class="md__scrim" @click="$emit(`close`)"></div>
      <aside class="md__panel">
        <StatusBar class="md__status" />
        <section class="md__who">
          <span class="md__avatar">
            <Icon name="user" :size="22" />
          </span>
          <span class="md__name">
            <b>Guest</b>
            <span>Sign in to sync routes and proof of delivery</span>
          </span>
        </section>
        <AppButton block icon="user">Sign In</AppButton>
        <p class="md__label">Routes</p>
        <button class="md__current" type="button">
          <span class="md__current-icon">
            <Icon name="route" :size="20" />
          </span>
          <span class="md__current-text">
            <b>Route 0001</b>
            <span>3 of 15 delivered</span>
          </span>
          <StatusPill tone="live">In progress</StatusPill>
        </button>
        <button v-for="item in routeItems" :key="item.label" class="md__item" type="button">
          <Icon :name="item.icon" :size="20" />
          <span>{{ item.label }}</span>
          <small v-if="item.hint">{{ item.hint }}</small>
        </button>
        <span class="md__rule"></span>
        <button v-for="item in appItems" :key="item.label" class="md__item" type="button">
          <Icon :name="item.label === 'Help' && isOptionOn('icons-help-question-mark') ? 'help' : item.icon" :size="20" />
          <span>{{ item.label }}</span>
        </button>
        <section class="md__plan">
          <span class="md__plan-text">
            <b>Mobile Free</b>
            <span>Routes expire after 7 days.</span>
          </span>
          <AppButton block variant="secondary" icon="star">See Unlimited</AppButton>
        </section>
      </aside>
    </div>
  </NextScope>
</template>

<style scoped>
.md {
  z-index: 60;
  position: absolute;
  inset: 0;
}
.md__scrim {
  background: color-mix(in srgb, var(--c-nav-bg) 52%, transparent);
  position: absolute;
  inset: 0;
}
.md__panel {
  scrollbar-width: none;
  border-radius: 0 var(--r-xl) var(--r-xl) 0;
  background: var(--c-surface);
  width: 84%;
  box-shadow: var(--shadow-sheet);
  flex-direction: column;
  padding: 58px 16px 24px;
  display: flex;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  overflow: hidden auto;
}
.md__panel > :deep(*),
.md__plan > :deep(*) {
  flex: none;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.md__status :deep(.status__icons) {
  visibility: hidden;
}
.md__status {
  width: 100%;
  position: absolute;
  top: 0;
  left: 0;
}
.md__who {
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  display: flex;
}
.md__avatar {
  background: var(--c-primary-soft);
  width: 46px;
  height: 46px;
  color: var(--c-primary);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.md__name {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.md__name b {
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.md__name span {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.md__label {
  color: var(--c-text-3);
  margin: 16px 4px 6px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.md__current {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-pressed);
  text-align: left;
  cursor: pointer;
  align-items: center;
  gap: 14px;
  width: 100%;
  margin-bottom: 4px;
  /* 11px + the card's 1px border: the icon and the text line up with the rows below (12px inset, 24px icon, 14px gap) */
  padding: 12px 11px;
  display: flex;
}
.md__current-icon {
  width: 24px;
  height: 24px;
  color: var(--c-primary);
  flex: none;
  /* on the centre line of the title, like the icons of the menu rows below */
  align-self: flex-start;
  margin-top: calc((var(--ts-headline-lh) - 24px) / 2);
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.md__current-text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.md__current-text b {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.md__current-text span {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.md__item {
  border-radius: var(--r-control);
  text-align: left;
  width: 100%;
  min-height: 46px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  grid-template-columns: 24px 1fr;
  align-items: center;
  gap: 2px 14px;
  padding: 6px 12px;
  display: grid;
}
.md__item:active {
  background: var(--c-surface-2);
}
.md__item :deep(svg) {
  color: var(--c-text-2);
}
.md__item span {
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.md__item small {
  color: var(--c-text-3);
  grid-column: 2;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.md__rule {
  background: var(--c-line);
  height: 1px;
  margin: 6px 12px;
}
.md__plan {
  padding: var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface-2);
  flex-direction: column;
  gap: 12px;
  margin-top: auto;
  display: flex;
}
.md__plan-text {
  flex-direction: column;
  gap: 2px;
  display: flex;
}
.md__plan-text b {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.md__plan-text span {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
</style>
