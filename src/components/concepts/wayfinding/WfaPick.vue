<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import WfaFrame from '@/components/concepts/wayfinding/WfaFrame.vue'

interface PickOption {
  label: string
  hint?: string
  art?: string
}

withDefaults(
  defineProps<{
    crumb?: string
    kicker?: string
    verb?: string
    options?: PickOption[]
    selected?: number
    kind?: string
    value?: number
    unit?: string
    presets?: number[]
    range?: [number, number]
    note?: string
    confirm?: string
    preview?: string
  }>(),
  {
    options: () => [],
    selected: 0,
    kind: `list`,
  },
)
</script>

<template>
  <WfaFrame :crumb="crumb" time="8:40">
    <section class="wfa-body">
      <p v-if="kicker" class="wfa-kicker">{{ kicker }}</p>
      <h1 class="wfa-verb wfa-verb--mid">{{ verb }}</h1>
      <div v-if="preview" class="wp-prev">
        <template v-if="preview === `plate` || preview === `speed` || preview === `app`">
          <div class="wp-plate">
            <span class="wp-plate__i">
              <Icon name="turn-right" :size="36" :stroke="2.6" />
            </span>
            <span class="wp-plate__t">
              <small>Turn right in</small>
              <b>0.2 mi</b>
              <small>onto E 61st St</small>
            </span>
            <span v-if="preview === `speed`" class="wp-sign">
              <b>30</b>
            </span>
          </div>
          <span v-if="preview === `speed`" class="wp-cap">You drive 34 mph · limit 30</span>
          <span v-else class="wp-cap">Proof of delivery and guidance in one app</span>
        </template>
        <div v-else-if="preview === `colors`" class="wp-duo">
          <div class="wp-mini wp-mini--day">
            <Icon name="turn-right" :size="24" :stroke="2.6" />
            <span>By day</span>
          </div>
          <div class="wp-mini wp-mini--night">
            <Icon name="turn-right" :size="24" :stroke="2.6" />
            <span>At night</span>
          </div>
        </div>
        <div v-else class="wp-trip">
          <span class="wp-trip__home">
            <Icon name="home" :size="18" />
          </span>
          <i class="wp-trip__line"></i>
          <span v-for="dot in 4" :key="dot" class="wp-trip__dot" :class="{ hot: preview === `mode` && dot === 1 }"></span>
          <span class="wp-trip__end">
            <Icon name="flag" :size="18" />
          </span>
        </div>
      </div>
      <div v-if="kind === `list`" class="wfa-opts" :class="{ 'wp-low': preview }">
        <button
          v-for="(option, index) in options"
          :key="option.label"
          class="wfa-opt"
          :class="{ 'wfa-opt--on': index === selected, 'wp-tight': options.length > 5 }"
          type="button"
        >
          <span class="wfa-opt__t">{{ option.label }}<small v-if="option.hint">{{ option.hint }}</small></span>
          <span class="wfa-opt__dot">
            <Icon v-if="index === selected" name="check" :size="16" :stroke="3" />
          </span>
        </button>
      </div>
      <div v-else-if="kind === `tiles`" class="wp-tiles">
        <button
          v-for="(option, index) in options"
          :key="option.label"
          class="wp-tile"
          :class="{ on: index === selected }"
          type="button"
        >
          <span class="wp-tile__art" :class="`wp-art--${option.art}`">
            <i></i>
            <i></i>
            <i></i>
          </span>
          <span class="wp-tile__t">
            <b>{{ option.label }}</b>
            <small>{{ option.hint }}</small>
          </span>
          <span v-if="index === selected" class="wp-tile__check">
            <Icon name="check" :size="16" :stroke="3" />
          </span>
        </button>
      </div>
      <div v-else-if="kind === `time`" class="wp-time">
        <div
          v-for="[label, amount] in [[`Hours`, `0`], [`Minutes`, `05`], [`Seconds`, `00`]]"
          :key="label"
          class="wp-time__col"
          :class="{ on: label === `Minutes` }"
        >
          <button type="button" :aria-label="`More ${label}`">
            <Icon name="plus" :size="20" :stroke="2.6" />
          </button>
          <b>{{ amount }}</b>
          <span>{{ label }}</span>
          <button type="button" :aria-label="`Fewer ${label}`">
            <Icon name="minus" :size="20" :stroke="2.6" />
          </button>
        </div>
      </div>
      <div v-else class="wp-num">
        <button type="button" aria-label="Less">
          <Icon name="minus" :size="24" :stroke="2.6" />
        </button>
        <label class="wp-num__field">
          <b>{{ value }}<i class="wp-caret"></i></b>
          <small>{{ unit }}</small>
        </label>
        <button type="button" aria-label="More">
          <Icon name="plus" :size="24" :stroke="2.6" />
        </button>
      </div>
      <div v-if="kind === `number`" class="wp-keys">
        <button
          v-for="key in [`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, ``, `0`]"
          :key="key"
          type="button"
          :disabled="!key"
        >{{ key }}</button>
        <button type="button" aria-label="Delete">
          <Icon name="chevron-left" :size="22" :stroke="2.6" />
        </button>
      </div>
      <div v-if="kind === `number` && range" class="wp-track">
        <i :style="{ width: `${(value - range[0]) / (range[1] - range[0]) * 100}%` }"></i>
        <span :style="{ left: `${(value - range[0]) / (range[1] - range[0]) * 100}%` }"></span>
      </div>
      <div v-if="kind === `number` && range" class="wp-ends">
        <span>{{ range[0] }}</span>
        <span>{{ range[1] }}</span>
      </div>
      <div v-if="presets" class="wp-presets">
        <button v-for="preset in presets" :key="preset" type="button" :class="{ on: preset === value }">{{ preset }}{{ kind === `time` ? ` min` : `` }}</button>
      </div>
      <p v-if="note" class="wfa-sub wp-note">{{ note }}</p>
    </section>
    <footer v-if="options.length < 6" class="wfa-foot">
      <button class="wfa-btn" type="button"><Icon name="check" :size="20" :stroke="2.6" /> {{ confirm || `Done` }}</button>
    </footer>
  </WfaFrame>
