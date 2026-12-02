<script setup lang="ts">
import type { Component } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import PuoShell from '@/components/concepts/pulse/PuoShell.vue'

interface OverlayUnderlay {
  component: Component
  props?: Record<string, unknown>
}

interface OverlayRow {
  icon?: string
  label: string
  hint?: string
  value?: string
  tone?: string
  chevron?: boolean
}

interface OverlayGroup {
  cap?: string
  items: OverlayRow[]
}

interface OverlaySlot {
  label: string
  eta: string
  here?: boolean
  late?: string
}

interface OverlayFact {
  k: string
  v: string
  tone?: string
}

withDefaults(
  defineProps<{
    under?: OverlayUnderlay
    time?: string
    kind?: string
    title?: string
    sub?: string
    groups?: OverlayGroup[]
    options?: OverlayRow[]
    slots?: OverlaySlot[]
    selected?: number
    remember?: boolean
    icon?: string
    text?: string
    facts?: OverlayFact[]
    confirm?: string
    cancel?: string
    danger?: boolean
    foot?: string
    footIcon?: string
  }>(),
  {
    time: `9:50`,
    title: ``,
    sub: ``,
    groups: () => [],
    options: () => [],
    slots: () => [],
    selected: 0,
    remember: false,
    text: ``,
    facts: () => [],
    confirm: ``,
    cancel: ``,
    danger: false,
    foot: ``,
  },
)
const monthDays = Array.from(
  {
    length: 30,
  },
  (value, index) => index + 1,
)
const hourOptions = [`7`, `8`, `9`, `10`, `11`]
const minuteOptions = [`58`, `59`, `00`, `01`, `02`]
const progressSteps = [`Checking 15 addresses`, `Calculating drive times`, `Ordering destinations`]
</script>

