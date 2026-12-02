<script setup lang="ts">
import { useInDarkScope } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import WfaFrame from '@/components/concepts/wayfinding/WfaFrame.vue'

withDefaults(
  defineProps<{
    page?: string
    optimization?: boolean
  }>(),
  {
    optimization: true,
  },
)
const isDark = useInDarkScope()
const statuses = demoDestinations.map((_, index) => (index < 3 ? `completed` : `pending`))
</script>

<template>
  <WfaFrame v-if="page === `hub`" crumb="Settings" act="Help" time="8:40">
    <section class="wfa-body">
      <p class="wfa-kicker">Joe Hart · Vehicle 104</p>
      <h1 class="wfa-verb wfa-verb--mid">Set up the app.</h1>
    </section>
    <section class="wst-levels">
      <button class="wst-lvl" type="button">
        <span class="wst-lvl__t">
          <span class="wst-lvl__k">Account</span>
          <b>Mobile Free</b>
          <small>Subscription · upgrade to remove limits</small>
        </span>
        <Icon name="chevron-right" :size="20" />
      </button>
      <button class="wst-lvl" type="button">
        <span class="wst-lvl__t">
          <span class="wst-lvl__k">Look</span>
          <b>System theme</b>
          <small>Imperial · English</small>
        </span>
        <Icon name="chevron-right" :size="20" />
      </button>
      <button class="wst-lvl" type="button">
        <span class="wst-lvl__t">
          <span class="wst-lvl__k">Map</span>
          <b>Normal map</b>
          <small>Immersive view · clusters at 100</small>
        </span>
        <Icon name="chevron-right" :size="20" />
      </button>
      <button class="wst-lvl" type="button">
        <span class="wst-lvl__t">
          <span class="wst-lvl__k">New routes</span>
          <b>Optimized routes</b>
          <small>End anywhere · 5 min service · one route</small>
        </span>
        <Icon name="chevron-right" :size="20" />
      </button>
      <button class="wst-lvl" type="button">
        <span class="wst-lvl__t">
          <span class="wst-lvl__k">Driving</span>
          <b>Route4Me navigation</b>
          <small>Continuous · live traffic · speed alerts</small>
        </span>
        <Icon name="chevron-right" :size="20" />
      </button>
    </section>
  </WfaFrame>
  <WfaFrame v-else-if="page === `look`" crumb="Settings · Look" time="8:40">
    <section class="wfa-body">
      <h1 class="wfa-verb wfa-verb--mid">Set the look.</h1>
      <p class="wfa-sec">Theme</p>
      <div class="wfa-rows">
        <div class="wfa-row">
          <span class="wfa-row__t">Match system theme<small>Follow the phone’s light and dark mode</small></span>
          <span class="wfa-toggle"></span>
        </div>
      </div>
      <div class="wst-themes">
        <button type="button" :class="{ on: !isDark }">
          <span class="wst-th wst-th--light">
            <i></i>
            <i></i>
            <i></i>
          </span>
          <b>Light</b>
        </button>
        <button type="button" :class="{ on: isDark }">
          <span class="wst-th wst-th--dark">
            <i></i>
            <i></i>
            <i></i>
          </span>
          <b>Dark</b>
        </button>
      </div>
      <p class="wfa-sec">Units</p>
      <div class="wfa-seg wst-seg">
        <button type="button" class="on">Imperial · mi</button>
        <button type="button">Metric · km</button>
      </div>
      <p class="wfa-sec">Language</p>
      <div class="wfa-rows">
        <button class="wfa-row" type="button">
          <Icon name="message" :size="20" />
          <span class="wfa-row__t">Language</span>
          <span class="wfa-row__v">English</span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
      </div>
    </section>
  </WfaFrame>
  <WfaFrame v-else-if="page === `map`" crumb="Settings · Map" time="8:40">
    <section class="wfa-body">
      <h1 class="wfa-verb wfa-verb--mid">Set up the map.</h1>
      <div class="wfa-rows wst-gap">
        <div class="wfa-row">
          <span class="wfa-row__t">Immersive route view<small>Show the route on a full, tilted map</small></span>
          <span class="wfa-toggle on"></span>
        </div>
        <button class="wfa-row" type="button">
          <span class="wfa-row__t">Map type</span>
          <span class="wfa-row__v">Normal</span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
        <div class="wfa-row">
          <span class="wfa-row__t">Simple markers<small>Circles on routes over 100 destinations</small></span>
          <span class="wfa-toggle on"></span>
        </div>
        <div class="wfa-row">
          <span class="wfa-row__t">Marker clustering<small>Group nearby markers into one</small></span>
          <span class="wfa-toggle on"></span>
        </div>
        <button class="wfa-row" type="button">
          <span class="wfa-row__t">Clustering threshold<small>Destinations before markers group</small></span>
          <span class="wfa-row__v">100 destinations</span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
      </div>
    </section>
    <div class="wfa-strip wst-prev">
      <MapView class="wfa-strip__map" :statuses="statuses" :current="3" started :pad="20" dots />
      <span class="wfa-strip__tag">Preview · Normal</span>
    </div>
  </WfaFrame>
  <WfaFrame v-else-if="page === `route`" crumb="Settings · New routes" time="8:40">
    <section class="wfa-body">
      <h1 class="wfa-verb wfa-verb--mid">Set route defaults.</h1>
      <p class="wfa-sec">General</p>
      <div class="wfa-rows">
        <button class="wfa-row" type="button">
          <Icon name="timer" :size="20" />
          <span class="wfa-row__t">Service time<small>Default time at each new destination</small></span>
          <span class="wfa-row__v">0h 05m</span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
      </div>
      <p class="wfa-sec">Optimization</p>
      <div class="wfa-rows">
        <div class="wfa-row">
          <Icon name="route" :size="20" />
          <span class="wfa-row__t">Optimize destination order<small>Shortest drive order</small></span>
          <span class="wfa-toggle" :class="{ on: optimization }"></span>
        </div>
        <button class="wfa-row" type="button">
          <Icon name="flag" :size="20" />
          <span class="wfa-row__t">Route end<small v-if="!optimization">Destinations keep the order you add them</small></span>
          <span v-if="optimization" class="wfa-row__v">End anywhere</span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
      </div>
      <template v-if="optimization">
        <p class="wfa-sec">Multiple routes</p>
        <div class="wfa-rows">
          <div class="wfa-row">
            <Icon name="layers" :size="20" />
            <span class="wfa-row__t">Split into several routes<small>Divide a long route into parts</small></span>
            <span class="wfa-toggle"></span>
          </div>
        </div>
      </template>
    </section>
  </WfaFrame>
  <WfaFrame v-else crumb="Settings · Driving" time="8:40">
    <section class="wfa-body">
      <h1 class="wfa-verb wfa-verb--mid">Set up driving.</h1>
      <p class="wfa-sec">Navigation</p>
      <div class="wfa-rows">
        <button class="wfa-row" type="button">
          <Icon name="navigate" :size="20" />
          <span class="wfa-row__t">Navigation app<small>Route4Me in-app navigation</small></span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
        <button class="wfa-row" type="button">
          <Icon name="route" :size="20" />
          <span class="wfa-row__t">Navigation mode<small>Continuous, through every destination</small></span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
      </div>
      <p class="wfa-sec">Map and display</p>
      <div class="wfa-rows">
        <div class="wfa-row">
          <Icon name="alert" :size="20" />
          <span class="wfa-row__t">Live traffic<small>Show real-time traffic on the map</small></span>
          <span class="wfa-toggle on"></span>
        </div>
        <button class="wfa-row" type="button">
          <Icon name="layers" :size="20" />
          <span class="wfa-row__t">Color scheme</span>
          <span class="wfa-row__v">Auto</span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
        <button class="wfa-row" type="button">
          <Icon name="alert-circle" :size="20" />
          <span class="wfa-row__t">Speed limit</span>
          <span class="wfa-row__v">When speeding</span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
      </div>
    </section>
  </WfaFrame>
