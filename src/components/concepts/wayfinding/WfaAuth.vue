<script lang="ts">
const DEMO_EMAIL = `joe.hart@example.com`
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import WfaFrame from '@/components/concepts/wayfinding/WfaFrame.vue'
import WfaKeys from '@/components/concepts/wayfinding/WfaKeys.vue'
import type { WfaCells } from '@/types/wayfinding'

const props = defineProps<{
  step?: string
}>()
const statuses = demoDestinations.map(() => `pending`)
const isEmailStep = computed(() => [`options`, `invalid`, `filled`].includes(props.step))
const isPasswordStep = computed(() => props.step === `password` || props.step === `password-empty`)
const crumbLabel = computed(() =>
  props.step === `sso` ? `Sign in · SSO` : props.step === `forgot` ? `Sign in · Reset password` : `Sign in`,
)
const progressCells = computed<WfaCells | undefined>(() =>
  isEmailStep.value
    ? {
        n: 2,
        done: 0,
        now: 0,
      }
    : isPasswordStep.value
      ? {
          n: 2,
          done: 1,
          now: 1,
        }
      : undefined,
)
</script>

<template>
  <WfaFrame v-if="step === `welcome`" :back="false" time="8:20">
    <section class="wfa-body wa-welcome">
      <span class="wa-brand"><span class="wa-brand__pin">
  <Icon name="pin" :size="18" :stroke="2.6" />
</span>Route4Me</span>
      <p class="wfa-kicker wa-k">Driver app</p>
      <h1 class="wfa-verb">Sign in to<br />start your day.</h1>
    </section>
    <div class="wfa-strip wa-strip">
      <MapView class="wfa-strip__map" :statuses="statuses" :pad="24" dots />
    </div>
    <footer class="wfa-foot wfa-foot--row">
      <button class="wfa-btn wfa-btn--ghost" type="button"><span class="wa-g">G</span> Continue with Google</button>
      <button class="wfa-btn wfa-btn--deep" type="button">Other ways to sign in</button>
      <p class="wa-terms">By continuing, you agree to Route4Me’s <u>Terms of Service</u>.</p>
    </footer>
  </WfaFrame>
  <WfaFrame v-else :crumb="crumbLabel" :cells="progressCells" time="8:20">
    <section class="wfa-body">
      <template v-if="isEmailStep">
        <p class="wfa-kicker">Sign in with your work account</p>
        <h1 class="wfa-verb wfa-verb--mid">What’s your email?</h1>
        <div
          class="wfa-field"
          :class="{ 'wfa-field--focus': step !== `invalid`, 'wfa-field--error': step === `invalid` }"
        >
          <span class="wfa-field__l">Email</span>
          <div class="wfa-field__box">
            <Icon name="message" :size="20" />
            <span v-if="step === `options`" class="ph">name@company.com</span>
            <span v-else>{{ step === `invalid` ? `abc` : DEMO_EMAIL }}</span>
          </div>
          <span v-if="step === `invalid`" class="wfa-field__err"><Icon name="alert-circle" :size="16" /> Invalid email format. Try name@company.com</span>
        </div>
        <button class="wfa-btn wa-gap" :class="{ 'wfa-btn--off': step !== `filled` }" type="button">Continue <Icon name="chevron-right" :size="20" :stroke="2.6" /></button>
        <div class="wa-or">
          <i></i>
          <span>or</span>
          <i></i>
        </div>
        <div class="wa-alt">
          <button class="wfa-btn wfa-btn--ghost" type="button"><span class="wa-g">G</span> Continue with Google</button>
          <button class="wfa-btn wfa-btn--ghost" type="button"><span class="wa-ms">
  <i></i>
  <i></i>
  <i></i>
  <i></i>
