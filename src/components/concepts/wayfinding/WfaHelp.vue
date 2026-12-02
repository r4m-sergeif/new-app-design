<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import WfaFrame from '@/components/concepts/wayfinding/WfaFrame.vue'

defineProps<{
  step?: string
}>()
</script>

<template>
  <WfaFrame v-if="step === `help`" crumb="Help" time="9:50">
    <section class="wfa-body">
      <p class="wfa-kicker">We answer around the clock</p>
      <h1 class="wfa-verb wfa-verb--mid">How can we help?</h1>
    </section>
    <section class="wh-ways">
      <button class="wh-way" type="button">
        <Icon name="message" :size="24" />
        <span>
          <b>Live chat</b>
          <small>An expert replies in about 2 min</small>
        </span>
        <Icon name="chevron-right" :size="20" />
      </button>
      <button class="wh-way" type="button">
        <Icon name="search" :size="24" />
        <span>
          <b>Find an answer</b>
          <small>Search guides and how-tos</small>
        </span>
        <Icon name="chevron-right" :size="20" />
      </button>
      <button class="wh-way" type="button">
        <Icon name="phone" :size="24" />
        <span>
          <b>Call us</b>
          <small>+1 888 552 9045</small>
        </span>
        <Icon name="chevron-right" :size="20" />
      </button>
      <button class="wh-way" type="button">
        <Icon name="share" :size="24" />
        <span>
          <b>Send an email</b>
          <small>We reply within a day</small>
        </span>
        <Icon name="chevron-right" :size="20" />
      </button>
    </section>
    <p class="wh-ver">Route4Me 5.8 (28265)</p>
  </WfaFrame>
  <WfaFrame v-else-if="step === `chat`" crumb="Help · Live chat" act="Minimize" time="9:51">
    <section class="wfa-body wfa-body--tight">
      <div class="wh-agent">
        <span class="wh-agent__a">J<i></i></span>
        <span class="wh-agent__t">
          <b>Javier</b>
          <small>Customer Success Agent</small>
        </span>
        <button class="wh-more" type="button" aria-label="Chat options">
          <Icon name="more" :size="22" />
        </button>
      </div>
      <div class="wh-bubble">Welcome to Route4Me Live Chat! Tell us who you are and we start right away.</div>
      <div class="wfa-field wfa-field--focus">
        <span class="wfa-field__l">Name *</span>
        <div class="wfa-field__box">
          <span>Joe Hart</span>
        </div>
      </div>
      <div class="wfa-field">
        <span class="wfa-field__l">Email *</span>
        <div class="wfa-field__box">
          <span class="ph">The email you sign in with</span>
        </div>
        <span class="wh-hint">Existing customers: use the email of your Route4Me account.</span>
      </div>
    </section>
    <footer class="wfa-foot wfa-foot--row">
      <button class="wfa-btn" type="button"><Icon name="message" :size="20" /> Start the chat</button>
      <p class="wh-ver wh-ver--in">Powered by Text</p>
    </footer>
  </WfaFrame>
  <WfaFrame v-else-if="step === `feedback`" crumb="Feedback" time="9:52">
    <section class="wfa-body">
      <p class="wfa-kicker">Share feedback</p>
      <h1 class="wfa-verb wfa-verb--mid">How do you use Route4Me?</h1>
      <div class="wh-area">Describe your daily workflow: routing, navigation, planning destinations, deliveries, tracking drivers or vehicles, dispatching, scheduling, optimizing routes, or anything else that helps us understand your process.</div>
    </section>
    <footer class="wfa-foot">
      <button class="wfa-btn wfa-btn--off" type="button">Submit</button>
    </footer>
  </WfaFrame>
  <WfaFrame v-else crumb="Feedback" time="9:53">
    <section class="wfa-body wh-thanks">
      <span class="wh-check">
        <Icon name="check" :size="48" :stroke="3" />
      </span>
      <h1 class="wfa-verb">Thank you.</h1>
      <p class="wfa-sub">We received your answer and are reading it now.</p>
    </section>
    <footer class="wfa-foot">
      <button class="wfa-btn" type="button">Back to the route</button>
    </footer>
  </WfaFrame>
</template>

<style scoped>
.wh-ways {
  margin: 24px var(--w-g) 0;
  border-top: 1px solid var(--w-line);
  flex-direction: column;
  display: flex;
}
.wh-way {
  border: none;
  border-bottom: 1px solid var(--w-line);
  text-align: left;
  min-height: 72px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 16px;
  padding: 12px 0;
  display: flex;
}
.wh-way > svg:first-child {
  color: var(--w-navy);
  flex: none;
}
.wh-way > svg:last-child {
  color: var(--w-ink-3);
  flex: none;
}
.wh-way span {
  flex-direction: column;
  flex: 1;
  gap: 2px;
  display: flex;
}
.wh-way b {
  font-size: 20px;
  font-weight: 800;
  line-height: 26px;
}
.wh-way small {
  color: var(--w-ink-2);
  font-size: 13px;
  line-height: 18px;
}
.wh-ver {
  padding: 16px var(--w-g) 40px;
  text-align: center;
  color: var(--w-ink-3);
  margin: auto 0 0;
  font-size: 13px;
}
.wh-ver--in {
  padding: 0;
}
.wh-agent {
  background: var(--w-paper-2);
  border-radius: 20px;
  align-items: center;
  gap: 12px;
  padding: 12px 8px 12px 12px;
  display: flex;
}
.wh-agent__a {
  color: #fff;
  background: #7a5b44;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 48px;
  height: 48px;
  font-size: 17px;
  font-weight: 800;
  display: inline-flex;
  position: relative;
}
.wh-agent__a i {
  border: 2px solid var(--w-paper-2);
  background: var(--w-go);
  border-radius: 50%;
  width: 14px;
  height: 14px;
  position: absolute;
  top: 0;
  right: 0;
}
.wh-agent__t {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.wh-agent__t b {
  font-size: 17px;
}
.wh-agent__t small {
  color: var(--w-ink-2);
  font-size: 13px;
}
.wh-more {
  width: 44px;
  height: 44px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wh-bubble {
  background: var(--w-deep);
  color: #fff;
  border-radius: 4px 20px 20px;
  margin-top: 16px;
  padding: 16px;
  font-size: 15px;
  line-height: 22px;
}
.wh-hint {
  color: var(--w-ink-2);
  font-size: 13px;
  line-height: 18px;
}
.wh-area {
  border: 1.5px solid var(--w-navy);
  min-height: 240px;
  color: var(--w-ink-3);
  border-radius: 16px;
  margin-top: 24px;
  padding: 16px;
  font-size: 15px;
  line-height: 22px;
}
.wh-thanks {
  padding-top: 64px;
}
.wh-check {
  background: var(--w-go);
  width: 96px;
  height: 96px;
  color: var(--w-go-ink);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  margin-bottom: 16px;
  display: inline-flex;
}
</style>