</template>

<style scoped>
.wst-levels {
  margin: 24px var(--w-g) 0;
  border-top: 1px solid var(--w-line);
  flex-direction: column;
  display: flex;
}
.wst-lvl {
  border: none;
  border-bottom: 1px solid var(--w-line);
  text-align: left;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  display: flex;
}
.wst-lvl > svg {
  color: var(--w-ink-3);
  flex: none;
}
.wst-lvl__t {
  flex-direction: column;
  flex: 1;
  gap: 2px;
  min-width: 0;
  display: flex;
}
.wst-lvl__k {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
}
.wst-lvl__t b {
  font-size: 20px;
  font-weight: 800;
  line-height: 26px;
}
.wst-lvl__t small {
  color: var(--w-ink-2);
  font-size: 13px;
  line-height: 18px;
}
.wst-prev {
  height: 140px;
}
.wst-gap {
  margin-top: 24px;
}
.wst-themes {
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
  display: grid;
}
.wst-themes button {
  border: 1.5px solid var(--w-line);
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  border-radius: 16px;
  flex-direction: column;
  gap: 8px;
  padding: 8px 8px 12px;
  font-size: 15px;
  display: flex;
}
.wst-themes button.on {
  border: 2.5px solid var(--w-go);
}
.wst-th {
  border-radius: 10px;
  height: 72px;
  display: block;
  position: relative;
  overflow: hidden;
}
.wst-th i {
  border-radius: 4px;
  height: 8px;
  position: absolute;
  left: 10px;
}
.wst-th i:first-child {
  width: 60%;
  top: 12px;
}
.wst-th i:nth-child(2) {
  width: 40%;
  top: 28px;
}
.wst-th i:nth-child(3) {
  border-radius: 9px;
  height: 18px;
  bottom: 10px;
  right: 10px;
}
.wst-th--light {
  background: #f3f5f9;
}
.wst-th--light i {
  background: #1e2b48;
}
.wst-th--light i:nth-child(2) {
  background: #8a93a6;
}
.wst-th--dark {
  background: #111827;
}
.wst-th--dark i {
  background: #f3f5f8;
}
.wst-th--dark i:nth-child(2) {
  background: #7d889e;
}
.wst-th i:nth-child(3) {
  background: #80bf00;
}
.wst-seg {
  margin-top: 8px;
}
</style>