</span> Continue with Microsoft</button>
          <button class="wfa-btn wfa-btn--ghost" type="button"><Icon name="shield" :size="20" /> Continue with SSO</button>
        </div>
      </template>
      <template v-else-if="isPasswordStep">
        <button class="wa-who" type="button">
          <Icon name="user" :size="18" />
          <span>{{ DEMO_EMAIL }}</span>
          <b>Change</b>
        </button>
        <h1 class="wfa-verb wfa-verb--mid">Enter your password.</h1>
        <div class="wfa-field" :class="step === `password` ? `wfa-field--focus` : `wfa-field--error`">
          <span class="wfa-field__l">Password</span>
          <div class="wfa-field__box">
            <Icon name="lock" :size="20" />
            <span v-if="step === `password`" class="wa-dots">••••••••••</span>
            <span v-else class="ph">Password</span>
            <button class="wa-show" type="button">Show</button>
          </div>
          <span v-if="step === `password-empty`" class="wfa-field__err"><Icon name="alert-circle" :size="16" /> Enter your password to sign in</span>
        </div>
        <button class="wfa-link wa-forgot" type="button">Forgot password?</button>
      </template>
      <template v-else-if="step === `sso`">
        <p class="wfa-kicker">Single sign-on</p>
        <h1 class="wfa-verb wfa-verb--mid">Use your company login.</h1>
        <p class="wfa-sub">Enter your work email. We open your company’s sign-in page next.</p>
        <div class="wfa-field wfa-field--focus">
          <span class="wfa-field__l">Work email</span>
          <div class="wfa-field__box">
            <Icon name="message" :size="20" />
            <span>{{ DEMO_EMAIL }}</span>
          </div>
        </div>
      </template>
      <template v-else>
        <p class="wfa-kicker">Forgot password</p>
        <h1 class="wfa-verb wfa-verb--mid">Reset your password.</h1>
        <p class="wfa-sub">We email you a link to set a new one.</p>
        <div class="wfa-field wfa-field--focus">
          <span class="wfa-field__l">Email</span>
          <div class="wfa-field__box">
            <Icon name="message" :size="20" />
            <span>{{ DEMO_EMAIL }}</span>
          </div>
        </div>
      </template>
    </section>
    <footer v-if="step === `password-empty`" class="wfa-foot">
      <button class="wfa-btn" type="button">Sign in <Icon name="chevron-right" :size="20" :stroke="2.6" /></button>
    </footer>
    <template v-else-if="step === `password` || step === `sso` || step === `forgot`">
      <div class="wa-above">
        <button v-if="step === `password`" class="wfa-btn" type="button">Sign in <Icon name="chevron-right" :size="20" :stroke="2.6" /></button>
        <button v-else-if="step === `sso`" class="wfa-btn" type="button"><Icon name="shield" :size="20" /> Sign in with SSO</button>
        <button v-else class="wfa-btn" type="button"><Icon name="refresh" :size="20" /> Send reset link</button>
      </div>
      <WfaKeys :action="step === `password` ? `Go` : `Next`" :email="step !== `password`" />
    </template>
  </WfaFrame>
</template>

<style scoped>
.wa-above {
  padding: 16px var(--w-g);
  margin-top: auto;
}
.wa-above + .wk {
  margin-top: 0;
}
.wa-welcome {
  padding-top: 40px;
}
.wa-brand {
  color: var(--w-navy);
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 800;
  display: inline-flex;
}
.wa-brand__pin {
  background: var(--w-pin);
  color: #fff;
  border-radius: 10px;
  justify-content: center;
  align-items: center;
  width: 32px;
  height: 32px;
  display: inline-flex;
}
.wa-k {
  margin-top: 32px;
}
.wa-strip {
  height: 150px;
  margin-top: 32px;
}
.wa-terms {
  text-align: center;
  color: var(--w-ink-2);
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 18px;
}
.wa-g {
  background: conic-gradient(#ea4335 0 25%, #fbbc05 0 50%, #34a853 0 75%, #4285f4 0);
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 24px;
  height: 24px;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
}
.wa-ms {
  grid-template-columns: 10px 10px;
  gap: 2px;
  display: inline-grid;
}
.wa-ms i {
  width: 10px;
  height: 10px;
}
.wa-ms i:first-child {
  background: #f25022;
}
.wa-ms i:nth-child(2) {
  background: #7fba00;
}
.wa-ms i:nth-child(3) {
  background: #00a4ef;
}
.wa-ms i:nth-child(4) {
  background: #ffb900;
}
.wa-gap {
  margin-top: 16px;
}
.wa-or {
  color: var(--w-ink-3);
  align-items: center;
  gap: 12px;
  margin: 24px 0 16px;
  font-size: 13px;
  font-weight: 700;
  display: flex;
}
.wa-or i {
  background: var(--w-line);
  flex: 1;
  height: 1px;
}
.wa-alt {
  flex-direction: column;
  gap: 8px;
  display: flex;
}
.wa-alt .wfa-btn {
  font-size: 15px;
}
.wa-who {
  background: var(--w-paper-2);
  height: 44px;
  color: var(--w-ink);
  cursor: pointer;
  border: none;
  border-radius: 22px;
  align-self: flex-start;
  align-items: center;
  gap: 8px;
  padding: 0 8px 0 12px;
  font-size: 15px;
  font-weight: 600;
  display: flex;
}
.wa-who b {
  color: var(--w-navy);
  padding: 0 8px;
}
.wa-dots {
  letter-spacing: 0.12em;
}
.wa-show {
  height: 44px;
  color: var(--w-navy);
  cursor: pointer;
  background: 0 0;
  border: none;
  margin-right: -8px;
  padding: 0 8px;
  font-size: 15px;
  font-weight: 700;
}
.wa-forgot {
  align-self: flex-start;
  margin-top: 8px;
}
</style>
