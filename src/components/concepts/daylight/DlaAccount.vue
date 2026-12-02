<script lang="ts">
const driverEmail = `joe.hart@citycourier.com`
</script>

<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import DlaShell from '@/components/concepts/daylight/DlaShell.vue'

defineProps<{
  screen?: 'welcome' | 'options' | 'invalid' | 'password' | 'password-empty' | 'sso' | 'forgot'
}>()
</script>

<template>
  <DlaShell time="7:30" :map="{ bare: true, insetTop: 80, insetBottom: 80, pad: 10 }">
    <svg class="line" viewBox="0 0 368 822" aria-hidden="true">
      <path d="M92 560 C140 470 170 420 214 360 S270 250 300 180"></path>
    </svg>
    <span class="pin pin--a"></span>
    <span class="pin pin--b"></span>
    <span class="pin pin--c"></span>
    <template v-if="screen === `welcome`">
      <div class="brand dla-gl">
        <span class="brand__mark">
          <Icon name="route" :size="22" />
        </span>
        <b>Route4Me</b>
      </div>
      <section class="dla-card dla-card--bottom dla-gl">
        <h1 class="dla-h1">Your day, on the map</h1>
        <p class="dla-sub">Sign in to open today's route.</p>
        <button class="prov prov--wide" type="button"><b class="g">G</b> Continue with Google</button>
        <button class="dla-ghost dla-gl other" type="button">Other Sign-in Options</button>
        <p class="terms">By continuing, you agree to Route4Me's <a>Terms of Service</a>.</p>
      </section>
    </template>
    <template v-if="screen === `options` || screen === `invalid`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>Sign in</b>
          <small>Route4Me driver app</small>
        </span>
      </header>
      <section class="dla-card dla-card--bottom dla-gl">
        <div class="provs">
          <button class="prov" type="button"><b class="g">G</b> Google</button>
          <button class="prov" type="button"><span class="ms">
  <i></i>
  <i></i>
  <i></i>
  <i></i>
</span> Microsoft</button>
          <button class="prov prov--full" type="button"><Icon name="lock" :size="18" /> Company SSO</button>
        </div>
        <p class="or">
          <span>or with email</span>
        </p>
        <div class="dla-field" :class="screen === `invalid` ? `dla-field--error` : `dla-field--focus`">
          <Icon name="user" :size="20" />
          <span class="dla-field__text">
            <small>Email</small>
            <span>{{ screen === `invalid` ? `abc` : driverEmail }}<i class="dla-caret"></i></span>
          </span>
          <button class="clear" type="button" aria-label="Clear email">
            <Icon name="close" :size="16" />
          </button>
        </div>
        <p v-if="screen === `invalid`" class="dla-err"><Icon name="alert-circle" :size="16" /> Invalid email format</p>
        <AppButton class="cta" block :disabled="screen === `invalid`">Continue</AppButton>
      </section>
    </template>
    <template v-if="screen === `password` || screen === `password-empty` || screen === `sso` || screen === `forgot`">
      <header class="dla-top">
        <button class="dla-round dla-gl" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="20" />
        </button>
        <span class="dla-title dla-gl">
          <b>{{ screen === `sso` ? `Single sign-on` : screen === `forgot` ? `Forgot password?` : `Sign in with password` }}</b>
          <small>{{ screen === `sso` ? `Use your work email` : screen === `forgot` ? `We email you a reset link` : `Route4Me account` }}</small>
        </span>
      </header>
      <section class="dla-card dla-card--bottom dla-gl">
        <template v-if="screen === `password` || screen === `password-empty`">
          <p class="who">
            <Icon name="user" :size="20" />
            <span>{{ driverEmail }}</span>
            <button class="dla-link change" type="button">Change</button>
          </p>
          <div class="dla-field dla-field--focus" :class="{ 'dla-field--error': screen === `password-empty` }">
            <Icon name="lock" :size="20" />
            <span class="dla-field__text">
              <small>Password</small>
              <span class="ph">
                <i class="dla-caret"></i>
              </span>
            </span>
            <button class="dla-link change" type="button">Show</button>
          </div>
          <p v-if="screen === `password-empty`" class="dla-err"><Icon name="alert-circle" :size="16" /> Enter your password</p>
          <button class="dla-link forgot" type="button">Forgot password?</button>
          <AppButton block>Sign In</AppButton>
        </template>
        <template v-if="screen === `sso`">
          <span class="sso">
            <Icon name="lock" :size="24" />
          </span>
          <p class="dla-sub">You continue on your company's sign-in page.</p>
          <div class="dla-field dla-field--focus gap">
            <Icon name="user" :size="20" />
            <span class="dla-field__text">
              <small>Work email</small>
              <span>{{ driverEmail }}<i class="dla-caret"></i></span>
            </span>
          </div>
          <AppButton class="cta" block>Sign In</AppButton>
        </template>
        <template v-if="screen === `forgot`">
          <p class="dla-sub">Enter the email you sign in with.</p>
          <div class="dla-field dla-field--focus gap">
            <Icon name="user" :size="20" />
            <span class="dla-field__text">
              <small>Email</small>
              <span>{{ driverEmail }}<i class="dla-caret"></i></span>
            </span>
          </div>
          <AppButton class="cta" block>Reset Password</AppButton>
        </template>
      </section>
    </template>
  </DlaShell>
