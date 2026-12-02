<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import { currentDriver, demoDepot } from '@/modules/data/demo-route'
import { createMapProjection } from '@/modules/utils/map-projection-and-time'
import DlaShell from '@/components/concepts/daylight/DlaShell.vue'
import type { DlaShellMap, DlaShellWash, IconLabel } from '@/types/daylight'

interface HelpOption extends IconLabel {
  hint: string
  lead?: boolean
}

interface ChatMenuItem extends IconLabel {
  danger?: boolean
}

const props = defineProps<{
  screen?: 'places' | 'search' | 'list' | 'picked' | 'form' | 'help' | 'chat' | 'chatmenu' | 'feedback' | 'thanks'
}>()
const mapOptions = computed<DlaShellMap>(() => {
  const screen = props.screen
  return screen === `places` || screen === `search` || screen === `list`
    ? {
        bare: true,
        insetTop: 110,
        insetBottom: 260,
        pad: 20,
      }
    : screen === `picked`
      ? {
          bare: true,
          focus: [
            demoDepot,
            {
              x: demoDepot.x + 50,
              y: demoDepot.y - 60,
            },
            {
              x: demoDepot.x - 50,
              y: demoDepot.y + 60,
            },
          ],
          insetTop: 110,
          insetBottom: 260,
          pad: 30,
        }
      : screen === `form`
        ? {
            bare: true,
            focus: [
              demoDepot,
              {
                x: demoDepot.x + 30,
                y: demoDepot.y - 30,
              },
              {
                x: demoDepot.x - 30,
                y: demoDepot.y + 30,
              },
            ],
            insetTop: 100,
            insetBottom: 470,
            pad: 10,
          }
        : {}
})
const wash = computed<DlaShellWash>(() =>
  [`chat`, `chatmenu`, `feedback`, `thanks`, `list`].includes(props.screen) ? `strong` : `soft`,
)
const isChat = computed(() => props.screen === `chat` || props.screen === `chatmenu`)
/** Where the depot (the place being added) lands on screen. */
const pinPoint = computed(() => {
  const options = mapOptions.value
  return options
    ? createMapProjection({
        pad: options.pad ?? 40,
        insetTop: options.insetTop,
        insetBottom: options.insetBottom,
        focus: options.focus,
      })(demoDepot)
    : {
        x: 0,
        y: 0,
      }
})
const helpOptions: HelpOption[] = [
  {
    icon: `search`,
    label: `Find an Answer`,
    hint: `Search the knowledge base`,
  },
  {
    icon: `message`,
    label: `Live Chat`,
    hint: `Chat with a routing expert now`,
    lead: true,
  },
  {
    icon: `phone`,
    label: `Call Us`,
    hint: `Speak with our team`,
  },
  {
    icon: `share`,
    label: `Send an Email`,
    hint: `We reply by email`,
  },
]
const placeFields = [`Alias`, `First Name`, `Last Name`, `Phone`, `Email`, `Group`]
const chatMenuItems: ChatMenuItem[] = [
  {
    icon: `volume`,
    label: `Mute Sounds`,
  },
  {
    icon: `share`,
    label: `Email Transcript`,
  },
  {
    icon: `star`,
    label: `Rate This Chat`,
  },
  {
    icon: `close`,
    label: `End Chat`,
    danger: true,
  },
]
</script>

