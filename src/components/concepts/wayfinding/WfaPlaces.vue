<script lang="ts">
const PLACE_QUERY = `350 5th Ave`

const PLACE_FULL_ADDRESS = `350 5th Ave, New York, NY 10118`
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import WfaFrame from '@/components/concepts/wayfinding/WfaFrame.vue'
import type { MapPoint, WfaCells } from '@/types/wayfinding'

const props = defineProps<{
  step?: string
}>()
const statuses = demoDestinations.map(() => `pending`)
const progressCells = computed<WfaCells>(() => ({
  n: 3,
  done: props.step === `picked` ? 1 : props.step === `form` ? 2 : 0,
  now: props.step === `picked` ? 1 : props.step === `form` ? 2 : 0,
}))
const searchFocus: MapPoint[] = [
  {
    x: 150,
    y: 360,
  },
  {
    x: 320,
    y: 470,
  },
]
const pickFocus: MapPoint[] = [
  {
    x: 190,
    y: 400,
  },
  {
    x: 270,
    y: 450,
  },
]
</script>

<template>
  <WfaFrame v-if="step === `map`" bare>
    <MapView class="wpl-full" :statuses="statuses" :focus="searchFocus" bare />
    <header class="wpl-float">
      <button class="wpl-round" type="button" aria-label="Back">
        <Icon name="chevron-left" :size="24" :stroke="2.4" />
      </button>
      <div class="wpl-search">
        <Icon name="search" :size="20" />
        <span>Search places</span>
      </div>
    </header>
    <div class="wpl-tools">
      <button class="wpl-round" type="button" aria-label="Zoom in">
        <Icon name="plus" :size="22" />
      </button>
      <button class="wpl-round" type="button" aria-label="Zoom out">
        <Icon name="minus" :size="22" />
      </button>
      <button class="wpl-round" type="button" aria-label="My location">
        <Icon name="locate" :size="22" />
      </button>
    </div>
    <span class="wpl-me"></span>
    <section class="wpl-sheet">
      <p class="wfa-kicker">Places map</p>
      <h1 class="wfa-verb wfa-verb--s wpl-h">No places on the map yet.</h1>
      <p class="wfa-sub">Saved places appear here as pins.</p>
      <button class="wfa-btn wpl-btn" type="button"><Icon name="plus" :size="20" :stroke="2.6" /> Add place</button>
    </section>
  </WfaFrame>
  <WfaFrame v-else-if="step === `empty`" crumb="Places" time="8:40">
    <section class="wfa-body">
      <p class="wfa-kicker">Address book</p>
      <h1 class="wfa-verb wfa-verb--mid">Your places.</h1>
      <div class="wfa-field">
        <div class="wfa-field__box">
          <Icon name="search" :size="20" />
          <span class="ph">Search places</span>
        </div>
      </div>
      <div class="wpl-empty">
        <span class="wpl-empty__pin">
          <Icon name="pin" :size="28" :stroke="2.2" />
        </span>
        <b>No saved places yet</b>
        <span>Customers and addresses you save show up here and when you plan a route.</span>
      </div>
      <div class="wfa-rows">
        <button class="wfa-row" type="button">
          <Icon name="map" :size="20" />
          <span class="wfa-row__t">Places map</span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
        <button class="wfa-row" type="button">
          <Icon name="lock" :size="20" />
          <span class="wfa-row__t">Upgrade<small>Sync places with your team</small></span>
          <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
        </button>
      </div>
    </section>
    <footer class="wfa-foot">
      <button class="wfa-btn" type="button"><Icon name="plus" :size="20" :stroke="2.6" /> Add place</button>
    </footer>
  </WfaFrame>
  <WfaFrame v-else crumb="Places · Add place" :cells="progressCells" time="8:40">
    <template v-if="step === `find` || step === `results`">
      <section class="wfa-body">
        <h1 class="wfa-verb wfa-verb--mid">Find the address.</h1>
        <div class="wfa-field wfa-field--focus">
          <div class="wfa-field__box">
            <Icon name="search" :size="20" />
            <span v-if="step === `find`" class="ph">Street, city or place</span>
            <span v-else>{{ PLACE_QUERY }}</span>
            <button v-if="step === `results`" class="wfa-field__icon" type="button" aria-label="Clear query">
              <Icon name="close" :size="18" />
            </button>
          </div>
        </div>
      </section>
      <section v-if="step === `results`" class="wpl-hits">
        <button class="wpl-hit" type="button">
          <Icon name="pin" :size="20" />
          <span>
            <b>Empire State Building</b>
            <small>350 5th Ave, New York, NY 10118</small>
          </span>
        </button>
        <button class="wpl-hit" type="button">
          <Icon name="pin" :size="20" />
          <span>
            <b>350 5th Ave</b>
            <small>Brooklyn, NY 11215</small>
          </span>
        </button>
      </section>
      <div class="wfa-strip wpl-strip" :class="{ 'wpl-strip--tall': step === `find` }">
        <MapView class="wfa-strip__map" :statuses="statuses" :focus="searchFocus" bare />
        <span class="wpl-me"></span>
        <span class="wfa-strip__tag">Or long-press the map</span>
      </div>
    </template>
    <template v-else-if="step === `picked`">
      <section class="wfa-body">
        <h1 class="wfa-verb wfa-verb--mid">Is the pin right?</h1>
        <p class="wfa-sub">Drag the map to move the pin to the entrance.</p>
      </section>
      <div class="wfa-strip wpl-strip wpl-strip--pick">
        <MapView class="wfa-strip__map" :statuses="statuses" :focus="pickFocus" bare />
        <span class="wpl-pin">
          <Icon name="pin" :size="22" :stroke="2.6" />
        </span>
      </div>
      <div class="wfa-body wfa-body--tight">
        <b class="wpl-addr">{{ PLACE_QUERY }}</b>
        <span class="wfa-line">Empire State Building · New York, NY 10118</span>
      </div>
      <footer class="wfa-foot">
        <button class="wfa-btn" type="button">Pin is right · Next <Icon name="chevron-right" :size="20" :stroke="2.6" /></button>
      </footer>
    </template>
    <template v-else>
      <section class="wfa-body wfa-body--tight">
        <h1 class="wfa-verb wfa-verb--mid">Who’s there?</h1>
        <span class="wfa-chip wpl-chip">
          <Icon name="pin" :size="14" />
          <span>{{ PLACE_FULL_ADDRESS }}</span>
        </span>
        <div class="wpl-form">
          <label class="wpl-f wpl-f--wide on">
            <small>Alias</small>
            <span>Empire State Building</span>
          </label>
          <label class="wpl-f">
            <small>First name</small>
            <span class="ph">First name</span>
          </label>
          <label class="wpl-f">
            <small>Last name</small>
            <span class="ph">Last name</span>
          </label>
          <label class="wpl-f wpl-f--wide">
            <small>Phone</small>
            <span class="ph">+1 212 555 0100</span>
          </label>
          <label class="wpl-f wpl-f--wide">
            <small>Email</small>
            <span class="ph">name@company.com</span>
          </label>
          <label class="wpl-f wpl-f--wide wpl-f--pick">
            <small>Group</small>
            <span class="ph">No group</span>
            <Icon name="chevron-down" :size="18" />
          </label>
        </div>
      </section>
      <footer class="wfa-foot">
        <button class="wfa-btn" type="button"><Icon name="check" :size="20" :stroke="2.6" /> Save place</button>
      </footer>
    </template>
  </WfaFrame>
