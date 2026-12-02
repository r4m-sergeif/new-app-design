<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import ScreenHeader from '@/components/ui/ScreenHeader.vue'
import TextField from '@/components/ui/TextField.vue'
import MapView from '@/components/shared/MapView.vue'
import SearchField from '@/components/ui/SearchField.vue'
import FieldStack from '@/components/ui/FieldStack.vue'
import type { DestinationStatus } from '@/modules/stores/driver-session'

interface PlaceSuggestion {
  title: string
  line: string
}

const props = withDefaults(
  defineProps<{
    step?: string
  }>(),
  {
    step: `empty`,
  },
)
const query = ref<string>(props.step === `search` || props.step === `picked` ? `350 5th Ave` : ``)
const placeName = ref(`Empire Office`)
const firstName = ref(``)
const lastName = ref(``)
const phone = ref(``)
const email = ref(``)
const group = ref(``)
const suggestions: PlaceSuggestion[] = [
  {
    title: `Empire State Building`,
    line: `350 5th Ave, New York, NY 10118`,
  },
  {
    title: `350 5th Ave`,
    line: `Brooklyn, NY 11215`,
  },
  {
    title: `350 5th Ave S`,
    line: `Naples, FL 34102`,
  },
]
const statuses: DestinationStatus[] = demoDestinations.map(() => `pending`)
</script>

<template>
  <NextScope>
    <div v-if="step === `empty`" class="lc">
      <StatusBar />
      <ScreenHeader back="Menu" title="Locations" subtitle="Customers and places you visit often" />
      <div class="lc__pad">
        <SearchField v-model="query" placeholder="Search locations" />
      </div>
      <div class="lc__empty">
        <span class="lc__empty-icon">
          <Icon name="pin" :size="28" />
        </span>
        <b>No saved locations yet</b>
        <span>Save customers once and add them to any route in a tap, with contacts and notes attached.</span>
        <div class="lc__empty-actions">
          <AppButton icon="plus" block>Add Location</AppButton>
          <AppButton variant="secondary" icon="map" block>Show on Map</AppButton>
        </div>
      </div>
      <div class="lc__pad lc__bottom">
        <div class="lc__plan">
          <Icon name="lock" :size="18" class="lc__plan-icon" />
          <span class="lc__plan-text">
            <b>Needs Unlimited plan</b>
            <span>Mobile Free can't save or sync locations.</span>
          </span>
          <AppButton size="small">Upgrade</AppButton>
        </div>
      </div>
    </div>
    <div v-else-if="step === `form`" class="lc">
      <StatusBar />
      <ScreenHeader back="Map" title="Location Details" />
      <div class="lc__form">
        <div class="lc__addr">
          <span class="lc__addr-icon">
            <Icon name="pin" :size="18" />
          </span>
          <span>
            <b>Empire State Building</b>
            <small>350 5th Ave, New York, NY</small>
          </span>
          <button class="lc__change" type="button">Change</button>
        </div>
        <FieldStack>
          <TextField
            v-model="placeName"
            label="Name"
            placeholder="How you call this place"
            icon="storefront"
          />
          <TextField
            v-model="firstName"
            label="First Name"
            placeholder="Contact"
            icon="user"
          />
          <TextField
            v-model="lastName"
            label="Last Name"
            placeholder="Optional"
            icon="user"
          />
          <TextField
            v-model="phone"
            label="Phone"
            placeholder="+1 (555) 000-0000"
            icon="phone"
            type="tel"
          />
          <TextField
            v-model="email"
            label="Email"
            placeholder="For ETA notifications"
            icon="share"
            type="email"
          />
          <TextField
            v-model="group"
            label="Group"
            placeholder="e.g. Downtown, VIP"
            icon="users"
          />
        </FieldStack>
      </div>
      <footer class="lc__foot">
        <AppButton block icon="check">Save Location</AppButton>
      </footer>
    </div>
    <div v-else class="lc lc--map">
      <MapView class="lc__map" :statuses="statuses" bare :pad="60" />
      <StatusBar />
      <header class="lc__float">
        <IconButton icon="chevron-left" label="Back" float />
        <SearchField
          v-model="query"
          class="lc__search"
          :placeholder="step === `map` ? `Search saved locations` : `Search address or place`"
        />
      </header>
      <div v-if="step === `search`" class="lc__suggest">
        <button v-for="suggestion in suggestions" :key="suggestion.line" class="lc__sug" type="button">
          <Icon name="pin" :size="18" />
          <span>
            <b>{{ suggestion.title }}</b>
            <small>{{ suggestion.line }}</small>
          </span>
        </button>
      </div>
      <span v-if="step === `pick` || step === `picked`" class="lc__pin">
        <Icon name="pin" :size="40" />
      </span>
      <section v-if="step === `pick`" class="lc__card">
        <p class="lc__cap">Pin location · move the map to adjust</p>
        <b class="lc__name">Madison Ave & E 38th St</b>
        <span class="lc__line">New York, NY 10016</span>
        <AppButton block icon="pin">Use This Spot</AppButton>
      </section>
      <section v-if="step === `picked`" class="lc__card">
        <p class="lc__cap">Selected place</p>
        <b class="lc__name">Empire State Building</b>
        <span class="lc__line">350 5th Ave, New York, NY 10118</span>
        <AppButton block>Use This Address</AppButton>
      </section>
      <div v-if="step === `map`" class="lc__ctrls">
        <IconButton icon="locate" label="My location" float />
        <div class="lc__zoom">
          <button class="lc__zbtn" type="button" aria-label="Zoom in">
            <Icon name="plus" :size="20" />
          </button>
          <button class="lc__zbtn" type="button" aria-label="Zoom out">
            <Icon name="minus" :size="20" />
          </button>
        </div>
      </div>
      <section v-if="step === `map`" class="lc__card">
        <b class="lc__name">No locations on the map</b>
        <span class="lc__line">Saved locations appear here as pins so you can add nearby customers to a route.</span>
        <AppButton block icon="plus">Add Location</AppButton>
      </section>
    </div>
  </NextScope>