<template>
  <DlaShell :time="screen === `help` ? `9:50` : `7:35`" :map="mapOptions" :wash="wash">
    <template v-if="screen === `places`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="q dla-gl">
          <Icon name="search" :size="18" />
          <span class="ph">Search places</span>
        </span>
      </header>
      <div class="ctrl">
        <button class="dla-round dla-gl" type="button" aria-label="Places list">
          <Icon name="list" :size="20" />
        </button>
        <button class="dla-round dla-gl" type="button" aria-label="My location">
          <Icon name="locate" :size="20" />
        </button>
        <span class="zoom dla-gl">
          <button type="button" aria-label="Zoom in">
            <Icon name="plus" :size="20" />
          </button>
          <button type="button" aria-label="Zoom out">
            <Icon name="minus" :size="20" />
          </button>
        </span>
      </div>
      <section class="dla-card dla-card--bottom dla-gl">
        <span class="badge">
          <Icon name="pin" :size="24" />
        </span>
        <h1 class="dla-h2">No saved places yet</h1>
        <p class="dla-sub">Places you add appear on this map and in new routes.</p>
        <div class="dla-row">
          <button class="dla-ghost dla-gl dla-grow" type="button"><Icon name="star" :size="18" /> Upgrade</button>
          <AppButton class="dla-grow" icon="plus">Add Place</AppButton>
        </div>
      </section>
    </template>
    <template v-if="screen === `list`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="q dla-gl">
          <Icon name="search" :size="18" />
          <span class="ph">Search places by name</span>
        </span>
      </header>
      <section class="dla-card dla-card--top dla-gl plist">
        <div class="plist__empty">
          <span class="badge">
            <Icon name="pin" :size="24" />
          </span>
          <h1 class="dla-h2">No saved places yet</h1>
          <p class="dla-sub">Places you add appear in this list, on the map and in new routes.</p>
        </div>
        <div class="dla-row plist__foot">
          <button class="dla-ghost dla-gl dla-grow" type="button"><Icon name="map" :size="18" /> Map</button>
          <AppButton class="dla-grow" icon="plus">Add Place</AppButton>
        </div>
      </section>
    </template>
    <template v-if="screen === `search`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="q dla-gl">
          <Icon name="search" :size="18" />
          <span class="q__text">350 5th Ave<i class="dla-caret"></i></span>
          <button class="q__clear" type="button" aria-label="Clear query">
            <Icon name="close" :size="16" />
          </button>
        </span>
      </header>
      <section class="dla-card dla-card--top dla-gl sug">
        <button class="dla-item" type="button">
          <Icon name="pin" :size="20" />
          <span class="dla-item__text">
            <b>Empire State Building</b>
            <small>350 5th Ave, New York, NY 10118</small>
          </span>
          <Icon name="plus" :size="18" class="dla-item__chev" />
        </button>
      </section>
      <p class="hint dla-gl">Or long-press the map to drop a pin</p>
    </template>
    <template v-if="screen === `picked`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="q dla-gl">
          <Icon name="search" :size="18" />
          <span class="q__text">350 5th Ave</span>
          <button class="q__clear" type="button" aria-label="Clear query">
            <Icon name="close" :size="16" />
          </button>
        </span>
      </header>
      <div class="drop" :style="{ left: `${pinPoint.x}px`, top: `${pinPoint.y}px` }">
        <span class="drop__pin">
          <Icon name="pin" :size="22" />
        </span>
        <span class="drop__label dla-gl">
          <small>New place</small>
          <b>Empire State Building</b>
        </span>
      </div>
      <section class="dla-card dla-card--bottom dla-gl">
        <p class="dla-cap">Drag the map to adjust</p>
        <h1 class="dla-h2">350 5th Ave</h1>
        <p class="dla-sub">New York, NY 10118</p>
        <div class="dla-row">
          <button class="dla-ghost dla-gl dla-grow" type="button"><Icon name="search" :size="18" /> Search</button>
          <AppButton class="dla-grow" icon="check">Use Spot</AppButton>
        </div>
      </section>
    </template>
    <template v-if="screen === `form`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>New place</b>
          <small>Empire State Building</small>
        </span>
        <button class="dla-round save" type="button" aria-label="Save">
          <Icon name="check" :size="22" :stroke="2.6" />
        </button>
      </header>
      <span class="dla-ring" :style="{ left: `${pinPoint.x}px`, top: `${pinPoint.y}px` }"></span>
      <section class="dla-card form dla-gl">
        <div class="addr">
          <Icon name="pin" :size="20" />
          <span class="dla-item__text">
            <b>350 5th Ave</b>
            <small>Empire State Building, New York, NY 10118</small>
          </span>
        </div>
        <div class="grid">
          <div
            v-for="(field, index) in placeFields"
            :key="field"
            class="dla-field"
            :class="{ 'dla-field--focus': index === 0, wide: field !== `First Name` && field !== `Last Name` }"
          >
            <span class="dla-field__text">
              <small>{{ field }}</small>
              <span v-if="index === 0">Front desk<i class="dla-caret"></i></span>
              <span v-else class="ph">{{ field === `Group` ? `None` : `Optional` }}</span>
            </span>
            <Icon v-if="field === `Group`" name="chevron-down" :size="16" />
          </div>
        </div>
      </section>
    </template>
    <section v-if="screen === `help`" class="dla-card dla-card--bottom dla-gl">
      <div class="head">
        <span class="head__text">
          <span class="dla-cap">We answer around the clock</span>
          <b class="dla-h2">Help</b>
        </span>
        <button class="dla-round dla-gl" type="button" aria-label="Close">
          <Icon name="close" :size="20" />
        </button>
      </div>
      <div class="dla-group gap">
        <button
          v-for="option in helpOptions"
          :key="option.label"
          class="dla-item"
          :class="{ 'dla-item--lead': option.lead }"
          type="button"
        >
          <Icon :name="option.icon" :size="20" />
          <span class="dla-item__text">
            <b>{{ option.label }}</b>
            <small>{{ option.hint }}</small>
          </span>
          <Icon name="chevron-right" :size="16" class="dla-item__chev" />
        </button>
      </div>
      <p class="ver">Version 5.8 (28265)</p>
    </section>
    <template v-if="isChat">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <button
          class="dla-round dla-gl"
          :class="{ 'opt--on': screen === `chatmenu` }"
          type="button"
          aria-label="Chat options"
        >
          <Icon name="more" :size="20" />
        </button>
        <span class="agent dla-gl">
          <span class="agent__ava">JV<i></i></span>
          <span class="dla-item__text">
            <b>Javier</b>
            <small>Online</small>
          </span>
        </span>
        <button class="dla-round dla-gl" type="button" aria-label="Minimize chat">
          <Icon name="minus" :size="20" />
        </button>
      </header>
      <p class="bubble dla-gl">Welcome to Route4Me Live Chat! Tell us who you are and we'll connect you.</p>
      <section v-if="screen === `chatmenu`" class="dla-card pop dla-gl">
        <button v-for="item in chatMenuItems" :key="item.label" class="dla-item" :class="{ danger: item.danger }" type="button">
          <Icon :name="item.icon" :size="20" />
          <span class="dla-item__text">
            <b>{{ item.label }}</b>
          </span>
        </button>
      </section>
      <section class="dla-card dla-card--bottom dla-gl">
        <div class="dla-field">
          <span class="dla-field__text">
            <small>Name *</small>
            <span>{{ currentDriver.name }}</span>
          </span>
        </div>
        <div class="dla-field dla-field--focus">
          <span class="dla-field__text">
            <small>Email you sign in with *</small>
            <span>joe.hart@citycourier.com<i class="dla-caret"></i></span>
          </span>
        </div>
        <AppButton class="cta" block icon="message">Start the Chat</AppButton>
        <p class="ver">Powered by Text</p>
      </section>
    </template>
    <template v-if="screen === `feedback`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Share Feedback</b>
          <small>Goes to the Route4Me team</small>
        </span>
      </header>
      <section class="dla-card dla-card--bottom dla-gl">
        <h1 class="dla-h2">How do you use the Route4Me app?</h1>
        <div class="area">
          <span class="area__text">I plan my own route every morning, then drive with in-app navigation and take a photo at each destination<i class="dla-caret"></i></span>
          <small>Routing, navigation, deliveries, tracking, dispatch</small>
        </div>
        <AppButton class="cta" block>Submit</AppButton>
      </section>
    </template>
    <template v-if="screen === `thanks`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Share Feedback</b>
          <small>Sent 7:36 AM</small>
        </span>
      </header>
      <section class="dla-card dla-card--bottom dla-gl thanks">
        <span class="badge badge--ok">
          <Icon name="check" :size="28" :stroke="3" />
        </span>
        <h1 class="dla-h1">Thank you!</h1>
        <p class="dla-sub">We've received your response and are processing it.</p>
        <AppButton class="cta" block>Back to Map</AppButton>
      </section>
    </template>
  </DlaShell>