</template>

<style scoped>
.wpl-full {
  position: absolute;
  inset: 0;
}
.wpl-float {
  z-index: 5;
  top: 54px;
  left: var(--w-g);
  right: var(--w-g);
  gap: 8px;
  display: flex;
  position: absolute;
}
.wpl-round {
  background: var(--w-paper);
  width: 48px;
  height: 48px;
  color: var(--w-ink);
  cursor: pointer;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  box-shadow: 0 6px 16px #1e2b482e;
}
.wpl-search {
  background: var(--w-paper);
  height: 48px;
  color: var(--w-ink-3);
  border-radius: 24px;
  flex: 1;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  font-size: 15px;
  display: flex;
  box-shadow: 0 6px 16px #1e2b482e;
}
.wpl-tools {
  z-index: 5;
  right: var(--w-g);
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
  top: 300px;
}
.wpl-me {
  z-index: 4;
  background: var(--w-route);
  width: 18px;
  height: 18px;
  box-shadow: 0 0 0 8px color-mix(in srgb, var(--w-route) 22%, transparent);
  border: 3px solid #fff;
  border-radius: 50%;
  margin: -9px 0 0 -9px;
  position: absolute;
  top: 40%;
  left: 50%;
}
.wfa-strip .wpl-me {
  top: 50%;
}
.wpl-sheet {
  z-index: 5;
  padding: 24px var(--w-g) 34px;
  background: var(--w-paper);
  border-radius: 28px 28px 0 0;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  box-shadow: 0 -10px 30px #1e2b4824;
}
.wpl-h {
  margin-top: 4px;
}
.wpl-btn {
  margin-top: 16px;
}
.wpl-empty {
  background: var(--w-paper-2);
  color: var(--w-ink-2);
  border-radius: 20px;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  margin-top: 16px;
  padding: 20px;
  font-size: 15px;
  line-height: 22px;
  display: flex;
}
.wpl-empty__pin {
  color: var(--w-pin);
  margin-bottom: 4px;
  display: inline-flex;
}
.wpl-empty b {
  color: var(--w-ink);
  font-size: 17px;
}
.wpl-empty + .wfa-rows {
  margin-top: 16px;
}
.wpl-hits {
  margin: 8px var(--w-g) 0;
  flex-direction: column;
  display: flex;
}
.wpl-hit {
  border: none;
  border-bottom: 1px solid var(--w-line);
  text-align: left;
  min-height: 64px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 12px;
  display: flex;
}
.wpl-hit > svg {
  color: var(--w-pin);
  flex: none;
}
.wpl-hit span {
  flex-direction: column;
  display: flex;
}
.wpl-hit b {
  font-size: 17px;
}
.wpl-hit small {
  color: var(--w-ink-2);
  font-size: 13px;
}
.wpl-strip {
  height: 280px;
  margin-top: 16px;
}
.wpl-strip--tall {
  height: 460px;
}
.wpl-strip--pick {
  height: 320px;
}
.wpl-pin {
  background: var(--w-pin);
  color: #fff;
  border-radius: 50% 50% 50% 0;
  justify-content: center;
  align-items: center;
  width: 48px;
  height: 48px;
  margin: -48px 0 0 -24px;
  display: inline-flex;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: rotate(-45deg);
  box-shadow: 0 8px 16px #ff640059;
}
.wpl-pin :deep(svg) {
  transform: rotate(45deg);
}
.wpl-addr {
  font-size: 28px;
  font-weight: 800;
  line-height: 34px;
}
.wpl-chip {
  max-width: 100%;
  margin-top: 12px;
}
.wpl-chip :deep(svg) {
  flex: none;
}
.wpl-chip span {
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
  overflow: hidden;
}
.wpl-form {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 16px;
  display: grid;
}
.wpl-f {
  border: 1.5px solid var(--w-line);
  min-height: 60px;
  color: var(--w-ink);
  border-radius: 14px;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  padding: 6px 16px;
  font-size: 17px;
  display: flex;
}
.wpl-f small {
  color: var(--w-ink-2);
  font-size: 12px;
  font-weight: 700;
}
.wpl-f .ph {
  color: var(--w-ink-3);
}
.wpl-f--wide {
  grid-column: 1/-1;
}
.wpl-f.on {
  border-color: var(--w-navy);
}
.wpl-f--pick {
  position: relative;
}
.wpl-f--pick > svg {
  color: var(--w-ink-3);
  margin-top: -9px;
  position: absolute;
  top: 50%;
  right: 16px;
}
</style>