<template>
  <PuoShell head="none" :time="time">
    <template #under>
      <component v-if="under" :is="under.component" v-bind="under.props ?? {}" />
    </template>
    <template #default>
      <div class="puo-scrim"></div>
      <section class="puo-sheet" :class="`ov--${kind}`">
        <span class="puo-sheet__grab"></span>
        <template v-if="kind === `confirm`">
          <span class="ov-badge" :class="{ 'ov-badge--bad': danger }">
            <Icon :name="icon ?? `alert`" :size="26" />
          </span>
          <b class="ov-title">{{ title }}</b>
          <p class="ov-text">{{ text }}</p>
          <div v-if="facts.length" class="ov-facts">
            <span v-for="fact in facts" :key="fact.k">
              <small>{{ fact.k }}</small>
              <b :class="fact.tone ? `puo-${fact.tone}` : ``">{{ fact.v }}</b>
            </span>
          </div>
          <div class="puo-pair ov-pair">
            <button class="puo-sec puo-sec--wide" type="button">{{ cancel }}</button>
            <button class="puo-go" :class="{ 'puo-go--danger': danger }" type="button">{{ confirm }}</button>
          </div>
        </template>
        <template v-else>
          <div class="puo-sheet__head">
            <span class="puo-sheet__title">
              <b>{{ title }}</b>
              <small v-if="sub">{{ sub }}</small>
            </span>
            <button class="puo-icon" type="button" aria-label="Close">
              <Icon name="close" :size="20" />
            </button>
          </div>
          <template v-if="kind === `menu`">
            <template v-for="(group, index) in groups" :key="index">
              <p v-if="group.cap" class="puo-group__cap">{{ group.cap }}</p>
              <div class="puo-group">
                <button
                  v-for="item in group.items"
                  :key="item.label"
                  class="puo-row"
                  :class="item.tone ? `puo-row--${item.tone}` : ``"
                  type="button"
                >
                  <Icon :name="item.icon" :size="20" />
                  <span class="puo-row__b">
                    <b>{{ item.label }}</b>
                    <small v-if="item.hint">{{ item.hint }}</small>
                  </span>
                  <span v-if="item.value" class="puo-row__v">{{ item.value }}</span>
                  <Icon v-if="item.chevron" name="chevron-right" :size="18" />
                </button>
              </div>
            </template>
            <div v-if="remember" class="ov-remember">
              <span>Remember my choice</span>
              <i class="puo-switch"></i>
            </div>
            <button v-if="foot" class="puo-link" type="button"><Icon :name="footIcon ?? `export`" :size="18" /> {{ foot }}</button>
          </template>
          <template v-else-if="kind === `slot`">
            <div class="puo-group ov-slots">
              <button
                v-for="(slot, index) in slots"
                :key="slot.label"
                class="ov-slot"
                :class="{ 'ov-slot--on': index === selected }"
                type="button"
              >
                <span class="puo-radio" :class="{ 'puo-radio--on': index === selected }"></span>
                <span class="ov-slot__l">{{ slot.label }}</span>
                <em v-if="slot.here" class="ov-slot__tag">Now</em>
                <em v-if="slot.late" class="ov-slot__tag ov-slot__tag--late">{{ slot.late }}</em>
                <b class="ov-slot__t">{{ slot.eta }}</b>
              </button>
            </div>
            <p v-if="text" class="ov-note">{{ text }}</p>
            <button v-if="confirm" class="puo-go" type="button">{{ confirm }}</button>
          </template>
          <template v-else-if="kind === `radio`">
            <div class="puo-group">
              <button
                v-for="(option, index) in options"
                :key="option.label"
                class="puo-row"
                :class="{ 'puo-row--on': index === selected }"
                type="button"
              >
                <span class="puo-radio" :class="{ 'puo-radio--on': index === selected }"></span>
                <Icon v-if="`icon` in option && option.icon" :name="option.icon" :size="20" />
                <span class="puo-row__b">
                  <b>{{ option.label }}</b>
                  <small v-if="option.hint">{{ option.hint }}</small>
                </span>
                <span v-if="option.value" class="puo-row__v">{{ option.value }}</span>
              </button>
            </div>
            <div v-if="remember" class="ov-remember">
              <span>Remember my choice</span>
              <i class="puo-switch"></i>
            </div>
            <p v-if="text" class="ov-note">{{ text }}</p>
            <button v-if="confirm" class="puo-go ov-go" type="button">{{ confirm }}</button>
          </template>
          <template v-else-if="kind === `date`">
            <div class="ov-month">
              <Icon name="calendar" :size="20" />
              <b>November 2026</b>
              <button class="puo-icon" type="button" aria-label="Previous month">
                <Icon name="chevron-left" :size="20" />
              </button>
              <button class="puo-icon" type="button" aria-label="Next month">
                <Icon name="chevron-right" :size="20" />
              </button>
            </div>
            <div class="ov-cal">
              <span v-for="(weekday, index) in [`S`, `M`, `T`, `W`, `T`, `F`, `S`]" :key="index" class="ov-cal__w">{{ weekday }}</span>
              <span
                v-for="day in monthDays"
                :key="day"
                class="ov-cal__d"
                :class="{ 'ov-cal__d--on': day === 12, 'ov-cal__d--past': day < 12 }"
              >{{ day }}</span>
            </div>
            <p class="ov-note">Thu, Nov 12 · back time shows up once destinations are added</p>
            <div class="puo-pair">
              <button class="puo-sec" type="button">Today</button>
              <button class="puo-go" type="button">Confirm</button>
            </div>
          </template>
          <template v-else-if="kind === `time`">
            <div class="ov-wheel">
              <div class="ov-wheel__col">
                <span v-for="hour in hourOptions" :key="hour" :class="{ on: hour === `9` }">{{ hour }}</span>
              </div>
              <b>:</b>
              <div class="ov-wheel__col">
                <span v-for="minute in minuteOptions" :key="minute" :class="{ on: minute === `00` }">{{ minute }}</span>
              </div>
              <div class="ov-wheel__col ov-wheel__col--ap">
                <span></span>
                <span></span>
                <span class="on">AM</span>
                <span>PM</span>
                <span></span>
              </div>
              <i class="ov-wheel__band"></i>
            </div>
            <p class="ov-note">Starts Thu, Nov 12 at 9:00 AM · back time shows up once destinations are added</p>
            <div class="puo-pair">
              <button class="puo-sec" type="button">Now</button>
              <button class="puo-go" type="button">Confirm</button>
            </div>
          </template>
          <template v-else-if="kind === `voice`">
            <div class="ov-voice">
              <span class="ov-voice__ring">
                <span class="ov-voice__mic">
                  <Icon name="mic" :size="34" />
                </span>
              </span>
              <b>Tell your destination now</b>
              <p class="ov-voice__heard">“200 East 61st…”</p>
              <button class="puo-chip" type="button">English (United States) <Icon name="chevron-down" :size="16" /></button>
            </div>
            <p class="ov-note">Google Speech Services converts audio to text and shares the text with this app.</p>
            <button class="puo-sec ov-go" type="button"><Icon name="keyboard" :size="20" /> Type instead</button>
          </template>
          <template v-else-if="kind === `progress`">
            <div class="puo-hero puo-hero--md ov-hero">
              <span class="puo-hero__k">Back at the depot</span>
              <span class="puo-hero__v">12:46 <small>→ 12:37</small></span>
              <span class="puo-hero__m">15 destinations · 17 mi · finding the fastest order</span>
            </div>
            <div class="ov-bar">
              <i></i>
            </div>
            <div class="puo-group">
              <div v-for="(step, index) in progressSteps" :key="step" class="puo-row" :class="{ 'puo-row--go': index === 0 }">
                <Icon :name="index === 0 ? `check` : index === 1 ? `refresh` : `clock`" :size="20" />
                <span class="puo-row__b">
                  <b>{{ step }}</b>
                </span>
                <span class="puo-row__v">{{ index === 0 ? `Done` : index === 1 ? `Now` : `` }}</span>
              </div>
            </div>
          </template>
        </template>
      </section>
    </template>
  </PuoShell>
