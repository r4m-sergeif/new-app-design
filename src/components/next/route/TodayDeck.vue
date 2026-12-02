<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver, demoDestinations, demoRoute } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { createDriverSession, useOptionalDriverSession } from '@/modules/stores/driver-session'
import GoButton from '@/components/ui/GoButton.vue'

const props = withDefaults(
  defineProps<{
    empty?: boolean
  }>(),
  {
    empty: false,
  },
)
const { actions, counts, finish, flow } = useOptionalDriverSession() ?? createDriverSession()
const routeState = computed(() => (flow.ended ? `ended` : flow.started ? `started` : `planned`))
const visitedCount = computed(() => counts.value.completed + counts.value.failed)
const dayLabels = [`Today`, `Fri 13`, `Sat 14`, `Mon 16`]
</script>

<template>
  <div class="deck">
    <StatusBar />
    <MapView
      :statuses="flow.statuses"
      :current="flow.current"
      :started="flow.started"
      :bare="props.empty"
      :inset-top="140"
      :inset-bottom="310"
    />
    <div class="hx-top">
      <button class="hx-mod hx-btn" type="button" aria-label="Open menu" @click="actions.openMenu()">{{ currentDriver.initials }}</button>
      <div class="hx-mod hx-tile">
        <b>12</b>
        <small>Thu</small>
      </div>
      <div class="hx-mod hx-card">
        <span class="hx-card__title">My Routes</span>
        <span class="hx-card__sub">{{ props.empty ? `No routes today` : `2 routes · ${demoDestinations.length + 8} destinations` }}</span>
      </div>
    </div>
    <div class="hx-side">
      <IconButton icon="search" label="Search routes" float />
      <IconButton icon="calendar" label="Pick a date" float />
      <IconButton icon="plus" label="Plan new route" float />
    </div>
    <div class="hx-bottom">
      <div class="hx-pills">
        <button v-for="(label, index) in dayLabels" :key="label" class="hx-pill" :class="{ 'hx-pill--on': index === 0 }" type="button">{{ label }}</button>
      </div>
      <div v-if="props.empty" class="hx-rail">
        <article class="hx-panel hx-panel--full">
          <div class="hx-row">
            <div class="hx-main">
              <span class="hx-cap">Thursday, November 12</span>
              <span class="hx-title">No Routes Yet</span>
              <span class="hx-meta">Nothing scheduled for this day</span>
            </div>
            <GoButton label="Plan Route" icon="plus" />
          </div>
          <ol class="steps">
            <li class="steps__item"><span class="steps__n">
  <Icon name="pin" :size="14" :stroke="2.4" />
</span>Add destinations</li>
            <li class="steps__item"><span class="steps__n">
  <Icon name="home" :size="14" :stroke="2.4" />
</span>Set start</li>
            <li class="steps__item"><span class="steps__n">
  <Icon name="route" :size="14" :stroke="2.4" />
</span>Plan route</li>
          </ol>
        </article>
      </div>
      <div v-else class="hx-rail">
        <article class="hx-panel">
          <div class="hx-row">
            <div class="hx-main">
              <span class="hx-cap" :class="{ 'hx-cap--accent': routeState !== `planned` }">{{ routeState === `started` ? `In Progress` : routeState === `ended` ? `Completed` : `Starts ${demoRoute.start}` }}</span>
              <span class="hx-big">{{ routeState === `planned` ? demoRoute.duration : routeState === `started` ? `${counts.total - visitedCount} left` : `${counts.completed} done` }}</span>
              <span class="hx-meta">{{ demoRoute.short }}</span>
              <span class="hx-meta deck__expiry">Expires in 7 days</span>
            </div>
            <GoButton v-if="routeState === `planned`" label="Start Route" @click="actions.startRoute()" />
            <GoButton v-else-if="routeState === `started`" label="Continue" @click="actions.openRoute()" />
            <GoButton v-else label="View Route" icon="check" @click="actions.openRoute()" />
          </div>
          <div class="hx-facts">
            <span class="hx-fact" :class="{ 'hx-fact--warn': routeState === `started` && finish.late }">
              <b>{{ finish.time }}</b>
              <small>{{ routeState === `started` ? `Finish · ${finish.delta}` : `Finish` }}</small>
            </span>
            <span class="hx-fact">
              <b>{{ demoRoute.distance }}</b>
              <small>Distance</small>
            </span>
            <span class="hx-fact">
              <b>37</b>
              <small>Pieces</small>
            </span>
          </div>
        </article>
        <article class="hx-panel"><div class="hx-row"><div class="hx-main"><span class="hx-cap">Later · Starts 2:00 PM</span><span class="hx-big">1h 40m</span><span class="hx-meta">Afternoon Pickups 0002</span></div></div><div class="hx-facts"><span class="hx-fact"><b>3:40 PM</b><small>Finish</small></span><span class="hx-fact"><b>9 mi</b><small>Distance</small></span><span class="hx-fact"><b>14</b><small>Pieces</small></span></div></article>
      </div>
    </div>
  </div>
</template>

<style scoped>
.deck {
  position: absolute;
  inset: 0;
}
.hx-panel .hx-meta.deck__expiry {
  font-weight: var(--fw-strong);
  color: color-mix(in srgb, var(--c-warning) 72%, #000);
}
.steps {
  border-top: 1px solid var(--hx-line);
  gap: 8px;
  margin: 0;
  padding: 12px 0 0;
  list-style: none;
  display: flex;
}
.steps__item {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  color: var(--hx-ink-2);
  flex: 1;
  align-items: center;
  gap: 8px;
  display: flex;
}
.steps__n {
  border: 2px solid var(--hx-ink);
  width: 24px;
  height: 24px;
  font-size: 12px;
  font-weight: var(--fw-heavy);
  color: var(--hx-ink);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: flex;
}
</style>
