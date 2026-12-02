<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import MapView from '@/components/shared/MapView.vue'
import PuaFrame from '@/components/concepts/pulse/PuaFrame.vue'

interface HelpChannel {
  icon: string
  label: string
  hint: string
  primary?: boolean
}

interface ContactField {
  k: string
  v: string
}

defineProps<{
  screen?: string
}>()
const helpChannels: HelpChannel[] = [
  {
    icon: `message`,
    label: `Live chat`,
    hint: `Chat with a routing expert now`,
    primary: true,
  },
  {
    icon: `search`,
    label: `Find an answer`,
    hint: `Search the knowledge base`,
  },
  {
    icon: `phone`,
    label: `Call us`,
    hint: `Speak with support`,
  },
  {
    icon: `share`,
    label: `Send an email`,
    hint: `We reply by email`,
  },
]
const contactFields: ContactField[] = [
  {
    k: `Alias`,
    v: `Empire State Building`,
  },
  {
    k: `First name`,
    v: ``,
  },
  {
    k: `Last name`,
    v: ``,
  },
  {
    k: `Phone`,
    v: ``,
  },
  {
    k: `Email`,
    v: ``,
  },
]
</script>

<template>
  <PuaFrame time="9:50">
    <template v-if="screen === `loc`">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>Locations</b>
          <small>Saved contacts and addresses</small>
        </span>
        <button class="pua-icon" type="button" aria-label="Locations map">
          <Icon name="map" :size="20" />
        </button>
      </header>
      <div class="pua-field">
        <div class="pua-input pua-input--empty">
          <Icon name="search" :size="18" />
          <span>Search contacts</span>
        </div>
      </div>
      <section class="ph-empty">
        <span class="ph-badge">
          <Icon name="pin" :size="28" />
        </span>
        <b>No contacts yet</b>
        <p>No contacts found in your address book.</p>
      </section>
      <section class="pua-card ph-plan">
        <div class="pua-row">
          <Icon name="star" :size="20" />
          <span class="pua-row__b">
            <b>Mobile Free</b>
            <small>Upgrade to unlock more of Route4Me</small>
          </span>
          <button class="pua-ev__ghost" type="button">Upgrade</button>
        </div>
      </section>
      <div class="pua-cta">
        <div class="pua-pair">
          <button class="pua-sec" type="button"><Icon name="map" :size="20" /> Map</button>
          <button class="pua-go" type="button"><Icon name="plus" :size="22" /> Add new contact</button>
        </div>
      </div>
    </template>
    <template v-if="screen === `loc-add` || screen === `loc-picked` || screen === `loc-map`">
      <MapView class="pua-map ph-map" :statuses="[]" bare />
      <div class="ph-fade"></div>
      <header class="pua-push ph-top">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <div
          class="pua-input"
          :class="{ 'pua-input--focus': screen === `loc-add`, 'pua-input--empty': screen === `loc-map` }"
        >
          <Icon name="search" :size="18" />
          <span>{{ screen === `loc-map` ? `Search contacts` : `350 5th Ave` }}</span>
          <button
            v-if="!(screen === `loc-map`)"
            class="pua-icon pua-icon--plain"
            type="button"
            aria-label="Clear query"
          >
            <Icon name="close" :size="18" />
          </button>
        </div>
      </header>
      <p v-if="!(screen === `loc-map`)" class="ph-title">Add address</p>
      <section v-if="screen === `loc-add`" class="pua-card ph-res">
        <div class="pua-row">
          <Icon name="pin" :size="20" />
          <span class="pua-row__b">
            <b>Empire State Building</b>
            <small>350 5th Ave, New York, NY 10118</small>
          </span>
        </div>
        <div class="pua-row">
          <Icon name="pin" :size="20" />
          <span class="pua-row__b">
            <b>350 5th Ave</b>
            <small>Brooklyn, NY 11215</small>
          </span>
        </div>
      </section>
      <span v-if="screen === `loc-picked`" class="ph-pin">
        <Icon name="pin" :size="40" :stroke="2.2" />
      </span>
      <section v-if="screen === `loc-picked`" class="ph-card">
        <span class="pua-row__b">
          <b>Empire State Building</b>
          <small>350 5th Ave, New York, NY 10118</small>
        </span>
        <button class="pua-go pua-go--sm" type="button">Next</button>
      </section>
      <section v-if="screen === `loc-map`" class="ph-ctrl">
        <button class="pua-icon" type="button" aria-label="Zoom in">
          <Icon name="plus" :size="20" />
        </button>
        <button class="pua-icon" type="button" aria-label="Zoom out">
          <Icon name="minus" :size="20" />
        </button>
        <button class="pua-icon" type="button" aria-label="My location">
          <Icon name="locate" :size="20" />
        </button>
      </section>
      <span v-if="screen === `loc-map`" class="ph-me"></span>
      <section v-if="screen === `loc-map`" class="ph-card">
        <span class="pua-row__b">
          <b>No saved locations here</b>
          <small>Contacts you add appear as pins</small>
        </span>
        <button class="pua-sec pua-sec--sm" type="button"><Icon name="plus" :size="20" /> Add</button>
      </section>
    </template>
    <template v-if="screen === `loc-form`">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>Contact details</b>
          <small>New location</small>
        </span>
      </header>
      <section class="pua-card ph-addr">
        <div class="pua-row">
          <Icon name="pin" :size="20" />
          <span class="pua-row__b">
            <b>350 5th Ave</b>
            <small>Empire State Building, New York, NY 10118</small>
          </span>
          <button class="pua-ev__ghost" type="button">Change</button>
        </div>
      </section>
      <section class="ph-form">
        <div v-for="field in contactFields" :key="field.k" class="ph-f">
          <label>{{ field.k }}</label>
          <div
            class="pua-input"
            :class="{ 'pua-input--empty': !field.v, 'pua-input--focus': field.k === `First name` }"
          >
            <span>{{ field.v || field.k }}</span>
          </div>
        </div>
        <div class="ph-f">
          <label>Group</label>
          <div class="pua-input pua-input--empty">
            <span>Choose a group</span>
            <Icon name="chevron-down" :size="18" />
          </div>
        </div>
      </section>
      <div class="pua-cta">
        <button class="pua-go" type="button"><Icon name="check" :size="22" /> Save contact</button>
      </div>
    </template>
    <template v-if="screen === `help`">
      <header class="pua-head">
        <span class="pua-head__clock">09:50</span>
        <span class="pua-head__ctx">Thu 12 Nov<br />Route 0001</span>
      </header>
      <div class="pua-scrim"></div>
      <section class="pua-sheet">
        <div class="pua-sheet__h">
          <span class="pua-sheet__t">
            <b>Help</b>
            <small>Support for Route 0001 and your account</small>
          </span>
          <button class="pua-icon" type="button" aria-label="Dismiss">
            <Icon name="close" :size="20" />
          </button>
        </div>
        <section class="pua-card">
          <div v-for="channel in helpChannels" :key="channel.label" class="pua-row" :class="{ 'ph-pri': channel.primary }">
            <Icon :name="channel.icon" :size="20" />
            <span class="pua-row__b">
              <b>{{ channel.label }}</b>
              <small>{{ channel.hint }}</small>
            </span>
            <Icon class="pua-chev" name="chevron-right" :size="18" />
          </div>
        </section>
        <p class="ph-ver">Version 5.8 (28265)</p>
      </section>
    </template>
    <template v-if="screen === `chat`">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>Live chat</b>
          <small>Route4Me support</small>
        </span>
        <button class="pua-icon" type="button" aria-label="More">
          <Icon name="more" :size="20" />
        </button>
        <button class="pua-icon" type="button" aria-label="Minimize">
          <Icon name="minus" :size="20" />
        </button>
      </header>
      <section class="pua-card ph-agent">
        <span class="ph-av">J<i></i></span>
        <span class="pua-row__b">
          <b>Javier</b>
          <small>Customer success agent · online</small>
        </span>
      </section>
      <section class="ph-log">
        <div class="pua-ev pua-ev--live">
          <span class="pua-ev__t">09:50</span>
          <Icon name="message" :size="16" />
          <span class="pua-ev__b">
            <b>Welcome to Route4Me live chat</b>
            <small>Javier</small>
          </span>
        </div>
      </section>
      <div class="pua-field">
        <label>Name *</label>
        <div class="pua-input">
          <span>Joe Hart</span>
        </div>
      </div>
      <div class="pua-field">
        <label>Email you sign in with *</label>
        <div class="pua-input pua-input--focus pua-input--empty">
          <span>name@company.com</span>
        </div>
      </div>
      <div class="pua-cta">
        <button class="pua-go" type="button"><Icon name="message" :size="22" /> Start the chat</button>
        <p class="ph-pow">Powered by Text</p>
      </div>
    </template>
    <template v-if="screen === `feedback` || screen === `thanks`">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>Share feedback</b>
        </span>
      </header>
      <template v-if="screen === `feedback`">
        <div class="pua-field">
          <label class="ph-q">How do you use the Route4Me app?</label>
          <div class="ph-area">
            <span>Routing, navigation, planning destinations, deliveries, tracking, dispatching…</span>
          </div>
        </div>
        <div class="ph-submit">
          <button class="pua-go" type="button">Submit</button>
        </div>
      </template>
      <section v-else class="ph-empty ph-thanks">
        <span class="ph-badge ph-badge--ok">
          <Icon name="check" :size="32" :stroke="2.6" />
        </span>
        <b>Thank you!</b>
        <p>We’ve received your response and are processing it.</p>
        <button class="pua-sec pua-sec--sm" type="button">Back to the day</button>
      </section>
    </template>
  </PuaFrame>