</template>

<style scoped>
.ov-badge {
  background: var(--p-s2);
  width: 56px;
  height: 56px;
  color: var(--p-blue);
  border-radius: 16px;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.ov-badge--bad {
  background: color-mix(in srgb, var(--p-bad) 18%, transparent);
  color: var(--p-bad);
}
.ov-title {
  margin-top: 16px;
  font-size: 22px;
  line-height: 28px;
}
.ov-text {
  color: var(--p-ink-2);
  margin: 8px 0 0;
  font-size: 15px;
  line-height: 22px;
}
.ov-facts {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 16px;
  display: grid;
}
.ov-facts span {
  border-left: 1px solid var(--p-line);
  flex-direction: column;
  padding: 4px 0 4px 12px;
  display: flex;
}
.ov-facts span:first-child {
  border-left: none;
  padding-left: 0;
}
.ov-facts small {
  color: var(--p-ink-2);
  font-size: 12px;
  line-height: 16px;
}
.ov-facts b {
  white-space: nowrap;
  font-size: 22px;
  line-height: 28px;
}
.ov-pair {
  margin-top: 24px;
}
.ov-go {
  width: 100%;
  margin-top: 16px;
}
.ov-remember {
  justify-content: space-between;
  align-items: center;
  min-height: 56px;
  margin-top: 8px;
  font-size: 15px;
  font-weight: 600;
  display: flex;
}
.ov-note {
  color: var(--p-ink-2);
  margin: 12px 0 16px;
  font-size: 13px;
  line-height: 18px;
}
.ov-slots {
  margin-top: 0;
}
.ov-slot {
  border: none;
  border-bottom: 1px solid var(--p-line);
  width: 100%;
  min-height: 44px;
  color: var(--p-ink);
  text-align: left;
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 8px;
  padding: 0;
  display: flex;
}
.ov-slot:last-child {
  border-bottom: none;
}
.ov-slot .puo-radio {
  width: 20px;
  height: 20px;
  margin-right: 4px;
}
.ov-slot__l {
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
}
.ov-slot__tag {
  background: var(--p-s2);
  color: var(--p-ink-2);
  border-radius: 6px;
  flex: none;
  padding: 0 6px;
  font-size: 12px;
  font-style: normal;
  font-weight: 800;
  line-height: 20px;
}
.ov-slot__tag--late {
  background: color-mix(in srgb, var(--p-bad) 18%, transparent);
  color: var(--p-bad);
}
.ov-slot__t {
  text-align: right;
  flex: none;
  width: 44px;
  font-size: 14px;
}
.ov-month {
  color: var(--p-ink-2);
  align-items: center;
  gap: 12px;
  display: flex;
}
.ov-month b {
  color: var(--p-ink);
  flex: 1;
  font-size: 17px;
}
.ov-cal {
  text-align: center;
  grid-template-columns: repeat(7, 1fr);
  margin-top: 12px;
  display: grid;
}
.ov-cal__w {
  height: 32px;
  color: var(--p-ink-3);
  font-size: 12px;
  font-weight: 700;
  line-height: 32px;
}
.ov-cal__d {
  border-radius: 50%;
  justify-self: center;
  width: 44px;
  height: 44px;
  font-size: 15px;
  font-weight: 600;
  line-height: 44px;
}
.ov-cal__d--past {
  color: var(--p-ink-3);
}
.ov-cal__d--on {
  background: var(--p-go);
  color: var(--p-go-ink);
  font-weight: 800;
}
.ov-wheel {
  justify-content: center;
  align-items: center;
  gap: 16px;
  height: 220px;
  display: flex;
  position: relative;
}
.ov-wheel > b {
  font-size: 34px;
}
.ov-wheel__col {
  z-index: 1;
  flex-direction: column;
  align-items: center;
  width: 72px;
  display: flex;
  position: relative;
}
.ov-wheel__col span {
  height: 44px;
  color: var(--p-ink-3);
  font-size: 22px;
  line-height: 44px;
}
.ov-wheel__col span:first-child,
.ov-wheel__col span:last-child {
  opacity: 0.45;
}
.ov-wheel__col span.on {
  color: var(--p-ink);
  font-size: 34px;
  font-weight: 700;
}
.ov-wheel__col--ap span.on {
  font-size: 22px;
}
.ov-wheel__band {
  border-top: 1px solid var(--p-line);
  border-bottom: 1px solid var(--p-line);
  height: 44px;
  position: absolute;
  top: 88px;
  left: 0;
  right: 0;
}
.ov-voice {
  text-align: center;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px 0 8px;
  display: flex;
}
.ov-voice__ring {
  background: color-mix(in srgb, var(--p-go) 16%, transparent);
  width: 128px;
  height: 128px;
  box-shadow: 0 0 0 16px color-mix(in srgb, var(--p-go) 8%, transparent);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.ov-voice__mic {
  background: var(--p-go);
  width: 84px;
  height: 84px;
  color: var(--p-go-ink);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.ov-voice > b {
  margin-top: 16px;
  font-size: 20px;
}
.ov-voice__heard {
  color: var(--p-blue);
  margin: 0;
  font-size: 22px;
  font-weight: 600;
}
.ov-hero {
  margin: 0;
}
.ov-hero .puo-hero__v small {
  color: var(--p-ok);
}
.ov-bar {
  background: var(--p-s2);
  border-radius: 4px;
  height: 8px;
  margin: 16px 0 8px;
}
.ov-bar i {
  background: var(--p-go);
  border-radius: 4px;
  width: 55%;
  height: 100%;
  display: block;
}
</style>