</template>

<style scoped>
.brand {
  z-index: 5;
  height: 52px;
  font-size: var(--fs-title);
  border-radius: 999px;
  align-items: center;
  gap: 10px;
  padding: 0 20px 0 6px;
  display: inline-flex;
  position: absolute;
  top: 60px;
  left: 50%;
  transform: translate(-50%);
}
.brand b {
  font-weight: var(--fw-heavy);
  color: var(--c-primary);
}
.brand__mark {
  background: var(--c-action);
  width: 40px;
  height: 40px;
  color: var(--c-on-action);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.line {
  z-index: 1;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
.line path {
  fill: none;
  stroke: var(--c-route);
  stroke-width: 4px;
  stroke-linecap: round;
  stroke-dasharray: 2 10;
}
.pin {
  z-index: 2;
  background: var(--c-pin);
  border: 4px solid #fff;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  position: absolute;
  transform: translate(-50%, -50%);
  box-shadow: 0 2px 8px #00000040;
}
.pin--a {
  background: var(--c-route);
  top: 560px;
  left: 92px;
}
.pin--b {
  top: 360px;
  left: 214px;
}
.pin--c {
  top: 180px;
  left: 300px;
}
.prov {
  height: var(--h-button);
  border-radius: var(--r-control);
  font-family: inherit;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: #1e2b48;
  white-space: nowrap;
  cursor: pointer;
  background: #fff;
  border: 1px solid #14213d1a;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  display: inline-flex;
}
.prov--wide {
  width: 100%;
  height: var(--h-button);
  font-size: var(--fs-body);
  margin-top: 20px;
}
.g {
  color: #4285f4;
  font-size: 20px;
  font-weight: 800;
}
.ms {
  grid-template-columns: 8px 8px;
  gap: 2px;
  display: grid;
}
.ms i {
  width: 8px;
  height: 8px;
}
.ms i:first-child {
  background: #f25022;
}
.ms i:nth-child(2) {
  background: #7fba00;
}
.ms i:nth-child(3) {
  background: #00a4ef;
}
.ms i:nth-child(4) {
  background: #ffb900;
}
.other {
  width: 100%;
  margin-top: 8px;
}
.terms {
  font-size: var(--fs-caption);
  text-align: center;
  color: var(--c-text-2);
  margin: 12px 0 0;
  line-height: 18px;
}
.terms a {
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  text-decoration: underline;
}
.provs {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  display: grid;
}
.prov--full {
  grid-column: 1/-1;
}
.who {
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
  align-items: center;
  gap: 10px;
  margin: 0 0 8px;
  padding-left: 4px;
  display: flex;
}
.who > svg {
  color: var(--c-text-3);
  flex: none;
}
.who span {
  flex: 1;
  min-width: 0;
}
.or {
  font-size: var(--fs-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-3);
  align-items: center;
  gap: 10px;
  margin: 16px 0 12px;
  display: flex;
}
.or:before,
.or:after {
  content: '';
  background: #14213d1f;
  flex: 1;
  height: 1px;
}
.clear {
  width: 44px;
  height: 44px;
  color: var(--c-text-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  margin-right: -8px;
  display: inline-flex;
}
.cta {
  margin-top: 16px;
}
.change {
  flex: none;
}
.forgot {
  margin: 4px 0 8px;
  display: block;
}
.sso {
  background: var(--c-primary-soft);
  width: 52px;
  height: 52px;
  color: var(--c-primary);
  border-radius: 16px;
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
  display: inline-flex;
}
.gap {
  margin-top: 16px;
}
</style>
