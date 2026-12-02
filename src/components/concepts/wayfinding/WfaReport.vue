<script setup lang="ts">
import { demoDestinations } from '@/modules/data/demo-route'
import WfaFrame from '@/components/concepts/wayfinding/WfaFrame.vue'
import type { WfaCells } from '@/types/wayfinding'

interface TimePart {
  name: string
  color: string
  min: number
  text: string
}

interface Timeline {
  label: string
  total: string
  parts: TimePart[]
}

defineProps<{
  tab?: string
}>()
const tabs = [
  [`general`, `General`],
  [`distance`, `Distance`],
  [`load`, `Load`],
  [`money`, `Money`],
]
const progressCells: WfaCells = {
  n: 15,
  done: 3,
}
const timePart = (name: string, color: string, minutes: number): TimePart => ({
  name,
  color,
  min: minutes,
  text: `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, `0`)}m`,
})
const timelines: Timeline[] = [
  {
    label: `Planned`,
    total: `3h 40m`,
    parts: [
      timePart(`Travel`, `var(--w-route)`, 125),
      timePart(`Wait`, `var(--w-pin)`, 10),
      timePart(`Service`, `var(--w-go)`, 75),
      timePart(`Breaks`, `var(--w-ink-3)`, 10),
    ],
  },
  {
    label: `Actual`,
    total: `0h 50m`,
    parts: [
      timePart(`Travel`, `var(--w-route)`, 31),
      timePart(`Wait`, `var(--w-pin)`, 2),
      timePart(`Service`, `var(--w-go)`, 17),
      timePart(`Breaks`, `var(--w-ink-3)`, 0),
    ],
  },
]
const earnings = [
  [demoDestinations[0].street, demoDestinations[0].customer, `$28.00`],
  [demoDestinations[1].street, demoDestinations[1].customer, `$52.00`],
  [demoDestinations[2].street, demoDestinations[2].customer, `$24.00`],
]
</script>

<template>
  <WfaFrame crumb="Route 0001 · Details" time="9:58" :cells="progressCells">
    <div class="wfa-body wfa-body--tight">
      <div class="wfa-seg">
        <button v-for="[tabId, tabLabel] in tabs" :key="tabId" type="button" :class="{ on: tabId === tab }">{{ tabLabel }}</button>
      </div>
    </div>
    <section v-if="tab === `general`" class="wfa-body">
      <p class="wfa-kicker">Thursday, Nov 12 · America/New_York</p>
      <h1 class="wfa-verb wfa-verb--mid">Ended early.</h1>
      <div class="wr-time">
        <div>
          <span>Created</span>
          <b>Nov 11, 4:12 PM</b>
        </div>
        <div>
          <span>Scheduled start</span>
          <b>9:00 AM</b>
        </div>
        <div>
          <span>Actual start</span>
          <b>9:02 AM</b>
        </div>
        <div>
          <span>Planned end</span>
          <b>12:40 PM</b>
        </div>
        <div class="hot">
          <span>Actual end</span>
          <b>9:52 AM <small>2h 48m early</small></b>
        </div>
      </div>
      <p class="wfa-sec">Destinations · 15</p>
      <div class="wr-five">
        <div class="go">
          <b>3</b>
          <span>Completed</span>
        </div>
        <div>
          <b>12</b>
          <span>Pending</span>
        </div>
        <div>
          <b>0</b>
          <span>Failed</span>
        </div>
        <div>
          <b>0</b>
          <span>Skipped</span>
        </div>
      </div>
    </section>
    <section v-else-if="tab === `distance`" class="wfa-body">
      <p class="wfa-kicker">Driven so far</p>
      <h1 class="wfa-verb wfa-verb--mid">4.2 of 17 mi.</h1>
      <div class="wr-bar">
        <i :style="{ width: `25%` }"></i>
      </div>
      <div class="wr-src">
        <span>Actual distance from</span>
        <div class="wr-src__row">
          <b>Mobile app <em>4.2 mi</em></b>
          <b>Telematics <em>4.1 mi</em></b>
          <b class="on">Merged <em>4.2 mi</em></b>
        </div>
      </div>
      <template v-for="timeline in timelines" :key="timeline.label">
        <p class="wfa-sec">{{ timeline.label }} <b class="wr-sec-v">{{ timeline.total }}</b></p>
        <div class="wr-stack">
          <i v-for="(part, index) in timeline.parts" :key="index" :style="{ flex: part.min || 0.0001, background: part.color }"></i>
        </div>
        <div class="wr-legend">
          <span v-for="part in timeline.parts" :key="part.name"><i :style="{ background: part.color }"></i>{{ part.name }} <b>{{ part.text }}</b></span>
        </div>
      </template>
      <dl class="wfa-facts wfa-facts--2">
        <div>
          <dt>Actual, by you</dt>
          <dd>0h 48m</dd>
        </div>
        <div>
          <dt>Actual total</dt>
          <dd>0h 50m</dd>
        </div>
      </dl>
    </section>
    <section v-else-if="tab === `load`" class="wfa-body">
      <p class="wfa-kicker">Delivered from the van</p>
      <h1 class="wfa-verb wfa-verb--mid">7 of 38 pieces.</h1>
      <div class="wr-bar">
        <i :style="{ width: `18%` }"></i>
      </div>
      <table class="wr-tab">
        <thead>
          <tr>
            <th></th>
            <th>Planned</th>
            <th>Done</th>
            <th>Done %</th>
            <th>Left %</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>Pieces</th>
            <td>38</td>
            <td>7</td>
            <td>18%</td>
            <td>82%</td>
          </tr>
          <tr>
            <th>Weight</th>
            <td>412 lb</td>
            <td>76 lb</td>
            <td>18%</td>
            <td>82%</td>
          </tr>
          <tr>
            <th>Cube</th>
            <td>64 ft³</td>
            <td>12 ft³</td>
            <td>19%</td>
            <td>81%</td>
          </tr>
        </tbody>
      </table>
      <p class="wfa-sub">12 destinations are still pending, so their load is still on board.</p>
    </section>
    <section v-else class="wfa-body">
      <p class="wfa-kicker">Revenue earned</p>
      <h1 class="wfa-verb wfa-verb--mid">$104 of $520.</h1>
      <div class="wr-bar">
        <i :style="{ width: `20%` }"></i>
      </div>
      <div class="wr-time">
        <div>
          <span>Planned revenue</span>
          <b>$520.00</b>
        </div>
        <div>
          <span>Completed revenue</span>
          <b>$104.00</b>
        </div>
        <div>
          <span>Completed</span>
          <b>20%</b>
        </div>
        <div>
          <span>Remaining at end</span>
          <b>80%</b>
        </div>
        <div>
          <span>Route cost</span>
          <b>$186.40</b>
        </div>
      </div>
      <p class="wfa-sec">Earned at</p>
      <div class="wr-time wr-time--thin">
        <div v-for="[street, customer, amount] in earnings" :key="street">
          <span><b class="wr-plain">{{ street }}</b><br />{{ customer }}</span>
          <b>{{ amount }}</b>
        </div>
      </div>
    </section>
  </WfaFrame>
