<script setup lang="ts">
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormGroup from '@/components/ui/FormGroup.vue'
import FormRow from '@/components/ui/FormRow.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import ScreenHeader from '@/components/ui/ScreenHeader.vue'

withDefaults(
  defineProps<{
    /** `tab` (bottom-tab root) or `hub` (pushed from the menu). */
    mode?: string
  }>(),
  {
    mode: `tab`,
  },
)
</script>

<template>
  <NextScope>
    <div class="ac">
      <StatusBar />
      <ScreenHeader v-if="mode === `hub`" back="Today" title="Account" />
      <header v-else class="ac__head">
        <IconButton icon="menu" label="Menu" />
        <h1 class="ac__title">You</h1>
      </header>
      <div class="ac__body">
        <section class="ac__who">
          <span class="ac__avatar">
            <Icon name="user" :size="26" />
          </span>
          <span class="ac__name">
            <b>Guest</b>
            <span>Sign in to sync routes, places and proof of delivery across devices.</span>
          </span>
        </section>
        <AppButton block icon="user">Sign In</AppButton>
        <FormGroup v-if="mode === `hub`" title="Work">
          <FormRow icon="calendar" label="My Routes" hint="Calendar and history" chevron />
        </FormGroup>
        <FormGroup title="App">
          <FormRow icon="layers" label="Settings" hint="Theme, map and navigation" chevron />
          <FormRow icon="shield" label="Help" hint="Guides, live chat, call us" chevron />
          <FormRow icon="note" label="Share Feedback" chevron />
        </FormGroup>
        <section class="ac__plan">
          <span class="ac__plan-top">
            <b>Mobile Free</b>
            <span class="ac__badge">Current plan</span>
          </span>
          <span class="ac__plan-text">Routes are removed after 7 days. Unlimited keeps your history and adds photo, signature and scan proof.</span>
          <AppButton block variant="secondary" icon="star">See Unlimited</AppButton>
        </section>
        <p class="ac__version">Route4Me 5.8 (28265)</p>
      </div>
    </div>
  </NextScope>
</template>

<style scoped>
.ac {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.ac__head {
  padding: 58px var(--sp-gutter) 0;
}
.ac__title {
  margin: 0;
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
.ac__body {
  gap: var(--sp-gap);
  min-height: 0;
  padding: 20px var(--sp-gutter) 40px;
  scrollbar-width: none;
  flex-direction: column;
  flex: 1;
  display: flex;
  overflow-y: auto;
}
.ac__who {
  align-items: center;
  gap: 14px;
  display: flex;
}
.ac__avatar {
  background: var(--c-primary-soft);
  width: 56px;
  height: 56px;
  color: var(--c-primary);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.ac__name {
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  display: flex;
}
.ac__name b {
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.ac__name span {
  color: var(--c-text-2);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.ac__plan {
  padding: var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  flex-direction: column;
  gap: 8px;
  display: flex;
}
.ac__plan-top {
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  display: flex;
}
.ac__plan-top b {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.ac__badge {
  background: var(--c-surface-2);
  color: var(--c-text-2);
  border-radius: 999px;
  padding: 2px 8px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.ac__plan-text {
  color: var(--c-text-2);
  margin-bottom: 4px;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.ac__version {
  text-align: center;
  color: var(--c-text-3);
  margin: 0;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.ac__body > .group {
  margin-top: 10px;
}
.ac__body > :deep(*),
.ac__plan > :deep(*) {
  flex: none;
}
</style>