</template>

<style scoped>
.ph-empty {
  text-align: center;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin: 64px 40px 0;
  display: flex;
}
.ph-empty b {
  margin-top: 8px;
  font-size: 22px;
}
.ph-empty p {
  color: var(--p-ink-2);
  margin: 0 0 12px;
  font-size: 15px;
  line-height: 22px;
}
.ph-thanks {
  margin-top: 160px;
}
.ph-badge {
  background: var(--p-s2);
  width: 64px;
  height: 64px;
  color: var(--p-ink);
  border-radius: 20px;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.ph-badge--ok {
  background: var(--p-go);
  color: var(--p-go-ink);
}
.ph-plan {
  margin-top: 32px;
}
.ph-plan .pua-row > svg {
  color: #ffb400;
}
.ph-map {
  position: absolute;
  inset: 0;
}
.ph-fade {
  z-index: 1;
  background: linear-gradient(var(--p-bg) 40%, transparent);
  height: 140px;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.ph-top {
  z-index: 2;
  position: relative;
}
.ph-top .pua-input {
  flex: 1;
}
.ph-title {
  z-index: 2;
  margin: 8px var(--p-g) 0 72px;
  color: var(--p-ink-2);
  font-size: 12px;
  font-weight: 700;
  position: relative;
}
.ph-res {
  z-index: 2;
  margin-top: 12px;
  position: relative;
}
.ph-pin {
  z-index: 2;
  color: var(--p-pin);
  fill: color-mix(in srgb, var(--p-pin) 30%, transparent);
  position: absolute;
  top: 360px;
  left: 164px;
}
.ph-card {
  z-index: 3;
  left: var(--p-g);
  right: var(--p-g);
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  align-items: center;
  gap: 12px;
  padding: 16px;
  display: flex;
  position: absolute;
  bottom: 34px;
}
.ph-card .pua-go {
  flex: none;
  width: 96px;
}
.ph-ctrl {
  z-index: 2;
  right: var(--p-g);
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
  top: 360px;
}
.ph-me {
  z-index: 2;
  background: var(--p-blue);
  width: 18px;
  height: 18px;
  box-shadow: 0 0 0 10px color-mix(in srgb, var(--p-blue) 25%, transparent);
  border: 3px solid #fff;
  border-radius: 50%;
  position: absolute;
  top: 420px;
  left: 160px;
}
.ph-addr {
  margin-top: 20px;
}
.ph-form {
  margin: 16px var(--p-g) 0;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  display: grid;
}
.ph-f {
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  display: flex;
}
.ph-f:first-child,
.ph-f:nth-child(4),
.ph-f:nth-child(5),
.ph-f:nth-child(6) {
  grid-column: span 2;
}
.ph-f label {
  color: var(--p-ink-2);
  font-size: 13px;
  font-weight: 700;
}
.ph-pri > svg {
  color: var(--p-go) !important;
}
.ph-ver {
  margin: 16px var(--p-g) 0;
  color: var(--p-ink-3);
  font-size: 12px;
}
.ph-agent {
  align-items: center;
  gap: 12px;
  margin-top: 20px;
  padding: 12px 16px;
  display: flex;
}
.ph-av {
  background: #b85a1f;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 44px;
  height: 44px;
  font-size: 15px;
  font-weight: 800;
  display: inline-flex;
  position: relative;
}
.ph-av i {
  border: 2px solid var(--p-s1);
  background: var(--p-ok);
  border-radius: 50%;
  width: 12px;
  height: 12px;
  position: absolute;
  bottom: 0;
  right: 0;
}
.ph-log {
  margin: 8px var(--p-g) 0;
}
.ph-pow {
  text-align: center;
  color: var(--p-ink-3);
  margin: 12px 0 0;
  font-size: 12px;
}
.ph-q {
  color: var(--p-ink) !important;
  font-size: 17px !important;
}
.ph-area {
  border: 1px solid var(--p-blue);
  background: var(--p-s1);
  height: 200px;
  box-shadow: 0 0 0 1px var(--p-blue);
  color: var(--p-ink-3);
  box-sizing: border-box;
  border-radius: 12px;
  padding: 16px;
  font-size: 15px;
  line-height: 22px;
}
.ph-submit {
  margin: 20px var(--p-g) 0;
}
</style>