</template>

<style scoped>
.lc {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.lc__pad {
  padding: 16px var(--sp-gutter) 0;
}
.lc__bottom {
  margin-top: auto;
  padding-bottom: 34px;
}
.lc__empty {
  text-align: center;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 70px 30px 0;
  display: flex;
}
.lc__empty-icon {
  background: var(--c-primary-soft);
  width: 64px;
  height: 64px;
  color: var(--c-primary);
  border-radius: 22px;
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
  display: inline-flex;
}
.lc__empty b {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
}
.lc__empty > span {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
}
.lc__empty-actions {
  flex-direction: column;
  align-self: stretch;
  gap: 10px;
  margin-top: 16px;
  display: flex;
}
.lc__form {
  padding: 20px var(--sp-gutter) 120px;
  flex-direction: column;
  gap: 12px;
  display: flex;
  overflow-y: auto;
}
.lc__addr {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  display: flex;
}
.lc__addr-icon {
  color: var(--c-pin);
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.lc__addr > span:nth-child(2) {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.lc__addr b {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
}
.lc__addr small {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--c-text-2);
}
.lc__change {
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
}
.lc__foot {
  padding: 24px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 36%);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.lc--map {
  background: var(--c-map-land);
}
.lc__map {
  position: absolute;
  inset: 0;
}
.lc__ctrls {
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
  top: 320px;
  right: 12px;
}
.lc__zoom {
  border-radius: var(--r-float);
  background: var(--c-surface);
  box-shadow: var(--shadow-float);
  flex-direction: column;
  display: flex;
  overflow: hidden;
}
.lc__zbtn {
  background: var(--c-surface);
  width: 44px;
  height: 44px;
  color: var(--c-text-1);
  cursor: pointer;
  border: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.lc__zbtn + .lc__zbtn {
  border-top: 1px solid var(--c-line);
}
.lc__float {
  align-items: center;
  gap: 10px;
  display: flex;
  position: absolute;
  top: 54px;
  left: 12px;
  right: 12px;
}
.lc__search {
  box-shadow: var(--shadow-float);
  flex: 1;
}
.lc__suggest {
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-float);
  position: absolute;
  top: 112px;
  left: 12px;
  right: 12px;
  overflow: hidden;
}
.lc__sug {
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  display: flex;
}
.lc__sug + .lc__sug {
  border-top: 1px solid var(--c-line);
}
.lc__sug :deep(svg) {
  color: var(--c-text-3);
  flex: none;
}
.lc__sug span {
  flex-direction: column;
  display: flex;
}
.lc__sug b {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
}
.lc__sug small {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
}
.lc__pin {
  color: var(--c-pin);
  filter: drop-shadow(0 6px 8px #0000004d);
  position: absolute;
  top: 42%;
  left: 50%;
  transform: translate(-50%, -100%);
}
.lc__hint {
  background: var(--c-nav-bg);
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-nav-ink);
  white-space: nowrap;
  box-shadow: var(--shadow-float);
  border-radius: 999px;
  padding: 10px 16px;
  position: absolute;
  bottom: 60px;
  left: 50%;
  transform: translate(-50%);
}
.lc__card {
  padding: 22px var(--sp-gutter) 34px;
  border-radius: var(--r-sheet) var(--r-sheet) 0 0;
  background: var(--c-surface);
  box-shadow: var(--shadow-sheet);
  flex-direction: column;
  gap: 4px;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.lc__plan {
  border-radius: var(--r-card);
  background: var(--c-primary-soft);
  align-items: center;
  gap: 12px;
  padding: 12px 12px 12px 16px;
  display: flex;
}
.lc__plan-icon {
  color: var(--c-primary);
  flex: none;
}
.lc__plan-text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.lc__plan-text b {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
}
.lc__plan-text span {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--c-text-2);
}
.lc__cap {
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-3);
  margin: 0;
}
.lc__name {
  font-size: var(--fs-headline);
  line-height: var(--lh-headline);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
}
.lc__line {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin-bottom: 14px;
}
.lc__form > :deep(*) {
  flex-shrink: 0;
}
</style>