<style>
.wfo {
  --w-ink: #1e2b48;
  --w-ink-2: #5b6478;
  --w-ink-3: #8a93a6;
  --w-paper: #fff;
  --w-paper-2: #f3f5f9;
  --w-line: #e4e8f0;
  --w-navy: #333e94;
  --w-go: #80bf00;
  --w-go-ink: #fff;
  --w-pin: #ff6400;
  --w-route: #3f7fe8;
  --w-red: #c4291d;
  --w-g: 24px;
  --c-route: #3f7fe8;
  --c-pin: #ff6400;
  --c-success: #80bf00;
  background: var(--w-paper);
  color: var(--w-ink);
  flex-direction: column;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  display: flex;
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.wfo > * {
  flex-shrink: 0;
}
.wfo--dark {
  background: var(--w-ink);
  color: #fff;
}
.wfo button {
  font-family: inherit;
}
.wfo .map__num {
  display: none;
}
.wfo-fill {
  position: absolute;
  inset: 0;
}
.wfo-top {
  height: 48px;
  margin: 50px calc(var(--w-g) - 12px) 0;
  align-items: center;
  gap: 4px;
  display: flex;
}
.wfo-top__btn {
  width: 48px;
  height: 48px;
  color: inherit;
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.wfo-top__crumb {
  min-width: 0;
  height: 48px;
  color: inherit;
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: 1;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  display: inline-flex;
}
.wfo-top__me {
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  display: inline-flex;
}
.wfo-top__me span {
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 36px;
  height: 36px;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
}
.wfo-top__level {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  font-weight: 700;
  overflow: hidden;
}
.wfo-cells {
  margin: 4px var(--w-g) 0;
  gap: 4px;
  display: grid;
}
.wfo-cells i {
  background: var(--w-line);
  border-radius: 3px;
  height: 6px;
}
.wfo-cells i.on {
  background: var(--w-go);
}
.wfo-cells i.now {
  background: var(--w-pin);
}
.wfo--dark .wfo-cells i {
  background: #ffffff2e;
}
.wfo--dark .wfo-cells i.on {
  background: var(--w-go);
}
.wfo-body {
  padding: 24px var(--w-g) 0;
  flex-direction: column;
  display: flex;
}
.wfo-body--tight {
  padding-top: 16px;
}
.wfo-grow {
  flex: auto;
  min-height: 0;
  overflow: hidden;
}
.wfo-kicker {
  color: var(--w-ink-2);
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
}
.wfo--dark .wfo-kicker {
  color: #ffffffb3;
}
.wfo-verb {
  letter-spacing: -0.03em;
  margin: 8px 0 0;
  font-size: 48px;
  font-weight: 800;
  line-height: 52px;
}
.wfo-verb--mid {
  letter-spacing: -0.02em;
  font-size: 32px;
  line-height: 38px;
}
.wfo-verb-s {
  color: var(--w-ink-2);
  margin: 16px 0 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 28px;
}
.wfo-addr {
  letter-spacing: -0.03em;
  margin: 4px 0 0;
  font-size: 40px;
  font-weight: 800;
  line-height: 44px;
}
.wfo-sub {
  color: var(--w-ink-2);
  margin: 8px 0 0;
  font-size: 15px;
  line-height: 22px;
}
.wfo--dark .wfo-sub {
  color: #ffffffb3;
}
.wfo-note {
  background: #fff4ec;
  border-radius: 12px;
  gap: 8px;
  margin: 16px 0 0;
  padding: 12px 16px;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
  display: flex;
}
.wfo-note svg {
  color: var(--w-pin);
  flex: none;
  margin-top: 2px;
}
.wfo-note--info {
  background: #eef3fd;
}
.wfo-note--info svg {
  color: var(--w-route);
}
.wfo-note--bad {
  background: #fdecea;
}
.wfo-note--bad svg {
  color: var(--w-red);
}
.wfo-facts {
  border-top: 2px solid var(--w-ink);
  grid-template-columns: repeat(3, 1fr);
  margin: 24px 0 0;
  display: grid;
}
.wfo-facts div {
  padding: 12px 0 0;
}
.wfo-facts div + div {
  border-left: 1px solid var(--w-line);
  padding-left: 16px;
}
.wfo-facts dt {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}
.wfo-facts dd {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  margin: 4px 0 0;
  font-size: 24px;
  font-weight: 800;
  line-height: 32px;
}
.wfo-facts dd small {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 700;
}
.wfo-strip {
  height: 120px;
  margin: 24px var(--w-g) 0;
  border: 1px solid var(--w-line);
  background: var(--w-paper-2);
  border-radius: 16px;
  position: relative;
  overflow: hidden;
}
.wfo-strip__map {
  position: absolute;
  inset: 0;
}
.wfo-strip__tag {
  background: var(--w-ink);
  color: #fff;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 13px;
  font-weight: 700;
  position: absolute;
  bottom: 8px;
  left: 8px;
}
.wfo-strip__btns {
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
  top: 8px;
  right: 8px;
}
.wfo-round {
  border: 1px solid var(--w-line);
  background: var(--w-paper);
  width: 48px;
  height: 48px;
  color: var(--w-ink);
  cursor: pointer;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.wfo-round--float {
  border: none;
  box-shadow: 0 4px 14px #1e2b482e;
}
.wfo-round--glass {
  color: #fff;
  background: #ffffff24;
  border: none;
}
.wfo-round--on {
  background: var(--w-ink);
  color: #fff;
}
.wfo-foot {
  padding: 16px var(--w-g) 34px;
  margin-top: auto;
}
.wfo-foot--row {
  align-items: center;
  gap: 12px;
  display: flex;
}
.wfo-foot--stack {
  flex-direction: column;
  gap: 8px;
  display: flex;
}
.wfo .wfo-foot--stack > * {
  flex: none;
}
.wfo-slide {
  background: var(--w-ink);
  border-radius: 36px;
  align-items: center;
  height: 72px;
  padding: 4px;
  display: flex;
  position: relative;
}
.wfo-slide__knob {
  background: var(--w-go);
  width: 64px;
  height: 64px;
  color: var(--w-go-ink);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wfo-slide__label {
  color: #fff;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  padding-left: 16px;
  font-size: 17px;
  font-weight: 700;
  overflow: hidden;
}
.wfo-slide__tap {
  color: #fff;
  cursor: pointer;
  background: #ffffff24;
  border: none;
  border-radius: 22px;
  flex: none;
  height: 44px;
  margin: 0 8px;
  padding: 0 16px;
  font-size: 15px;
  font-weight: 700;
}
.wfo-slide--off .wfo-slide__tap {
  background: var(--w-line);
  color: var(--w-ink-3);
}
.wfo-slide__label small {
  color: #ffffffa6;
  font-size: 13px;
  font-weight: 600;
  display: block;
}
.wfo-slide--off {
  background: var(--w-paper-2);
}
.wfo-slide--off .wfo-slide__knob {
  background: var(--w-line);
  color: var(--w-ink-3);
}
.wfo-slide--off .wfo-slide__label {
  color: var(--w-ink-2);
}
.wfo-slide--off .wfo-slide__label small {
  color: var(--w-ink-3);
}
.wfo--dark .wfo-slide {
  background: #ffffff1f;
}
.wfo-go,
.wfo-ghost {
  background: var(--w-go);
  min-width: 0;
  height: 56px;
  color: var(--w-go-ink);
  white-space: nowrap;
  cursor: pointer;
  border: none;
  border-radius: 28px;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  font-size: 17px;
  font-weight: 700;
  display: inline-flex;
}
.wfo-ghost {
  border: 1px solid var(--w-line);
  background: var(--w-paper);
  color: var(--w-ink);
}
.wfo--dark .wfo-ghost {
  color: #fff;
  background: 0 0;
  border-color: #ffffff3d;
}
.wfo-danger {
  background: var(--w-red);
  color: #fff;
}
.wfo-go--wide {
  width: 100%;
}
.wfo-go--off {
  background: var(--w-paper-2);
  color: var(--w-ink-3);
}
.wfo-link {
  height: 48px;
  color: var(--w-navy);
  white-space: nowrap;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 8px;
  margin-left: -12px;
  padding: 0 12px;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
}
.wfo-link + .wfo-link {
  margin-left: 0;
}
.wfo--dark .wfo-link {
  color: #fff;
}
.wfo-link--quiet {
  color: var(--w-ink);
  text-underline-offset: 4px;
  text-decoration: underline;
}
.wfo-link--end {
  margin-left: auto !important;
}
.wfo-link--danger {
  color: var(--w-red);
}
.wfo-links {
  flex-wrap: wrap;
  align-items: center;
  column-gap: 8px;
  margin-top: 8px;
  display: flex;
}
.wfo-rows {
  flex-direction: column;
  display: flex;
}
.wfo-row {
  border: none;
  border-bottom: 1px solid var(--w-line);
  text-align: left;
  width: 100%;
  min-height: 56px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  display: flex;
}
.wfo-row:last-child {
  border-bottom: none;
}
.wfo-row > svg {
  color: var(--w-navy);
  flex: none;
}
.wfo-row__t {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
  display: flex;
}
.wfo-row__t small {
  color: var(--w-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 400;
  line-height: 18px;
  overflow: hidden;
}
.wfo-row__v {
  color: var(--w-ink);
  font-variant-numeric: tabular-nums;
  flex: none;
  font-size: 15px;
  font-weight: 700;
}
.wfo-row__end {
  color: var(--w-ink-3);
  flex: none;
}
.wfo-row--danger,
.wfo-row--danger > svg {
  color: var(--w-red);
}
.wfo-row--go > svg {
  color: var(--w-go-ink);
}
.wfo-ico {
  background: var(--w-paper-2);
  width: 40px;
  height: 40px;
  color: var(--w-navy);
  border-radius: 12px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wfo-ico--go {
  background: var(--w-go);
  color: var(--w-go-ink);
}
.wfo-ico--danger {
  color: var(--w-red);
  background: #fdecea;
}
.wfo-ico--done {
  background: color-mix(in srgb, var(--w-go) 22%, #fff);
  color: #4a7a00;
}
.wfo-label {
  color: var(--w-ink-2);
  margin: 24px 0 8px;
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
}
.wfo-choices {
  border-top: 1px solid var(--w-line);
  flex-direction: column;
  display: flex;
}
.wfo-choice {
  border: none;
  border-bottom: 1px solid var(--w-line);
  text-align: left;
  min-height: 56px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  display: flex;
}
.wfo-choice__dot {
  border: 2px solid var(--w-line);
  width: 24px;
  height: 24px;
  color: var(--w-go-ink);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wfo-choice.on .wfo-choice__dot {
  border-color: var(--w-go);
  background: var(--w-go);
}
.wfo-field {
  background: var(--w-paper-2);
  min-height: 56px;
  color: var(--w-ink);
  border-radius: 16px;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  display: flex;
}
.wfo-field > svg {
  color: var(--w-ink-2);
  flex: none;
}
.wfo-field__t {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  font-size: 17px;
  font-weight: 700;
  line-height: 24px;
  display: flex;
}
.wfo-field__t small {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}
.wfo-field__t--ph {
  color: var(--w-ink-3);
  font-weight: 500;
}
.wfo-field--focus {
  background: var(--w-paper);
  box-shadow: inset 0 0 0 2px var(--w-ink);
}
.wfo-field__btn {
  width: 44px;
  height: 44px;
  color: var(--w-navy);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  margin-right: -8px;
  padding: 0;
  display: inline-flex;
}
.wfo-caret {
  vertical-align: middle;
  background: var(--w-navy);
  width: 2px;
  height: 22px;
  margin-left: 2px;
  display: inline-block;
}
.wfo-toggle {
  background: var(--w-line);
  border-radius: 16px;
  flex: none;
  width: 52px;
  height: 32px;
  position: relative;
}
.wfo-toggle:after {
  content: '';
  background: #fff;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  position: absolute;
  top: 4px;
  left: 4px;
  box-shadow: 0 1px 3px #1e2b4840;
}
.wfo-toggle.on {
  background: var(--w-go);
}
.wfo-toggle.on:after {
  left: 24px;
}
.wfo-chip {
  background: var(--w-paper-2);
  color: var(--w-ink-2);
  white-space: nowrap;
  border-radius: 999px;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  font-size: 12px;
  font-weight: 700;
  line-height: 18px;
  display: inline-flex;
}
.wfo-chip--now {
  background: var(--w-pin);
  color: #fff;
}
.wfo-chip--done {
  background: color-mix(in srgb, var(--w-go) 22%, #fff);
  color: #3f6a00;
}
.wfo-chip--bad,
.wfo-chip--late {
  color: var(--w-red);
  background: #fdecea;
}
.wfo-bad {
  color: var(--w-red) !important;
}
.wfo-chip--navy {
  background: var(--w-ink);
  color: #fff;
}
.wfo-levels {
  margin: 16px var(--w-g) 0;
  flex-direction: column;
  display: flex;
}
.wfo-lvl {
  text-align: left;
  color: var(--w-ink);
  cursor: pointer;
  border: none;
  border-radius: 20px;
  flex-direction: column;
  gap: 2px;
  padding: 12px 20px 24px;
  display: flex;
  position: relative;
}
.wfo-lvl + .wfo-lvl {
  margin-top: -12px;
}
.wfo-lvl--far {
  background: var(--w-paper-2);
  transform-origin: top;
  transform: scale(0.9);
}
.wfo-lvl--near {
  transform-origin: top;
  background: #e4e9f3;
  transform: scale(0.95);
}
.wfo-lvl--here {
  background: var(--w-ink);
  color: #fff;
  padding-bottom: 16px;
}
.wfo-lvl__k {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
}
.wfo-lvl--here .wfo-lvl__k {
  background: var(--w-pin);
  color: #fff;
  border-radius: 999px;
  align-self: flex-start;
  padding: 2px 10px;
}
.wfo-lvl__v {
  font-size: 20px;
  font-weight: 800;
  line-height: 28px;
}
.wfo-lvl--here .wfo-lvl__v {
  font-size: 24px;
  line-height: 32px;
}
.wfo-lvl__m {
  opacity: 0.75;
  font-size: 13px;
  line-height: 20px;
}
.wfo-scrim {
  z-index: 10;
  background: #1e2b4885;
  position: absolute;
  inset: 0;
}
.wfo-sheet {
  z-index: 11;
  padding: 12px var(--w-g) 34px;
  background: var(--w-paper);
  color: var(--w-ink);
  border-radius: 28px 28px 0 0;
  flex-direction: column;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.wfo .wfo-sheet > * {
  flex: none;
}
.wfo-sheet .wfo-kicker,
.wfo-sheet .wfo-sub {
  color: var(--w-ink-2);
}
.wfo-sheet .wfo-ghost {
  border-color: var(--w-line);
  background: var(--w-paper);
  color: var(--w-ink);
}
.wfo-sheet__grab {
  background: var(--w-line);
  border-radius: 2px;
  align-self: center;
  width: 40px;
  height: 4px;
  margin-bottom: 12px;
}
.wfo-sheet__head {
  align-items: flex-start;
  gap: 12px;
  display: flex;
}
.wfo-sheet__head > div {
  flex: 1;
  min-width: 0;
}
.wfo-toast {
  z-index: 6;
  left: var(--w-g);
  right: var(--w-g);
  background: var(--w-ink);
  color: #fff;
  border-radius: 16px;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 8px 8px 8px 16px;
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
  display: flex;
  position: absolute;
  box-shadow: 0 8px 24px #1e2b483d;
}
.wfo-toast > svg {
  color: var(--w-go);
  flex: none;
}
.wfo-toast span {
  flex: 1;
  min-width: 0;
}
.wfo-toast button {
  color: #fff;
  cursor: pointer;
  background: #ffffff1f;
  border: none;
  border-radius: 12px;
  height: 44px;
  padding: 0 12px;
  font-size: 15px;
  font-weight: 700;
}
.wfo-turn {
  z-index: 5;
  padding: 64px var(--w-g) 24px;
  background: var(--w-ink);
  color: #fff;
  border-radius: 0 0 28px 28px;
  align-items: center;
  gap: 16px;
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
}
.wfo-turn__icon {
  background: var(--w-route);
  border-radius: 24px;
  flex: none;
  justify-content: center;
  align-items: center;
  width: 88px;
  height: 88px;
  display: inline-flex;
}
.wfo-turn__txt {
  flex-direction: column;
  min-width: 0;
  display: flex;
}
.wfo-turn__verb {
  color: #ffffffb3;
  font-size: 15px;
  font-weight: 600;
}
.wfo-turn__dist {
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  font-size: 48px;
  font-weight: 800;
  line-height: 52px;
}
.wfo-turn__street {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 17px;
  font-weight: 700;
  overflow: hidden;
}
.wfo-mapbtns {
  z-index: 5;
  right: var(--w-g);
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
}
.wfo-navfoot {
  z-index: 5;
  padding: 16px var(--w-g) 34px;
  background: var(--w-paper);
  color: var(--w-ink);
  border-radius: 28px 28px 0 0;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  box-shadow: 0 -10px 30px #1e2b481f;
}
.wfo-navfoot__row {
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  display: flex;
}
.wfo-navfoot__eta {
  min-width: 0;
  color: var(--w-ink-2);
  flex: 1;
  font-size: 15px;
  line-height: 20px;
}
.wfo-navfoot__eta b {
  color: var(--w-ink);
  font-variant-numeric: tabular-nums;
  font-size: 24px;
  font-weight: 800;
}
.wfo-navfoot__eta small {
  font-size: 13px;
  line-height: 18px;
  display: block;
}
.wfo-arriving {
  background: var(--w-paper-2);
  border-radius: 32px;
  align-items: center;
  height: 64px;
  display: flex;
  position: relative;
  overflow: hidden;
}
.wfo-arriving i {
  background: color-mix(in srgb, var(--w-go) 30%, var(--w-paper-2));
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
}
.wfo-arriving span {
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  padding: 0 0 0 24px;
  font-size: 15px;
  font-weight: 700;
  position: relative;
  overflow: hidden;
}
.wfo-arriving button {
  background: var(--w-go);
  height: 44px;
  color: var(--w-go-ink);
  cursor: pointer;
  border: none;
  border-radius: 22px;
  flex: none;
  margin-right: 8px;
  padding: 0 16px;
  font-size: 15px;
  font-weight: 700;
  position: relative;
}
.wfo-pill {
  z-index: 5;
  background: var(--w-paper);
  height: 44px;
  color: var(--w-navy);
  cursor: pointer;
  border: none;
  border-radius: 22px;
  align-items: center;
  gap: 8px;
  padding: 0 20px 0 16px;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
  position: absolute;
  box-shadow: 0 4px 14px #1e2b482e;
}
.wfo-steps {
  gap: 4px;
  display: grid;
}
.wfo-steps i {
  background: var(--w-line);
  border-radius: 3px;
  height: 6px;
}
.wfo-steps i.done {
  background: var(--w-go);
}
.wfo-steps i.on {
  background: var(--w-pin);
}
.wfo-path {
  flex-direction: column;
  display: flex;
  position: relative;
}
.wfo-path__stop {
  text-align: left;
  min-height: 56px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 16px;
  padding: 6px 0 6px 28px;
  display: flex;
  position: relative;
}
.wfo-path__stop:before {
  content: '';
  background: var(--w-line);
  width: 2px;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 7px;
}
.wfo-path__stop:after {
  content: '';
  background: var(--w-paper);
  width: 12px;
  height: 12px;
  box-shadow: inset 0 0 0 2px var(--w-ink-3);
  border-radius: 50%;
  position: absolute;
  top: calc(50% - 6px);
  left: 2px;
}
.wfo-path__stop.done:after {
  background: var(--w-go);
  box-shadow: none;
}
.wfo-path__stop.done:before {
  background: var(--w-go);
}
.wfo-path__stop.now:after {
  background: var(--w-pin);
  width: 16px;
  height: 16px;
  top: calc(50% - 8px);
  left: 0;
  box-shadow: 0 0 0 4px #ffe2cf;
}
.wfo-path__stop.home:after {
  background: var(--w-ink);
  box-shadow: none;
  border-radius: 4px;
}
.wfo-path__t {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  font-size: 15px;
  font-weight: 700;
  line-height: 20px;
  display: flex;
}
.wfo-path__t small {
  color: var(--w-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 400;
  line-height: 18px;
  overflow: hidden;
}
.wfo-path__stop.done .wfo-path__t {
  color: var(--w-ink-2);
}
.wfo-path__more {
  width: 44px;
  height: 44px;
  color: var(--w-ink-2);
  flex: none;
  justify-content: center;
  align-items: center;
  margin-right: -10px;
  display: inline-flex;
}
.wfo-cam {
  background: radial-gradient(110% 80% at 50% 30%, #6d6457 0%, #2a2620 80%);
  border-radius: 20px;
  position: relative;
  overflow: hidden;
}
.wfo-week {
  margin: 16px var(--w-g) 0;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  display: grid;
}
.wfo-week button {
  height: 64px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 14px;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 0 0;
  display: flex;
}
.wfo-week span {
  color: var(--w-ink-2);
  font-size: 12px;
  font-weight: 600;
}
.wfo-week b {
  font-variant-numeric: tabular-nums;
  font-size: 17px;
  font-weight: 800;
}
.wfo-week i {
  background: 0 0;
  border-radius: 50%;
  width: 6px;
  height: 6px;
}
.wfo-week i.has {
  background: var(--w-route);
}
.wfo-week button.on {
  background: var(--w-ink);
  color: #fff;
}
.wfo-week button.on span {
  color: #ffffffb3;
}
.wfo-week button.on i.has {
  background: var(--w-go);
}
</style>
