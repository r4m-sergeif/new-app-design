<script setup lang="ts">
import { computed, ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import ScreenHeader from '@/components/ui/ScreenHeader.vue'
import TextField from '@/components/ui/TextField.vue'

const props = withDefaults(
  defineProps<{
    step?: string
  }>(),
  {
    step: `welcome`,
  },
)
const email = ref<string>(props.step === `invalid` ? `abc` : [`options`, `sso`].includes(props.step) ? `` : `test@example.com`)
const password = ref(``)
const emailError = computed<string>(() => (props.step === `invalid` ? `Enter a valid email address` : ``))
const passwordError = computed<string>(() => (props.step === `password-empty` ? `Enter your password to continue` : ``))
</script>

<template>
  <NextScope>
    <div v-if="step === `welcome`" class="au au--brand">
      <StatusBar dark />
      <div class="au__brand">
        <span class="au__mark">
          <Icon name="route" :size="34" />
        </span>
        <p class="au__logo">Route4Me</p>
        <p class="au__tag">Plan, drive and prove every delivery from one app.</p>
      </div>
      <div class="au__points">
        <span><Icon name="check-circle" :size="18" /> Optimized routes in seconds</span>
        <span><Icon name="check-circle" :size="18" /> Turn-by-turn navigation</span>
        <span><Icon name="check-circle" :size="18" /> Photo, signature and scan proof</span>
      </div>
      <div class="au__cta">
        <button class="au__google" type="button"><b class="au__g">G</b> Continue with Google</button>
        <AppButton variant="quiet" block>Other Sign-in Options</AppButton>
        <p class="au__terms">By continuing you agree to the Route4Me Terms of Service.</p>
      </div>
    </div>
    <div v-else class="au">
      <StatusBar />
      <ScreenHeader
        v-if="step === `password` || step === `password-empty`"
        back="Back"
        title="Enter Password"
        subtitle="Signing in as test@example.com"
      />
      <ScreenHeader
        v-else-if="step === `sso`"
        back="Back"
        title="Single Sign-on"
        subtitle="Use your work email. We'll send you to your company's sign-in page."
      />
      <ScreenHeader
        v-else-if="step === `forgot`"
        back="Back"
        title="Reset Password"
        subtitle="We'll email you a link to set a new password."
      />
      <ScreenHeader
        v-else
        back="Back"
        title="Sign In"
        subtitle="Pick the account your company uses with Route4Me"
      />
      <div class="au__body">
        <template v-if="[`options`, `invalid`, `filled`].includes(step)">
          <div class="au__providers">
            <button class="au__provider" type="button"><b class="au__g">G</b> Continue with Google</button>
            <button class="au__provider" type="button"><span class="au__ms">
  <i></i>
  <i></i>
  <i></i>
  <i></i>
</span> Continue with Microsoft</button>
            <button class="au__provider" type="button"><Icon name="shield" :size="18" /> Continue with SSO</button>
          </div>
          <p class="au__or">
            <span>or with email</span>
          </p>
          <div :class="{ au__err: emailError }">
            <TextField
              v-model="email"
              label="Email"
              placeholder="name@company.com"
              icon="user"
              type="email"
            />
            <p v-if="emailError" class="au__msg"><Icon name="alert-circle" :size="14" /> {{ emailError }}</p>
          </div>
        </template>
        <template v-else-if="step === `password` || step === `password-empty`">
          <div :class="{ au__err: passwordError }">
            <TextField
              v-model="password"
              label="Password"
              placeholder="Your password"
              icon="lock"
              type="password"
            >
              <template #trailing>
                <button class="au__show" type="button">Show</button>
              </template>
            </TextField>
            <p v-if="passwordError" class="au__msg"><Icon name="alert-circle" :size="14" /> {{ passwordError }}</p>
          </div>
          <button class="au__link" type="button">Forgot password?</button>
        </template>
        <TextField
          v-else
          v-model="email"
          label="Work Email"
          placeholder="name@company.com"
          icon="user"
          type="email"
        />
      </div>
      <footer class="au__foot">
        <AppButton v-if="step === `forgot`" block icon="export">Send Reset Link</AppButton>
        <AppButton v-else-if="step === `password` || step === `password-empty`" block>Sign In</AppButton>
        <AppButton v-else block :disabled="!email || step === `invalid`">Continue</AppButton>
      </footer>
    </div>
  </NextScope>
</template>

<style scoped>
.au {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.au--brand {
  padding: 0 var(--sp-gutter);
  background:
    radial-gradient(90% 50% at 85% 10%, color-mix(in srgb, var(--c-action) 26%, transparent), transparent 70%),
    linear-gradient(170deg, var(--c-nav-bg) 0%, color-mix(in srgb, var(--c-nav-bg) 80%, #000) 100%);
  color: #fff;
}
.t-hivis .au--brand,
.t-hivisent .au--brand {
  background: linear-gradient(170deg, #12213b 0%, #0b1426 100%);
}
.au__brand {
  margin-top: 150px;
}
.au__mark {
  background: var(--c-action);
  width: 64px;
  height: 64px;
  color: var(--c-on-action);
  border-radius: 20px;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.au__logo {
  font-size: 38px;
  line-height: 44px;
  font-weight: var(--fw-heavy);
  letter-spacing: -0.02em;
  margin: 18px 0 0;
}
.au__tag {
  max-width: 290px;
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  color: #ffffffc2;
  margin: 8px 0 0;
}
.au__points {
  font-size: var(--fs-body);
  color: #ffffffdb;
  flex-direction: column;
  gap: 12px;
  margin-top: 34px;
  display: flex;
}
.au__points span {
  align-items: center;
  gap: 10px;
  display: flex;
}
.au__points :deep(svg) {
  color: var(--c-action);
}
.au__cta {
  flex-direction: column;
  gap: 10px;
  margin-top: auto;
  padding-bottom: 40px;
  display: flex;
}
.au__cta :deep(.btn) {
  color: #fff;
}
.au__google {
  height: var(--h-button);
  border-radius: var(--r-control);
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: #1f2937;
  cursor: pointer;
  background: #fff;
  border: none;
  justify-content: center;
  align-items: center;
  gap: 10px;
  display: flex;
}
.au__g {
  color: #4285f4;
  font-size: 18px;
  font-weight: 800;
}
.au__terms {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  text-align: center;
  color: #fff9;
  margin: 4px 0 0;
}
.au__body {
  padding: 26px var(--sp-gutter) 0;
  flex-direction: column;
  gap: 14px;
  display: flex;
}
.au__providers {
  flex-direction: column;
  gap: 10px;
  display: flex;
}
.au__provider {
  height: var(--h-button);
  border: 1px solid var(--btn-2-border);
  border-radius: var(--r-control);
  background: var(--btn-2-bg);
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: var(--btn-2-ink);
  cursor: pointer;
  justify-content: center;
  align-items: center;
  gap: 10px;
  display: flex;
}
.au__ms {
  grid-template-columns: 8px 8px;
  gap: 2px;
  display: grid;
}
.au__ms i {
  width: 8px;
  height: 8px;
}
.au__ms i:first-child {
  background: #f25022;
}
.au__ms i:nth-child(2) {
  background: #7fba00;
}
.au__ms i:nth-child(3) {
  background: #00a4ef;
}
.au__ms i:nth-child(4) {
  background: #ffb900;
}
.au__or {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
  align-items: center;
  gap: 12px;
  margin: 8px 0 0;
  display: flex;
}
.au__or:before,
.au__or:after {
  content: '';
  background: var(--c-line);
  flex: 1;
  height: 1px;
}
.au__err :deep(.field) {
  border-color: var(--c-danger);
  box-shadow: 0 0 0 3px var(--c-danger-soft);
}
.au__msg {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-danger);
  align-items: center;
  gap: 6px;
  margin: 8px 4px 0;
  display: flex;
}
.au__show {
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
}
.au__link {
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
  align-self: flex-start;
  padding: 4px;
}
.au__foot {
  padding: 0 var(--sp-gutter) 34px;
  margin-top: auto;
}
</style>
