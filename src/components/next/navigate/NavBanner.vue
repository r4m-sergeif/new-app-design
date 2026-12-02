<script setup lang="ts">
import { designVariants } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    distance?: string
    street?: string
    then?: string
    /** Icon name of the maneuver. */
    turn?: string
  }>(),
  {
    turn: `turn-right`,
  },
)
</script>

<template>
  <div v-if="designVariants.navBanner === `board`" class="nb">
    <div class="nb__main">
      <span class="nb__turn">
        <Icon :name="turn" :size="52" :stroke="3" />
      </span>
      <div class="nb__text">
        <span class="nb__distance">{{ distance }}</span>
        <span class="nb__street">{{ street }}</span>
      </div>
    </div>
    <span v-if="then" class="nb__then">Then {{ then }}</span>
  </div>
  <div v-else-if="designVariants.navBanner === `tile`" class="mods">
    <div class="mods__main">
      <span class="mods__tile">
        <Icon :name="turn" :size="40" :stroke="2.6" />
      </span>
      <div class="mods__card">
        <span class="mods__distance">{{ distance }}</span>
        <span class="mods__street">{{ street }}</span>
      </div>
    </div>
    <span v-if="then" class="mods__then"><Icon name="chevron-down" :size="14" :stroke="2.6" />Then {{ then }}</span>
  </div>
  <div v-else class="banner">
    <Icon class="banner__turn" :name="turn" :size="40" :stroke="2.4" />
    <div class="banner__text">
      <span class="banner__distance">{{ distance }}</span>
      <span class="banner__street">{{ street }}</span>
    </div>
    <span v-if="then" class="banner__then">Then {{ then }}</span>
  </div>
</template>

<style scoped>
.banner {
  border-radius: var(--r-card);
  background: linear-gradient(90deg, #25814a 0%, #259753 100%);
  color: #fff;
  box-shadow: var(--shadow-float);
  align-items: center;
  gap: 16px;
  padding: 16px 20px;
  display: flex;
}
.banner__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.banner__distance {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: #ffffffd1;
  font-variant-numeric: tabular-nums;
}
.banner__street {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.banner__then {
  font-size: var(--fs-caption);
  color: #ffffffd1;
  flex: none;
  align-self: flex-end;
}
.mods {
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  display: flex;
}
.mods__main {
  align-self: stretch;
  gap: 6px;
  display: flex;
}
.mods__tile {
  border-radius: var(--r-card);
  background: var(--c-action);
  width: 76px;
  color: var(--c-on-action);
  box-shadow: var(--hx-shadow);
  flex: none;
  justify-content: center;
  align-items: center;
  display: flex;
}
.mods__card {
  border-radius: var(--r-card);
  background: var(--c-nav-bg);
  min-width: 0;
  color: var(--c-nav-ink);
  box-shadow: var(--hx-shadow);
  flex-direction: column;
  flex: 1;
  padding: 12px 16px;
  display: flex;
}
.mods__distance {
  font-size: var(--fs-display);
  line-height: var(--lh-display);
  font-weight: var(--fw-heavy);
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}
.mods__street {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  font-weight: var(--fw-strong);
  color: var(--hx-dark-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.mods__then {
  background: var(--c-nav-bg);
  height: 30px;
  box-shadow: var(--hx-shadow);
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-nav-ink);
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  margin-left: 82px;
  padding: 0 12px;
  display: inline-flex;
}
.mods__then :deep(.icon) {
  color: var(--hx-dark-accent);
}
.nb {
  background: var(--c-nav-bg);
  color: var(--c-nav-ink);
}
.nb__main {
  padding: 56px var(--sp-gutter) 16px;
  align-items: stretch;
  gap: 14px;
  display: flex;
}
.nb__turn {
  border-radius: var(--r-control);
  background: var(--c-action);
  width: 88px;
  height: 88px;
  color: var(--c-on-action);
  flex: none;
  justify-content: center;
  align-items: center;
  display: flex;
}
.nb__text {
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  display: flex;
}
.nb__distance {
  font-variant-numeric: tabular-nums;
  font-size: 54px;
  font-weight: 800;
  font-stretch: 70%;
  line-height: 52px;
}
.nb__street {
  font-size: var(--fs-headline);
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
  font-weight: 800;
  line-height: 26px;
  overflow: hidden;
}
.nb__then {
  padding: 10px var(--sp-gutter);
  font-size: var(--fs-caption);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--c-nav-ink-2);
  border-top: 1px solid #ffffff38;
  font-weight: 800;
  display: block;
}
</style>