</template>

<style scoped>
.wr-time {
  border-top: 2px solid var(--w-ink);
  flex-direction: column;
  margin-top: 24px;
  display: flex;
}
.wr-time div {
  border-bottom: 1px solid var(--w-line);
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  min-height: 48px;
  padding: 12px 0;
  font-size: 15px;
  line-height: 22px;
  display: flex;
}
.wr-time span {
  color: var(--w-ink-2);
}
.wr-time b {
  text-align: right;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}
.wr-time small {
  color: var(--w-pin);
  font-size: 13px;
  font-weight: 600;
  display: block;
}
.wr-time--thin {
  border-top-width: 1px;
  border-top-color: var(--w-line);
  margin-top: 8px;
}
.wr-plain {
  color: var(--w-ink);
  text-align: left !important;
}
.wr-sec-v {
  float: right;
  color: var(--w-ink);
  font-variant-numeric: tabular-nums;
  font-size: 15px;
}
.wr-five {
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-top: 12px;
  display: grid;
}
.wr-five div {
  background: var(--w-paper-2);
  border-radius: 14px;
  flex-direction: column;
  gap: 2px;
  padding: 12px;
  display: flex;
}
.wr-five div.go {
  background: color-mix(in srgb, var(--w-go) 22%, transparent);
}
.wr-five b {
  font-size: 24px;
  font-weight: 800;
  line-height: 30px;
}
.wr-five span {
  color: var(--w-ink-2);
  font-size: 12px;
  font-weight: 600;
}
.wr-bar {
  background: var(--w-paper-3);
  border-radius: 4px;
  height: 8px;
  margin-top: 16px;
  overflow: hidden;
}
.wr-bar i {
  background: var(--w-go);
  border-radius: 4px;
  height: 100%;
  display: block;
}
.wr-src {
  color: var(--w-ink-2);
  flex-direction: column;
  gap: 8px;
  margin-top: 16px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
}
.wr-src__row {
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  display: grid;
}
.wr-src__row b {
  border: 1.5px solid var(--w-line);
  color: var(--w-ink-2);
  border-radius: 12px;
  flex-direction: column;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
}
.wr-src__row b.on {
  border-color: var(--w-ink);
  color: var(--w-ink);
}
.wr-src__row em {
  color: var(--w-ink);
  font-size: 17px;
  font-style: normal;
  font-weight: 800;
}
.wr-stack {
  border-radius: 6px;
  gap: 2px;
  height: 12px;
  margin-top: 8px;
  display: flex;
  overflow: hidden;
}
.wr-legend {
  color: var(--w-ink-2);
  grid-template-columns: 1fr 1fr;
  gap: 8px 16px;
  margin-top: 12px;
  font-size: 13px;
  display: grid;
}
.wr-legend span {
  align-items: center;
  gap: 8px;
  display: flex;
}
.wr-legend i {
  border-radius: 3px;
  flex: none;
  width: 10px;
  height: 10px;
}
.wr-legend b {
  color: var(--w-ink);
  font-variant-numeric: tabular-nums;
  margin-left: auto;
}
.wr-tab {
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
  width: 100%;
  margin-top: 24px;
  font-size: 15px;
}
.wr-tab thead th {
  text-align: right;
  color: var(--w-ink-2);
  padding: 0 0 8px;
  font-size: 12px;
  font-weight: 700;
}
.wr-tab tbody tr {
  border-top: 1px solid var(--w-line);
}
.wr-tab tbody tr:first-child {
  border-top: 2px solid var(--w-ink);
}
.wr-tab tbody th {
  text-align: left;
  padding: 14px 0;
  font-weight: 700;
}
.wr-tab td {
  text-align: right;
  white-space: nowrap;
  padding: 14px 0 14px 8px;
}
.wr-tab td:nth-child(3) {
  font-weight: 700;
}
</style>
