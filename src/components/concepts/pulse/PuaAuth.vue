<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import PuaFrame from '@/components/concepts/pulse/PuaFrame.vue'

interface AuthHeading {
  t: string
  s: string
}

const props = defineProps<{
  step?: string
}>()
const email = computed(() => (props.step === `invalid` ? `joe.hart@` : props.step === `options` ? `` : `joe.hart@example.com`))
const headings: Record<string, AuthHeading> = {
  password: {
    t: `Sign in with password`,
    s: `Route4Me account`,
  },
  'password-empty': {
    t: `Sign in with password`,
    s: `Route4Me account`,
  },
  sso: {
    t: `Single sign-on`,
    s: `Your company account`,
  },
  forgot: {
    t: `Forgot password?`,
    s: `We email you a reset link`,
  },
}
const heading = computed<AuthHeading>(
  () =>
    headings[props.step] ?? {
      t: `Sign in`,
      s: `Choose how to continue`,
    },
)
</script>

<template>
  <PuaFrame time="8:30">
    <template v-if="step === `welcome`">
      <div class="pa-brand">Route<span>4</span>Me</div>
      <section class="pua-hero pa-hero">
        <span class="pua-k">Thursday, Nov 12</span>
        <span class="pa-clock">08:30</span>
        <span class="pua-m">Sign in to load today’s route</span>
      </section>
      <div class="pa-day" aria-hidden="true">
        <span
          v-for="(hour, index) in [`8 AM`, `9`, `10`, `11`, `12 PM`, `1`]"
          :key="hour"
          class="pa-day__t"
          :style="{ left: `${index * 20}%` }"
        ><i></i>{{ hour }}</span>
        <span class="pa-day__ax"></span>
        <span class="pa-day__now">
          <em>Now</em>
        </span>
      </div>
      <div class="pua-cta">
        <button class="pa-google" type="button"><span class="pa-g">G</span> Continue with Google</button>
        <button class="pua-sec pa-other" type="button">Other sign-in options</button>
        <p class="pa-terms">By continuing, you agree to Route4Me’s <u>Terms of Service</u>.</p>
      </div>
    </template>
    <template v-else>
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>{{ heading.t }}</b>
          <small>{{ heading.s }}</small>
        </span>
      </header>
      <template v-if="[`options`, `invalid`, `filled`].includes(step)">
        <section class="pa-providers">
          <button class="pa-google" type="button"><span class="pa-g">G</span> Continue with Google</button>
          <button class="pua-sec pa-prov" type="button"><span class="pa-ms">
  <i></i>
  <i></i>
  <i></i>
  <i></i>
</span> Microsoft</button>
          <button class="pua-sec pa-prov" type="button"><Icon name="lock" :size="20" /> SSO</button>
        </section>
        <div class="pa-or"><i></i>or<i></i></div>
        <div class="pua-field">
          <label>Email</label>
          <div
            class="pua-input"
            :class="{ 'pua-input--empty': !email, 'pua-input--bad': step === `invalid`, 'pua-input--focus': step !== `filled` && step !== `invalid` }"
          >
            <span>{{ email || `name@company.com` }}</span>
            <button v-if="email" class="pua-icon pua-icon--plain" type="button" aria-label="Clear">
              <Icon name="close" :size="18" />
            </button>
          </div>
          <span v-if="step === `invalid`" class="pua-err"><Icon name="alert-circle" :size="16" /> Invalid email format</span>
        </div>
        <div class="pa-act">
          <button class="pua-go" :class="{ 'pua-go--off': step !== `filled` }" type="button">Continue</button>
        </div>
      </template>
      <template v-if="step === `password` || step === `password-empty`">
        <div class="pua-field">
          <label>Email</label>
          <div class="pua-input">
            <span>joe.hart@example.com</span>
            <button class="pa-txt" type="button">Change</button>
          </div>
        </div>
        <div class="pua-field">
          <label>Password</label>
          <div
            class="pua-input"
            :class="step === `password` ? `pua-input--focus pua-input--empty` : `pua-input--bad pua-input--empty`"
          >
            <span>Password</span>
            <button class="pa-txt" type="button">Show</button>
          </div>
          <span v-if="step === `password-empty`" class="pua-err"><Icon name="alert-circle" :size="16" /> Enter your password</span>
        </div>
        <div class="pa-forgot">
          <button class="pua-link" type="button">Forgot password?</button>
        </div>
        <div class="pa-act">
          <button class="pua-go" type="button">Sign in</button>
        </div>
      </template>
      <template v-if="step === `sso` || step === `forgot`">
        <div class="pua-field">
          <label>{{ step === `sso` ? `Work email` : `Email` }}</label>
          <div class="pua-input pua-input--focus">
            <span>joe.hart@example.com</span>
            <button class="pua-icon pua-icon--plain" type="button" aria-label="Clear">
              <Icon name="close" :size="18" />
            </button>
          </div>
        </div>
        <div class="pa-act">
          <button class="pua-go" type="button">{{ step === `sso` ? `Sign in` : `Reset password` }}</button>
        </div>
      </template>
    </template>
  </PuaFrame>