</template>

<style scoped>
.q {
  border-radius: 999px;
  flex: 1;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 4px 0 16px;
  display: flex;
}
.q > svg {
  color: var(--c-text-3);
  flex: none;
}
.q .ph {
  font-size: var(--fs-body);
  color: var(--c-text-3);
}
.q__text {
  font-size: var(--fs-body);
  flex: 1;
  font-weight: 600;
}
.q__clear {
  width: 44px;
  height: 44px;
  color: var(--c-text-1);
  cursor: pointer;
  background: #14213d14;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.ctrl {
  z-index: 5;
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
  top: 300px;
  right: 12px;
}
.zoom {
  border-radius: 26px;
  flex-direction: column;
  width: 52px;
  display: flex;
  overflow: hidden;
}
.zoom button {
  height: 52px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.zoom button + button {
  border-top: 1px solid #14213d1a;
}
.badge {
  background: color-mix(in srgb, var(--c-pin) 14%, transparent);
  width: 52px;
  height: 52px;
  color: var(--c-pin);
  border-radius: 16px;
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
  display: inline-flex;
}
.badge--ok {
  background: var(--c-action);
  width: 64px;
  height: 64px;
  color: var(--c-on-action);
  border-radius: 50%;
}
.sug {
  padding: 6px;
}
.hint {
  z-index: 5;
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
  white-space: nowrap;
  border-radius: 999px;
  margin: 0;
  padding: 8px 14px;
  position: absolute;
  top: 200px;
  left: 50%;
  transform: translate(-50%);
}
.drop {
  z-index: 3;
  position: absolute;
}
.drop__pin {
  background: var(--c-pin);
  color: #fff;
  border: 3px solid #fff;
  border-radius: 50% 50% 50% 4px;
  justify-content: center;
  align-items: center;
  width: 44px;
  height: 44px;
  display: inline-flex;
  position: absolute;
  transform: translate(-50%, -100%) rotate(-45deg);
  box-shadow: 0 6px 16px #00000040;
}
.drop__pin :deep(svg) {
  transform: rotate(45deg);
}
.drop__label {
  white-space: nowrap;
  border-radius: 12px;
  flex-direction: column;
  padding: 6px 12px;
  display: flex;
  position: absolute;
  top: 12px;
  left: 0;
  transform: translate(-50%);
}
.drop__label small {
  font-size: 12px;
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.drop__label b {
  font-size: var(--fs-small);
}
.save {
  background: var(--c-action);
  color: var(--c-on-action);
  border: none;
  box-shadow: 0 8px 20px #14213d26;
}
.form {
  bottom: 16px;
}
.addr {
  align-items: center;
  gap: 12px;
  padding: 4px 4px 12px;
  display: flex;
}
.addr > svg {
  color: var(--c-pin);
  flex: none;
}
.grid {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  display: grid;
}
.grid .dla-field + .dla-field {
  margin-top: 0;
}
.grid .wide {
  grid-column: span 2;
}
.head {
  align-items: flex-start;
  gap: 10px;
  display: flex;
}
.head__text {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.gap {
  margin-top: 12px;
}
.dla-item--lead > svg:first-child {
  color: var(--c-success);
}
.ver {
  font-size: var(--fs-caption);
  text-align: center;
  color: var(--c-text-3);
  margin: 12px 0 0;
}
.agent {
  border-radius: 999px;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  height: 52px;
  padding: 0 14px 0 6px;
  display: flex;
}
.agent__ava {
  color: #fff;
  background: #6b7a99;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 40px;
  height: 40px;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
  position: relative;
}
.agent__ava i {
  background: var(--c-action);
  border: 2px solid #fff;
  border-radius: 50%;
  width: 12px;
  height: 12px;
  position: absolute;
  bottom: 0;
  right: 0;
}
.agent .dla-item__text b {
  font-size: var(--fs-body);
  line-height: 20px;
}
.plist {
  flex-direction: column;
  display: flex;
  bottom: 16px;
}
.plist__empty {
  text-align: center;
  flex-direction: column;
  flex: 1;
  justify-content: center;
  align-items: center;
  padding: 0 16px;
  display: flex;
}
.plist__foot {
  margin-top: auto;
  padding-top: 12px;
}
.pop {
  z-index: 6;
  border-radius: 20px;
  width: 240px;
  padding: 6px;
  top: 112px;
  left: 70px;
  right: auto;
}
.opt--on {
  box-shadow: 0 0 0 2px var(--c-primary);
}
.danger,
.danger :deep(svg) {
  color: var(--c-danger);
}
.bubble {
  z-index: 5;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  border-radius: 20px 20px 20px 6px;
  margin: 0;
  padding: 12px 16px;
  position: absolute;
  top: 124px;
  left: 12px;
  right: 64px;
}
.cta {
  margin-top: 16px;
}
.area {
  min-height: 180px;
  box-shadow:
    inset 0 0 0 2px var(--c-primary),
    0 0 0 3px color-mix(in srgb, var(--c-primary) 18%, transparent);
  background: #ffffffe0;
  border-radius: 16px;
  flex-direction: column;
  gap: 8px;
  margin-top: 16px;
  padding: 14px;
  display: flex;
}
.dla--night .area {
  background: #ffffff0f;
}
.area__text {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  flex: 1;
}
.area small {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
}
.thanks {
  text-align: center;
}
</style>