</template>

<style scoped>
.wp-prev {
  flex-direction: column;
  gap: 12px;
  margin-top: 24px;
  display: flex;
}
.wp-plate {
  color: #fff;
  background: #1e2b48;
  border-radius: 24px;
  align-items: center;
  gap: 16px;
  padding: 16px;
  display: flex;
}
.wp-plate__i {
  background: var(--w-route);
  border-radius: 18px;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 64px;
  height: 64px;
  display: inline-flex;
}
.wp-plate__t {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.wp-plate__t small {
  color: #ffffffb3;
  font-size: 13px;
}
.wp-plate__t b {
  font-size: 32px;
  font-weight: 800;
  line-height: 36px;
}
.wp-sign {
  color: #1e2b48;
  background: #fff;
  border: 6px solid #e5483b;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 56px;
  height: 56px;
  font-size: 20px;
  display: inline-flex;
}
.wp-cap {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 600;
}
.wp-duo {
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  display: grid;
}
.wp-mini {
  border-radius: 20px;
  flex-direction: column;
  gap: 24px;
  height: 120px;
  padding: 16px;
  font-size: 15px;
  font-weight: 700;
  display: flex;
}
.wp-mini :deep(svg) {
  background: var(--w-route);
  color: #fff;
  box-sizing: content-box;
  border-radius: 12px;
  padding: 8px;
}
.wp-mini--day {
  color: #1e2b48;
  background: #eef1f6;
}
.wp-mini--night {
  color: #fff;
  background: #0e1420;
}
.wp-trip {
  background: var(--w-paper-2);
  border-radius: 20px;
  justify-content: space-between;
  align-items: center;
  height: 72px;
  padding: 0 16px;
  display: flex;
  position: relative;
}
.wp-trip__line {
  background: var(--w-route);
  border-radius: 2px;
  height: 4px;
  margin-top: -2px;
  position: absolute;
  top: 50%;
  left: 32px;
  right: 32px;
}
.wp-trip__home,
.wp-trip__end {
  background: var(--w-deep);
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 36px;
  height: 36px;
  display: inline-flex;
  position: relative;
}
.wp-trip__dot {
  border: 3px solid var(--w-paper-2);
  background: var(--w-pin);
  border-radius: 50%;
  width: 16px;
  height: 16px;
  position: relative;
}
.wp-trip__dot.hot {
  width: 24px;
  height: 24px;
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--w-pin) 25%, transparent);
}
.wp-low {
  margin-top: 32px;
}
.wp-tight {
  min-height: 56px;
  padding-top: 8px;
  padding-bottom: 8px;
}
.wp-tiles {
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 24px;
  display: grid;
}
.wp-tile {
  border: 1.5px solid var(--w-line);
  background: var(--w-paper);
  text-align: left;
  color: var(--w-ink);
  cursor: pointer;
  border-radius: 16px;
  flex-direction: column;
  padding: 0;
  display: flex;
  position: relative;
  overflow: hidden;
}
.wp-tile.on {
  border: 2.5px solid var(--w-ink);
}
.wp-tile__art {
  height: 120px;
  position: relative;
  overflow: hidden;
}
.wp-tile__art i {
  display: block;
  position: absolute;
}
.wp-tile__art i:first-child {
  width: 140%;
  height: 8px;
  top: 46%;
  left: -20%;
  transform: rotate(-14deg);
}
.wp-tile__art i:nth-child(2) {
  width: 8px;
  height: 140%;
  top: -20%;
  left: 40%;
  transform: rotate(14deg);
}
.wp-tile__art i:nth-child(3) {
  border-radius: 8px;
  width: 40px;
  height: 32px;
  top: 16px;
  right: 12px;
}
.wp-art--normal {
  background: #eef0ec;
}
.wp-art--normal i:nth-child(-n + 2) {
  background: #fff;
  box-shadow: 0 0 0 1px #d9dce3;
}
.wp-art--normal i:nth-child(3) {
  background: #cfe5b8;
}
.wp-art--satellite {
  background:
    radial-gradient(60% 50% at 30% 30%, #4c6b3c, #0000), radial-gradient(60% 60% at 80% 70%, #5b5446, #0000), #2f3d2c;
}
.wp-art--satellite i:nth-child(-n + 2) {
  background: #a096828c;
}
.wp-art--satellite i:nth-child(3) {
  background: #3d5a37;
}
.wp-art--hybrid {
  background:
    radial-gradient(60% 50% at 30% 30%, #4c6b3c, #0000), radial-gradient(60% 60% at 80% 70%, #5b5446, #0000), #2f3d2c;
}
.wp-art--hybrid i:nth-child(-n + 2) {
  background: #f4c94a;
  box-shadow: 0 0 0 1px #0000004d;
}
.wp-art--hybrid i:nth-child(3) {
  background: #3d5a37;
}
.wp-art--terrain {
  background: repeating-radial-gradient(circle at 70% 40%, #e8e0cc 0 10px, #ddd3ba 10px 12px), #e8e0cc;
}
.wp-art--terrain i:nth-child(-n + 2) {
  background: #fff;
}
.wp-art--terrain i:nth-child(3) {
  background: #b9d39c;
}
.wp-tile__t {
  flex-direction: column;
  padding: 12px;
  display: flex;
}
.wp-tile__t b {
  font-size: 17px;
}
.wp-tile__t small {
  color: var(--w-ink-2);
  font-size: 13px;
  line-height: 18px;
}
.wp-tile__check {
  background: var(--w-go);
  width: 28px;
  height: 28px;
  color: var(--w-go-ink);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: absolute;
  top: 8px;
  left: 8px;
}
.wp-time {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 32px;
  display: grid;
}
.wp-time__col {
  background: var(--w-paper-2);
  border-radius: 20px;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 0;
  display: flex;
}
.wp-time__col.on {
  background: var(--w-deep);
  color: #fff;
}
.wp-time__col button {
  width: 48px;
  height: 48px;
  color: inherit;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wp-time__col b {
  font-variant-numeric: tabular-nums;
  font-size: 48px;
  font-weight: 800;
  line-height: 56px;
}
.wp-time__col span {
  opacity: 0.7;
  font-size: 13px;
  font-weight: 700;
}
.wp-num {
  justify-content: space-between;
  align-items: center;
  margin-top: 32px;
  display: flex;
}
.wp-num button {
  border: 1.5px solid var(--w-line);
  background: var(--w-paper);
  width: 64px;
  height: 64px;
  color: var(--w-ink);
  cursor: pointer;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wp-num__field {
  border: 1.5px solid var(--w-navy);
  min-width: 152px;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--w-navy) 18%, transparent);
  border-radius: 20px;
  flex-direction: column;
  align-items: center;
  padding: 4px 16px 8px;
  display: flex;
}
.wp-caret {
  vertical-align: -6px;
  background: var(--w-navy);
  width: 3px;
  height: 56px;
  margin-left: 4px;
  display: inline-block;
}
.wp-keys {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 24px;
  display: grid;
}
.wp-keys button {
  background: var(--w-paper-2);
  height: 44px;
  color: var(--w-ink);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  border: none;
  border-radius: 12px;
  justify-content: center;
  align-items: center;
  font-size: 20px;
  font-weight: 700;
  display: inline-flex;
}
.wp-keys button:disabled {
  background: 0 0;
}
.wp-num b {
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  font-size: 64px;
  font-weight: 800;
  line-height: 72px;
}
.wp-num small {
  color: var(--w-ink-2);
  font-size: 15px;
  font-weight: 600;
}
.wp-track {
  background: var(--w-paper-3);
  border-radius: 4px;
  height: 8px;
  margin-top: 32px;
  position: relative;
}
.wp-track i {
  background: var(--w-go);
  border-radius: 4px;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
}
.wp-track span {
  border: 3px solid var(--w-go);
  background: #fff;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  margin-left: -16px;
  position: absolute;
  top: -12px;
  box-shadow: 0 2px 6px #1e2b4833;
}
.wp-ends {
  color: var(--w-ink-3);
  justify-content: space-between;
  margin-top: 12px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
}
.wp-presets {
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  gap: 8px;
  margin-top: 24px;
  display: grid;
}
.wp-presets button {
  border: 1.5px solid var(--w-line);
  background: var(--w-paper);
  height: 44px;
  color: var(--w-ink);
  cursor: pointer;
  border-radius: 22px;
  font-size: 15px;
  font-weight: 700;
}
.wp-presets button.on {
  border-color: var(--w-ink);
  background: var(--w-deep);
  color: #fff;
}
.wp-note {
  margin-top: 24px;
}
</style>