</template>

<style scoped>
.pa-brand {
  margin: 72px var(--p-g) 0;
  letter-spacing: -0.01em;
  font-size: 28px;
  font-weight: 800;
}
.pa-brand span {
  color: #ffb400;
}
.pa-hero {
  margin-top: 48px;
}
.pa-clock {
  letter-spacing: -0.05em;
  margin-top: 4px;
  font-size: 88px;
  font-weight: 700;
  line-height: 92px;
}
.pa-day {
  height: 72px;
  margin: 40px 36px 0;
  position: relative;
}
.pa-day__t {
  width: 0;
  color: var(--p-ink-3);
  white-space: nowrap;
  justify-content: center;
  align-items: flex-end;
  font-size: 12px;
  display: flex;
  position: absolute;
  top: 0;
  bottom: 0;
}
.pa-day__t i {
  background: var(--p-line);
  width: 1px;
  position: absolute;
  top: 12px;
  bottom: 22px;
  left: 0;
}
.pa-day__ax {
  background: var(--p-line);
  height: 2px;
  position: absolute;
  top: 30px;
  left: 0;
  right: 0;
}
.pa-day__now {
  width: 2px;
  position: absolute;
  top: 8px;
  bottom: 20px;
  left: 10%;
}
.pa-day__now:before {
  background: var(--p-ink);
  content: '';
  position: absolute;
  inset: 0;
}
.pa-day__now em {
  background: var(--p-ink);
  color: var(--p-bg);
  border-radius: 4px;
  padding: 0 4px;
  font-size: 12px;
  font-style: normal;
  font-weight: 800;
  line-height: 14px;
  position: absolute;
  top: -14px;
  left: 50%;
  transform: translate(-50%);
}
.pa-google {
  color: #1e2b48;
  cursor: pointer;
  background: #fff;
  border: none;
  border-radius: 16px;
  justify-content: center;
  align-items: center;
  gap: 12px;
  width: 100%;
  height: 60px;
  font-size: 17px;
  font-weight: 700;
  display: flex;
}
.pa-g {
  color: #4285f4;
  font-size: 20px;
  font-weight: 800;
}
.pa-other {
  width: 100%;
  margin-top: 12px;
}
.pa-terms {
  color: var(--p-ink-2);
  margin: 16px 0 0;
  font-size: 12px;
  line-height: 18px;
}
.pa-providers {
  margin: 24px var(--p-g) 0;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  display: grid;
}
.pa-providers .pa-google {
  grid-column: 1/-1;
}
.pa-prov {
  width: 100%;
  min-width: 0;
}
.pa-ms {
  grid-template-columns: 8px 8px;
  gap: 2px;
  display: grid;
}
.pa-ms i {
  background: #f25022;
  width: 8px;
  height: 8px;
}
.pa-ms i:nth-child(2) {
  background: #7fba00;
}
.pa-ms i:nth-child(3) {
  background: #00a4ef;
}
.pa-ms i:nth-child(4) {
  background: #ffb900;
}
.pa-or {
  margin: 24px var(--p-g) 0;
  color: var(--p-ink-3);
  align-items: center;
  gap: 12px;
  font-size: 12px;
  font-weight: 700;
  display: flex;
}
.pa-or i {
  background: var(--p-line);
  flex: 1;
  height: 1px;
}
.pa-act {
  margin: 24px var(--p-g) 0;
}
.pa-txt {
  height: 44px;
  color: var(--p-blue);
  cursor: pointer;
  background: 0 0;
  border: none;
  padding: 0 8px;
  font-size: 13px;
  font-weight: 800;
}
.pa-forgot {
  margin: 4px var(--p-g) 0;
}
</style>
