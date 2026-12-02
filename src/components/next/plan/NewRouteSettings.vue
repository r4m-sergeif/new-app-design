<script setup lang="ts">
import { ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormGroup from '@/components/ui/FormGroup.vue'
import FormRow from '@/components/ui/FormRow.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoRoute } from '@/modules/data/demo-route'
import ScreenHeader from '@/components/ui/ScreenHeader.vue'
import Switch from '@/components/ui/Switch.vue'
import TextField from '@/components/ui/TextField.vue'
import {
  newRouteSettingsBodyProps,
  newRouteSettingsPillProps,
  newRouteSettingsPillsProps,
  newRouteSettingsRootProps,
} from '@/modules/vnode-props/new-route-settings'

interface RouteEndOption {
  value: string
  label: string
}

const props = withDefaults(
  defineProps<{
    mode?: 'new' | 'edit'
  }>(),
  {
    mode: `new`,
  },
)
const isEdit = props.mode === `edit`
const routeEndOptions: RouteEndOption[] = [
  {
    value: `anywhere`,
    label: `End Anywhere`,
  },
  {
    value: `round`,
    label: `Round Trip`,
  },
  {
    value: `lock`,
    label: `Lock Last Destination`,
  },
]
const routeName = ref(isEdit ? demoRoute.name : `New Route`)
const optimizationEnabled = ref(true)
const routeEnd = ref(`anywhere`)
const splitRoutes = ref(false)
</script>

<template>
  <NextScope>
    <div v-bind="newRouteSettingsRootProps">
      <StatusBar />
      <ScreenHeader
        v-if="isEdit"
        back="Edit Route"
        title="Route Settings"
        :subtitle="`${demoRoute.short} · 15 destinations`"
      />
      <ScreenHeader
        v-else
        back="My Routes"
        title="New Route"
        subtitle="Set up the basics, then add destinations"
      />
      <div v-bind="newRouteSettingsBodyProps">
        <TextField
          v-model="routeName"
          label="Route Name"
          placeholder="Give the route a name"
        />
        <FormGroup>
          <FormRow label="Starts">
            <span v-bind="newRouteSettingsPillsProps">
              <button class="pill" type="button">Thu, Nov 12</button>
              <button v-bind="newRouteSettingsPillProps">{{ isEdit ? demoRoute.start : `6:13 PM` }}</button>
            </span>
          </FormRow>
        </FormGroup>
        <FormGroup title="Optimization">
          <FormRow label="Enable Optimization" hint="Reorder destinations to minimize travel time">
            <Switch v-model="optimizationEnabled" label="Enable Optimization" />
          </FormRow>
          <div class="end" :class="{ 'end--off': !optimizationEnabled }">
            <span class="end__label">Route End</span>
            <label class="end__row">
              <span class="end__rl">Route End</span>
              <span class="end__rv">{{ routeEndOptions.find(option => option.value === routeEnd).label }}</span>
              <Icon name="chevron-right" :size="20" />
              <select
                class="end__select"
                aria-label="Route End"
                :disabled="!optimizationEnabled"
                @change="routeEnd = ($event.target as HTMLSelectElement).value"
              >
                <option v-for="option in routeEndOptions" :key="option.value" :value="option.value" :selected="option.value === routeEnd">{{ option.label }}</option>
              </select>
            </label>
          </div>
        </FormGroup>
        <FormGroup :footer="optimizationEnabled ? `The system may divide the route into two or more smaller routes.` : `Turn on optimization to split the route.`">
          <FormRow label="Split into Multiple Routes" :disabled="!optimizationEnabled">
            <Switch
              :model-value="splitRoutes && optimizationEnabled"
              label="Split into Multiple Routes"
              :disabled="!optimizationEnabled"
              @update:modelValue="splitRoutes = $event"
            />
          </FormRow>
        </FormGroup>
      </div>
      <footer class="settings__footer">
        <AppButton block :disabled="!routeName.trim()">{{ isEdit ? `Save` : `Create Route` }}</AppButton>
      </footer>
    </div>
  </NextScope>
</template>

<style scoped>
.settings {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.settings__body {
  gap: var(--sp-section);
  min-height: 0;
  padding: 24px var(--sp-gutter) 120px;
  scrollbar-width: none;
  flex-direction: column;
  flex: 1;
  display: flex;
  overflow-y: auto;
}
.pills {
  flex: none;
  gap: 6px;
  display: flex;
}
.pill {
  width: 116px;
  height: 44px;
  font-variant-numeric: proportional-nums;
  color: var(--c-text-1);
  cursor: pointer;
  background: #7676801f;
  border: none;
  border-radius: 8px;
  padding: 0 8px;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.pill:active {
  color: var(--c-primary);
}
.end {
  flex-direction: column;
  gap: 10px;
  padding: 12px 16px 16px;
  transition: opacity 0.15s;
  display: flex;
  position: relative;
}
.end:before {
  content: '';
  background: var(--c-line);
  height: 1px;
  position: absolute;
  top: 0;
  left: 16px;
  right: 0;
}
.end--off {
  opacity: 0.45;
  pointer-events: none;
}
.chips {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
  display: grid;
}
.chip:last-child:nth-child(odd) {
  grid-column: 1/-1;
}
.chip {
  border: 1px solid var(--c-line-strong);
  border-radius: var(--r-control);
  background: var(--c-surface);
  height: 44px;
  font-family: var(--font);
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  cursor: pointer;
  padding: 0 16px;
}
.chip--on {
  border-color: var(--c-primary);
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.end__label {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  font-weight: 500;
}
.settings__footer {
  padding: 30px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 36%);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>
