<script setup lang="ts">
import { onMounted, ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormGroup from '@/components/ui/FormGroup.vue'
import FormRow from '@/components/ui/FormRow.vue'
import IconButton from '@/components/ui/IconButton.vue'
import Segmented from '@/components/ui/Segmented.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import ScreenHeader from '@/components/ui/ScreenHeader.vue'
import Switch from '@/components/ui/Switch.vue'

const props = withDefaults(
  defineProps<{
    /** `main`, `default` (route defaults) or anything else for the navigation page. */
    page?: string
    scrolled?: boolean
    appearance?: string
    optimization?: boolean
    traffic?: boolean
  }>(),
  {
    scrolled: false,
    appearance: `system`,
    optimization: true,
    traffic: false,
  },
)
const theme = ref<string>(props.appearance)
const units = ref(`imperial`)
const immersiveView = ref(true)
const simpleMarkers = ref(true)
const clustering = ref(true)
const optimize = ref<boolean>(props.optimization)
const liveTraffic = ref<boolean>(props.traffic)
const scrollBody = ref<HTMLElement>()
onMounted(() => {
  if (props.scrolled && scrollBody.value) scrollBody.value.scrollTop = scrollBody.value.scrollHeight
})
</script>

<template>
  <NextScope>
    <div class="sp">
      <StatusBar />
      <ScreenHeader
        v-if="page === `main`"
        :class="{ 'sp__head--scrolled': scrolled }"
        back="Menu"
        title="Settings"
      >
        <IconButton class="sp__help" icon="help" label="Help" />
      </ScreenHeader>
      <ScreenHeader
        v-else-if="page === 'default'"
        back="Settings"
        title="Route Defaults"
        subtitle="Applied to every new route you create"
      />
      <ScreenHeader v-else back="Settings" title="Navigation" subtitle="How turn-by-turn guidance behaves" />
      <div ref="scrollBody" class="sp__body">
        <template v-if="page === `main`">
          <section class="acct">
            <span class="acct__avatar">
              <Icon name="user" :size="22" />
            </span>
            <span class="acct__text">
              <b>Guest</b>
              <span>Mobile Free plan</span>
            </span>
            <AppButton size="small">Sign In</AppButton>
          </section>
          <FormGroup title="Appearance">
            <div class="sp__seg">
              <span class="row__label">Theme</span>
              <Segmented
                v-model="theme"
                :options="[{ value: `system`, label: `System` }, { value: `light`, label: `Light` }, { value: `dark`, label: `Dark` }]"
              />
            </div>
            <div class="sp__seg">
              <span class="row__label">Units</span>
              <Segmented
                v-model="units"
                :options="[{ value: `imperial`, label: `Miles` }, { value: `metric`, label: `Kilometers` }]"
              />
            </div>
            <FormRow label="Language" value="English" chevron />
          </FormGroup>
          <FormGroup
            title="Map"
            footer="Clustering groups nearby pins on routes with many destinations."
          >
            <FormRow label="Immersive Route View" hint="Street View cards for each destination">
              <Switch v-model="immersiveView" label="Immersive Route View" />
            </FormRow>
            <FormRow label="Map Type" value="Normal" chevron />
            <FormRow label="Simple Markers" hint="Circles instead of pins on routes over 100 destinations">
              <Switch v-model="simpleMarkers" label="Simple Markers" />
            </FormRow>
            <FormRow label="Marker Clustering">
              <Switch v-model="clustering" label="Marker Clustering" />
            </FormRow>
          </FormGroup>
          <FormGroup title="Defaults">
            <FormRow
              icon="route"
              label="Route Defaults"
              hint="Service time, optimization, route end"
              chevron
            />
            <FormRow icon="navigate" label="Navigation" hint="Route4Me Navigation · Continuous" chevron />
          </FormGroup>
          <p class="sp__version">Route4Me 5.8 (28265)</p>
        </template>
        <template v-else-if="page === 'default'">
          <FormGroup title="General">
            <FormRow label="Service Time" hint="Time at each new destination" value="0h 05m" chevron />
          </FormGroup>
          <FormGroup title="Optimization">
            <FormRow label="Optimize Routes" hint="Reorder to fit the route end">
              <Switch v-model="optimize" label="Optimize Routes" />
            </FormRow>
            <FormRow
              label="Route End"
              :hint="optimize ? undefined : `Order kept as added`"
              value="End Anywhere"
              chevron
              :disabled="!optimize"
            />
          </FormGroup>
          <FormGroup
            v-if="optimize"
            title="Multiple Routes"
            footer="Long routes may be split between several drivers to save time."
          >
            <FormRow icon="lock" label="Split into Multiple Routes" hint="Locked on Mobile Free">
              <Switch :model-value="false" label="Split into Multiple Routes" disabled />
            </FormRow>
          </FormGroup>
        </template>
        <template v-else>
          <FormGroup title="Guidance">
            <FormRow label="Navigation App" value="Route4Me" chevron />
            <FormRow label="Mode" value="Continuous" chevron />
          </FormGroup>
          <FormGroup title="Map & Display">
            <FormRow label="Live Traffic" hint="Real-time traffic on the map">
              <Switch v-model="liveTraffic" label="Live Traffic" />
            </FormRow>
            <FormRow label="Color Scheme" value="Auto" chevron />
            <FormRow label="Speed Limit" value="When speeding" chevron />
          </FormGroup>
        </template>
      </div>
    </div>
  </NextScope>
</template>

<style scoped>
.sp {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.sp__help {
  top: 52px;
  right: var(--sp-gutter);
  position: absolute;
}
.sp__head--scrolled {
  border-bottom: 1px solid var(--c-line);
  padding-bottom: 12px;
}
.sp__body {
  gap: var(--sp-section);
  min-height: 0;
  padding: 20px var(--sp-gutter) 60px;
  scrollbar-width: none;
  flex-direction: column;
  flex: 1;
  display: flex;
  overflow-y: auto;
}
.acct {
  padding: var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  align-items: center;
  gap: 12px;
  display: flex;
}
.acct__avatar {
  background: var(--c-primary-soft);
  width: 44px;
  height: 44px;
  color: var(--c-primary);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.acct__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.acct__text b {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.acct__text span {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.sp__seg {
  flex-direction: column;
  gap: 10px;
  padding: 12px 16px 14px;
  display: flex;
  position: relative;
}
.sp__seg + .sp__seg:before,
.sp__seg + :deep(.row:before) {
  content: '';
  background: var(--c-line);
  height: 1px;
  position: absolute;
  top: 0;
  left: 16px;
  right: 0;
}
.sp__seg .row__label {
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.sp__version {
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
.sp__body > :deep(*) {
  flex-shrink: 0;
}
</style>
