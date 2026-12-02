<script lang="ts">
const STRIP_START = 540

const STRIP_WIDTH = 268
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { demoDestinations } from '@/modules/data/demo-route'
import { parseClockToMinutes, parseTimeWindow } from '@/modules/utils/map-projection-and-time'
import type { PulseStripStop, PulseStripTick } from '@/types/pulse'

const props = withDefaults(
  defineProps<{
    now?: number
    cur?: number
    pick?: number
    done?: number
  }>(),
  {
    now: 590,
    cur: 3,
    pick: -1,
    done: 3,
  },
)
const toStripX = (minutes: number) => ((minutes - STRIP_START) / 150) * STRIP_WIDTH
const stripTicks: PulseStripTick[] = [9, 9.5, 10, 10.5, 11, 11.5].map((hour) => ({
  m: hour * 60,
  label: hour % 1 ? `${Math.floor(hour)}:30` : `${hour} AM`,
}))
const stripStops = computed(() =>
  demoDestinations
    .map((destination, index): PulseStripStop => {
      const window = parseTimeWindow(destination.window)
      return {
        i: index,
        eta: parseClockToMinutes(destination.eta),
        w: window,
        lane: (index - props.cur + 30) % 3,
        done: index < props.done,
        now: index === props.cur,
        pick: index === props.pick,
        focus: index >= props.cur && index < props.cur + 3,
      }
    })
    .filter((stop) => stop.eta >= 535 && stop.eta <= 695),
)
</script>

<template>
  <section class="pst">
    <div class="pst__track" :style="{ width: `${STRIP_WIDTH}px` }">
      <span v-for="tick in stripTicks" :key="tick.m" class="pst__tick" :style="{ left: `${toStripX(tick.m)}px` }"><i></i>{{ tick.label }}</span>
      <span
        v-for="stop in stripStops.filter(stop => stop.focus || stop.pick)"
        :key="`w${stop.i}`"
        class="pst__win"
        :class="{ 'pst__win--now': stop.now && pick < 0, 'pst__win--pick': stop.pick }"
        :style="{ left: `${Math.max(0, toStripX(stop.w.start))}px`, width: `${Math.max(6, Math.min(STRIP_WIDTH, toStripX(stop.w.end)) - Math.max(0, toStripX(stop.w.start)))}px`, top: `${8 + stop.lane * 12}px` }"
      ></span>
      <span class="pst__axis"></span>
      <span
        v-for="stop in stripStops"
        :key="`e${stop.i}`"
        class="pst__dot"
        :class="{ 'pst__dot--done': stop.done, 'pst__dot--now': stop.now, 'pst__dot--pick': stop.pick }"
        :style="{ left: `${toStripX(stop.eta)}px` }"
      ></span>
      <span class="pst__now" :style="{ left: `${toStripX(now)}px` }">
        <em>Now</em>
      </span>
    </div>
  </section>
</template>

<style scoped>
.pst {
  margin: 20px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  padding: 20px 28px 12px;
  overflow: hidden;
}
.pst__track {
  height: 96px;
  margin: 0 auto;
  position: relative;
}
.pst__tick {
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
.pst__tick i {
  background: var(--p-line);
  width: 1px;
  position: absolute;
  top: 0;
  bottom: 22px;
  left: 0;
}
.pst__win {
  background: color-mix(in srgb, var(--p-blue) 28%, transparent);
  border-radius: 4px;
  height: 8px;
  position: absolute;
}
.pst__win--now,
.pst__win--pick {
  background: var(--p-blue);
}
.pst__axis {
  background: var(--p-line);
  height: 2px;
  position: absolute;
  top: 54px;
  left: 0;
  right: 0;
}
.pst__dot {
  border: 2px solid var(--p-blue);
  background: var(--p-bg);
  box-sizing: border-box;
  border-radius: 50%;
  width: 12px;
  height: 12px;
  margin-left: -6px;
  position: absolute;
  top: 49px;
}
.pst__dot--done {
  border-color: var(--p-ok);
  background: var(--p-ok);
}
.pst__dot--now {
  background: var(--p-pin);
  border-color: #fff;
  width: 16px;
  height: 16px;
  margin-left: -8px;
  top: 47px;
}
.pst__dot--pick {
  border: 3px solid var(--p-blue);
  background: var(--p-s1);
  width: 18px;
  height: 18px;
  margin-left: -9px;
  top: 46px;
}
.pst__now {
  width: 2px;
  margin-left: -1px;
  position: absolute;
  top: -6px;
  bottom: 20px;
}
.pst__now:before {
  background: var(--p-ink);
  content: '';
  position: absolute;
  inset: 0;
}
.pst__now em {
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
</style>
