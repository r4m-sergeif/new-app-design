<script setup lang="ts">
import { computed, ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormGroup from '@/components/ui/FormGroup.vue'
import FormRow from '@/components/ui/FormRow.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import Switch from '@/components/ui/Switch.vue'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import Radio from '@/components/ui/Radio.vue'
import DestinationScreen from '@/components/next/stop/DestinationScreen.vue'

interface NavApp {
  id: string
  label: string
  hint: string
  icon: string
  /** Logo tile background color. */
  bg: string
  /** Logo icon color. */
  ink: string
}

const props = withDefaults(
  defineProps<{
    index?: number
  }>(),
  {
    index: 3,
  },
)
const navApps: NavApp[] = [
  {
    id: `r4m`,
    label: `Route4Me Navigation`,
    hint: `Recommended for routes`,
    icon: `navigate`,
    bg: `var(--c-primary)`,
    ink: `#ffffff`,
  },
  {
    id: `google`,
    label: `Google Maps`,
    hint: `Opens in Google Maps`,
    icon: `pin`,
    bg: `#ffffff`,
    ink: `#e04f4f`,
  },
  {
    id: `uber`,
    label: `Uber`,
    hint: `Opens the Uber driver app`,
    icon: `route`,
    bg: `#000000`,
    ink: `#ffffff`,
  },
  {
    id: `waze`,
    label: `Waze`,
    hint: `Live traffic from drivers`,
    icon: `navigate`,
    bg: `#33ccff`,
    ink: `#ffffff`,
  },
  {
    id: `here`,
    label: `HERE WeGo`,
    hint: `Works offline`,
    icon: `map`,
    bg: `#0f1621`,
    ink: `#48dad0`,
  },
  {
    id: `copilot`,
    label: `CoPilot GPS`,
    hint: `Truck-safe routes`,
    icon: `route`,
    bg: `#2a9d4a`,
    ink: `#ffffff`,
  },
]
const destination = computed(() => demoDestinations[props.index] ?? demoDestinations[0])
const selectedAppId = ref(`r4m`)
const rememberChoice = ref(true)
const sheetOpen = ref(true)
const selectedApp = computed<NavApp>(() => navApps.find((app) => app.id === selectedAppId.value) ?? navApps[0])
</script>

<template>
  <NextScope>
    <DestinationScreen :index="index" @navigate="sheetOpen = true" />
    <ModalSheet v-if="sheetOpen" title="Navigate With" :subtitle="`To ${destination.street}, ${destination.city}`" @close="sheetOpen = false">
      <template #footer>
        <AppButton icon="navigate" block @click="sheetOpen = false">{{ selectedApp.id === `r4m` ? `Start Navigation` : `Open ${selectedApp.label}` }}</AppButton>
      </template>
      <template #default>
        <div class="apps" role="radiogroup" aria-label="Navigation app">
          <button
            v-for="app in navApps"
            :key="app.id"
            class="app"
            :class="{ 'app--on': selectedAppId === app.id }"
            type="button"
            role="radio"
            :aria-checked="selectedAppId === app.id"
            @click="selectedAppId = app.id"
          >
            <span class="app__logo" :style="{ background: app.bg, color: app.ink }">
              <Icon :name="app.icon" :size="20" />
            </span>
            <span class="app__text">
              <span class="app__label">{{ app.label }}</span>
              <span class="app__hint" :class="{ 'app__hint--good': app.id === `r4m` }">{{ app.hint }}</span>
            </span>
            <Radio :checked="selectedAppId === app.id" />
          </button>
        </div>
        <FormGroup class="remember-group">
          <FormRow label="Remember my choice" hint="Skip this step next time. Change it in Settings.">
            <Switch v-model="rememberChoice" label="Remember my choice" />
          </FormRow>
        </FormGroup>
      </template>
    </ModalSheet>
  </NextScope>
</template>

<style scoped>
.apps {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}
.app {
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 14px;
  width: 100%;
  min-height: 60px;
  padding: 8px 16px;
  display: flex;
}
.app + .app {
  border-top: 1px solid var(--c-line);
}
.app--on {
  background: color-mix(in srgb, var(--c-primary-soft) 60%, transparent);
}
.app__logo {
  border-radius: var(--r-md);
  flex: none;
  justify-content: center;
  align-items: center;
  width: 40px;
  height: 40px;
  display: inline-flex;
  box-shadow: inset 0 0 0 1px #1e2b4814;
}
.app__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.app__label {
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.app__hint {
  color: var(--c-text-3);
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.app__hint--good {
  color: color-mix(in srgb, var(--c-success) 68%, #000);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.remember-group {
  margin-top: 16px;
}
</style>

<style>
.r4m-next.t-next .apps .app__hint--good {
  color: var(--c-text-2);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.r4m-next.t-next .apps .app--on {
  background: 0 0;
}
</style>
