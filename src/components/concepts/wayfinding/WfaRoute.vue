<script lang="ts">
const currentStopIndex = 3
</script>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { arrivalWindowStatus, formatTimeWindow } from '@/modules/utils/map-projection-and-time'
import WfaFrame from '@/components/concepts/wayfinding/WfaFrame.vue'
import type { WfaCells } from '@/types/wayfinding'

const props = defineProps<{
  screen?: string
}>()
const currentStop = demoDestinations[currentStopIndex]
const previousStop = demoDestinations[2]
const nextStop = demoDestinations[4]
const laterStop = demoDestinations[5]
const statuses = demoDestinations.map((_, index) => (index < currentStopIndex ? `completed` : `pending`))
const upcomingStops = demoDestinations.slice(4, 8).map((destination) => ({
  ...destination,
  late: arrivalWindowStatus(destination.eta, destination.window),
}))
const isEnded = computed(() => [`ended`, `reopen`, `ended-stops`, `duplicate`].includes(props.screen))
const isPeek = computed(() => props.screen === `peek` || props.screen === `peek-menu`)
const progressCells = computed<WfaCells>(() =>
  isEnded.value
    ? {
        n: 15,
        done: 3,
      }
    : {
        n: 15,
        done: 3,
        now: isPeek.value ? 4 : currentStopIndex,
      },
)
const completedTimes = [`9:12 AM`, `9:26 AM`, `9:41 AM`]
const completedMemos = [`Handed to Alex at the door`, `Left with the mailroom desk`, `Signed by Nina`]
const routeStops = demoDestinations.map((destination, index) => ({
  ...destination,
  done: index < currentStopIndex,
  at: completedTimes[index],
  memo: index < currentStopIndex ? completedMemos[index] : destination.note,
}))
const crumbLabel = computed(
  () =>
    (
      {
        ended: `Route 0001`,
        reopen: `Route 0001`,
        'ended-stops': `Route 0001 · All destinations`,
        duplicate: `Route 0001 · Duplicate`,
        resumed: `Route 0001`,
        deck: `Route 0001`,
        info: `${currentStop.street} · Info`,
        peek: `Route 0001 · Looking ahead`,
        'peek-menu': `Route 0001 · Looking ahead`,
        card: currentStop.street,
        map: currentStop.street,
        stops: `Route 0001 · All destinations`,
        'stop-menu': `Route 0001 · All destinations`,
        end: `Route 0001 · End route`,
      } as Record<string, string>
    )[props.screen],
)
</script>

<template>
  <WfaFrame v-if="screen === `map`" bare light>
    <MapView
      class="wro-map"
      :statuses="statuses"
      :current="currentStopIndex"
      started
      :focus="[previousStop, currentStop, nextStop]"
      :inset-top="120"
      :inset-bottom="330"
    />
    <header class="wro-float">
      <button class="wro-round" type="button" aria-label="Back">
        <Icon name="chevron-left" :size="24" :stroke="2.4" />
      </button>
      <span class="wro-pill">{{ currentStop.street }}<Icon name="chevron-down" :size="16" /></span>
      <button class="wro-round" type="button" aria-label="Street view">
        <Icon name="image" :size="22" />
      </button>
    </header>
    <button class="wro-round wro-locate" type="button" aria-label="Show my location">
      <Icon name="locate" :size="22" />
    </button>
    <section class="wro-sheet">
      <span class="wfa-card__k">Now</span>
      <p class="wfa-verb-s">Drive to</p>
      <h1 class="wro-addr">{{ currentStop.street }}</h1>
      <p class="wfa-line"><b>ETA 9:55</b> · on time · service 5 min · window {{ formatTimeWindow(currentStop.window) }}</p>
      <div class="wfa-links">
        <button class="wfa-link" type="button"><Icon name="info" :size="20" /> Destination info</button>
        <button class="wfa-link" type="button"><Icon name="more" :size="20" /> More</button>
      </div>
      <div class="wfa-slide">
        <span class="wfa-slide__knob">
          <Icon name="navigate" :size="26" :stroke="2.6" />
        </span>
        <span class="wfa-slide__label">Slide to navigate</span>
        <button class="wfa-slide__tap" type="button">Tap</button>
      </div>
    </section>
  </WfaFrame>
  <WfaFrame
    v-else
    :crumb="crumbLabel"
    :cells="progressCells"
    :time="isEnded ? `9:53` : `9:50`"
    :menu="[`ended`, `reopen`, `resumed`, `deck`, `stops`].includes(screen)"
  >
    <template v-if="screen === `ended` || screen === `reopen`">
      <section class="wfa-body">
        <p class="wfa-kicker">Thursday, Nov 12 · ended 9:52 AM</p>
        <h1 class="wfa-verb wfa-verb--mid">Route ended.</h1>
        <dl class="wfa-facts">
          <div>
            <dt>Done</dt>
            <dd>3</dd>
          </div>
          <div>
            <dt>Pending</dt>
            <dd>12</dd>
          </div>
          <div>
            <dt>Driven</dt>
            <dd>4.2 <small>mi</small></dd>
          </div>
        </dl>
        <nav class="wfa-rows wro-gap">
          <button class="wfa-row" type="button">
            <Icon name="list" :size="20" />
            <span class="wfa-row__t">All destinations<small>3 completed · 12 pending · notes</small></span>
            <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
          </button>
          <button class="wfa-row" type="button">
            <Icon name="info" :size="20" />
            <span class="wfa-row__t">Route details<small>Times, distance, load, money</small></span>
            <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
          </button>
          <button class="wfa-row" type="button">
            <Icon name="search" :size="20" />
            <span class="wfa-row__t">Search in route</span>
            <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
          </button>
          <button class="wfa-row" type="button">
            <Icon name="copy" :size="20" />
            <span class="wfa-row__t">Duplicate route</span>
            <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
          </button>
          <button class="wfa-row" type="button">
            <Icon name="export" :size="20" />
            <span class="wfa-row__t">Export route</span>
            <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
          </button>
          <button class="wfa-row wfa-row--danger" type="button">
            <Icon name="refresh" :size="20" />
            <span class="wfa-row__t">Reopen route<small>12 pending destinations come back</small></span>
            <Icon class="wfa-row__chev" name="chevron-right" :size="18" />
          </button>
        </nav>
      </section>
      <footer class="wfa-foot">
        <button class="wfa-btn" type="button">Back to My Routes</button>
      </footer>
      <template v-if="screen === `reopen`">
        <div class="wfa-dim"></div>
        <section class="wfa-sheet">
          <span class="wfa-sheet__grip"></span>
          <p class="wfa-kicker">Route 0001 · 3 of 15 done</p>
          <h2 class="wfa-verb wfa-verb--s wro-sheet-h">Resume route now?</h2>
          <p class="wfa-note-x wro-bad"><Icon name="alert" :size="18" /> The route becomes active again with 12 pending destinations. Customers get ETA updates again.</p>
          <div class="wro-sheetbtns">
            <button class="wfa-btn wfa-btn--ghost" type="button">Cancel</button>
            <button class="wfa-btn wfa-btn--danger" type="button"><Icon name="refresh" :size="20" :stroke="2.4" /> Resume route</button>
          </div>
        </section>
      </template>
    </template>
    <template v-else-if="screen === `ended-stops`">
      <section class="wfa-body wfa-body--tight">
        <p class="wfa-kicker">Ended 9:52 AM · 3 completed · 12 pending</p>
        <h1 class="wfa-verb wfa-verb--mid">All destinations.</h1>
        <div class="wfa-seg wro-gap-s">
          <button class="on" type="button">All 15</button>
          <button type="button">Done 3</button>
          <button type="button">Pending 12</button>
        </div>
      </section>
      <section class="wro-elist">
        <div v-for="stop in routeStops" :key="stop.id" class="wro-erow">
          <span class="wro-erow__t">
            <b>{{ stop.street }}</b>
            <small>{{ stop.customer }}{{ stop.done ? ` · ${stop.at}` : `` }}</small>
            <em v-if="stop.memo"><Icon name="note" :size="14" /> {{ stop.memo }}</em>
          </span>
          <span class="wfa-chip" :class="{ 'wfa-chip--go': stop.done }">{{ stop.done ? `Completed` : `Pending` }}</span>
        </div>
      </section>
    </template>
    <template v-else-if="screen === `duplicate`">
      <section class="wfa-body">
        <p class="wfa-kicker">Same 15 destinations, new route</p>
        <h1 class="wfa-verb wfa-verb--mid">Copy this<br />route?</h1>
        <p class="wfa-sub">This route closes and the copy opens right away. The original stays in your history.</p>
        <div class="wro-copy">
          <div class="wro-copy__from">
            <span class="wfa-chip">Ended</span>
            <b>Route 0001</b>
            <small>3 of 15 done · Nov 12</small>
          </div>
          <span class="wro-copy__arrow">
            <Icon name="chevron-down" :size="24" :stroke="2.6" />
          </span>
          <div class="wro-copy__to">
            <span class="wfa-chip wfa-chip--go">Opens now</span>
            <b>Route 0001 copy</b>
            <small>15 destinations · 17 mi · planned</small>
          </div>
        </div>
      </section>
      <footer class="wfa-foot wfa-foot--row">
        <button class="wfa-btn wfa-btn--ghost" type="button">Keep this route</button>
        <button class="wfa-btn wfa-btn--danger" type="button"><Icon name="copy" :size="20" :stroke="2.4" /> Duplicate and close</button>
      </footer>
    </template>
    <template v-else-if="screen === `resumed` || screen === `deck` || isPeek">
      <section class="wro-deck" :class="{ 'wro-deck--peek': isPeek }">
        <div v-if="isPeek" class="wro-c wro-c--done">
          <span class="wro-c__k">Now · 9:55</span>
          <span class="wro-c__v">{{ currentStop.street }}</span>
        </div>
        <div v-else class="wro-c wro-c--done">
          <span class="wro-c__k"><Icon name="check" :size="14" :stroke="3" /> Done 9:41</span>
          <span class="wro-c__v">{{ previousStop.street }}</span>
        </div>
        <div v-if="isPeek" class="wro-c wro-c--now wro-c--ahead">
          <span class="wfa-card__k wro-k-ahead">Next · 10:08</span>
          <span class="wfa-card__verb">Then drive to</span>
          <span class="wfa-card__addr">{{ nextStop.street }}</span>
          <span class="wfa-card__m">{{ nextStop.customer }} · {{ nextStop.pieces }}{{ nextStop.pieces === 1 ? ` piece · service 5 min · window ` : ` pieces · service 5 min · window ` }}{{ formatTimeWindow(nextStop.window) }}</span>
        </div>
        <div v-else class="wro-c wro-c--now">
          <span class="wfa-card__k">Now</span>
          <span class="wfa-card__verb">Drive to</span>
          <span class="wfa-card__addr">{{ currentStop.street }}</span>
          <span class="wfa-card__m">ETA 9:55 · service 5 min · window {{ formatTimeWindow(currentStop.window) }}</span>
        </div>
        <div class="wro-c wro-c--next">
          <span class="wro-c__k">{{ isPeek ? `Later · 10:21` : `Next · 10:08` }}</span>
          <span class="wro-c__v">{{ isPeek ? laterStop.street : nextStop.street }}</span>
        </div>
      </section>
      <div class="wfa-body wfa-body--tight">
        <p v-if="isPeek" class="wfa-line"><b>Looking ahead</b> · the destination after now</p>
        <p v-else class="wfa-line"><b>3 of 15 done</b> · finish about 12:40 PM · on plan</p>
        <p class="wro-hint"><Icon name="chevron-left" :size="14" /> {{ isPeek ? `Now ${currentStop.street}` : `Done ${previousStop.street}` }} · {{ isPeek ? `later ${laterStop.street}` : `next ${nextStop.street}` }} <Icon name="chevron-right" :size="14" /></p>
        <div class="wfa-links">
          <button class="wfa-link" type="button"><Icon name="info" :size="20" /> Info</button>
          <button class="wfa-link" type="button"><Icon name="more" :size="20" /> More</button>
          <button class="wfa-link wro-push" type="button"><Icon name="list" :size="20" /> All destinations</button>
        </div>
      </div>
      <div class="wfa-strip wro-strip">
        <StreetView v-if="isPeek" class="wfa-strip__map" />
        <MapView
          v-else
          class="wfa-strip__map"
          :statuses="statuses"
          :current="currentStopIndex"
          started
          :focus="[previousStop, currentStop, nextStop]"
          :pad="30"
          dots
        />
        <span class="wro-switch">
          <b :class="{ on: !isPeek }">Map</b>
          <b :class="{ on: isPeek }">Street</b>
        </span>
      </div>
      <footer class="wfa-foot">
        <button v-if="isPeek" class="wfa-btn wfa-btn--deep" type="button"><Icon name="undo" :size="20" /> Back to current</button>
        <div v-else class="wfa-slide">
          <span class="wfa-slide__knob">
            <Icon name="chevron-right" :size="28" :stroke="3" />
          </span>
          <span class="wfa-slide__label">Slide to drive</span>
          <button class="wfa-slide__tap" type="button">Tap</button>
        </div>
      </footer>
      <div v-if="screen === `resumed`" class="wfa-toast wro-toast">
        <Icon name="refresh" :size="20" />
        <span>Route reopened</span>
        <button type="button">Undo</button>
      </div>
      <template v-if="screen === `peek-menu`">
        <div class="wfa-dim"></div>
        <section class="wfa-sheet">
          <span class="wfa-sheet__grip"></span>
          <p class="wfa-kicker">Later · {{ nextStop.customer }}</p>
          <h2 class="wfa-verb wfa-verb--s wro-sheet-h">{{ nextStop.street }}</h2>
          <nav class="wfa-rows">
            <button class="wfa-row" type="button">
              <Icon name="navigate" :size="20" />
              <span class="wfa-row__t">Drive here first<small>Moves it before {{ currentStop.street }}</small></span>
            </button>
            <button class="wfa-row" type="button">
              <Icon name="info" :size="20" />
              <span class="wfa-row__t">Destination info</span>
            </button>
            <button class="wfa-row" type="button">
              <Icon name="share" :size="20" />
              <span class="wfa-row__t">Share ETA<small>Send 10:08 to {{ nextStop.customer }}</small></span>
            </button>
            <button class="wfa-row" type="button">
              <Icon name="phone" :size="20" />
              <span class="wfa-row__t">Call {{ nextStop.customer }}</span>
            </button>
          </nav>
        </section>
      </template>
    </template>
    <template v-else-if="screen === `info` || screen === `card`">
      <section class="wfa-body">
        <p class="wfa-kicker">{{ screen === `info` ? `Destination info` : `ETA 9:55 · 0.6 mi · on time` }}</p>
        <p class="wfa-verb-s wro-verb-s">Drive to</p>
        <h1 class="wro-addr">{{ currentStop.street }}</h1>
        <p class="wfa-sub">{{ currentStop.customer }} · {{ currentStop.city }}</p>
        <template v-if="screen === `info`">
          <dl class="wfa-facts">
            <div>
              <dt>Pieces</dt>
              <dd>{{ currentStop.pieces }}</dd>
            </div>
            <div>
              <dt>Service</dt>
              <dd>5 <small>min</small></dd>
            </div>
            <div>
              <dt>Order</dt>
              <dd class="wro-small">{{ currentStop.orderId }}</dd>
            </div>
          </dl>
          <p class="wfa-sec">Visit</p>
          <div class="wro-visit">
            <span></span>
            <b>Planned</b>
            <b>Predicted</b>
            <span>Arrive</span>
            <em>9:52 AM</em>
            <em class="hot">9:55 AM</em>
            <span>Leave</span>
            <em>9:57 AM</em>
            <em class="hot">10:00 AM</em>
          </div>
          <p class="wfa-note-x"><Icon name="note" :size="18" /> {{ currentStop.note }}</p>
          <div class="wfa-links">
            <button class="wfa-link" type="button"><Icon name="edit" :size="20" /> Add note</button>
            <button class="wfa-link" type="button"><Icon name="more" :size="20" /> More</button>
          </div>
        </template>
        <template v-else>
          <dl class="wfa-facts">
            <div>
              <dt>ETA</dt>
              <dd>9:55</dd>
            </div>
            <div>
              <dt>Service</dt>
              <dd>5 <small>min</small></dd>
            </div>
            <div>
              <dt>Window</dt>
              <dd class="wro-small">{{ formatTimeWindow(currentStop.window) }}</dd>
            </div>
          </dl>
          <div class="wfa-links wro-gap-s">
            <button class="wfa-link" type="button"><Icon name="info" :size="20" /> Destination info</button>
            <button class="wfa-link" type="button"><Icon name="more" :size="20" /> More</button>
          </div>
        </template>
      </section>
      <div v-if="screen === `card`" class="wfa-strip wro-strip--tall">
        <MapView
          class="wfa-strip__map"
          :statuses="statuses"
          :current="currentStopIndex"
          started
          :focus="[previousStop, currentStop]"
          :pad="36"
          dots
        />
        <span class="wro-switch">
          <b class="on">Map</b>
          <b>Street</b>
        </span>
      </div>
      <footer class="wfa-foot">
        <div class="wfa-slide">
          <span class="wfa-slide__knob">
            <Icon name="navigate" :size="26" :stroke="2.6" />
          </span>
          <span class="wfa-slide__label">Slide to navigate</span>
          <button class="wfa-slide__tap" type="button">Tap</button>
        </div>
      </footer>
    </template>
    <template v-else-if="screen === `stops` || screen === `stop-menu`">
      <section class="wfa-body wfa-body--tight">
        <p class="wfa-kicker">Finish about 12:40 PM · on plan · 17 mi</p>
        <h1 class="wfa-verb wfa-verb--mid">12 to go.</h1>
        <div class="wfa-links">
          <button class="wfa-link" type="button"><Icon name="list" :size="20" /> Route details</button>
          <button class="wfa-link wro-push" type="button"><Icon name="map" :size="20" /> Map</button>
        </div>
      </section>
      <section class="wro-list">
        <button class="wro-done" type="button">
          <Icon name="check" :size="18" :stroke="3" />
          <span>3 done · started at {{ demoDepot.street }}</span>
          <Icon name="chevron-down" :size="18" />
        </button>
        <div class="wro-now">
          <div class="wro-now__top">
            <span class="wfa-card__k">Now</span>
            <span class="wro-type"><Icon name="box" :size="14" /> Delivery</span>
            <button class="wro-icon" type="button" aria-label="Destination info">
              <Icon name="info" :size="20" />
            </button>
            <button class="wro-icon" type="button" aria-label="More">
              <Icon name="more" :size="20" />
            </button>
          </div>
          <b class="wro-now__addr">{{ currentStop.street }}</b>
          <span class="wro-now__m">{{ currentStop.customer }} · 0.6 mi · ETA 9:55 · {{ formatTimeWindow(currentStop.window) }}</span>
          <div class="wro-now__btns">
            <button class="wfa-btn" type="button"><Icon name="navigate" :size="18" /> Navigate</button>
            <button class="wfa-btn wro-arrived" type="button"><Icon name="check" :size="18" :stroke="2.6" /> Arrived</button>
          </div>
        </div>
        <div v-for="stop in upcomingStops" :key="stop.id" class="wro-item">
          <span class="wro-item__t">
            <b>{{ stop.street }}</b>
            <small>Delivery · {{ stop.customer }}</small>
          </span>
          <span class="wro-item__eta">{{ stop.eta.replace(` AM`, ``).replace(` PM`, ``) }}<small v-if="stop.late" :class="stop.late.tone">{{ stop.late.text }}</small><small v-else>{{ formatTimeWindow(stop.window) }}</small></span>
          <button class="wro-icon" type="button" aria-label="More">
            <Icon name="more" :size="20" />
          </button>
        </div>
      </section>
      <footer class="wro-endbar">
        <span>Predicted end <b>12:40 PM</b> · on plan</span>
        <button class="wfa-link wfa-link--danger" type="button"><Icon name="flag" :size="18" /> End route</button>
      </footer>
      <template v-if="screen === `stop-menu`">
        <div class="wfa-dim"></div>
        <section class="wfa-sheet">
          <span class="wfa-sheet__grip"></span>
          <p class="wfa-kicker">Delivery · {{ currentStop.customer }}</p>
          <h2 class="wfa-verb wfa-verb--s wro-sheet-h">{{ currentStop.street }}</h2>
          <nav class="wfa-rows">
            <button class="wfa-row" type="button">
              <Icon name="navigate" :size="20" />
              <span class="wfa-row__t">Navigate</span>
            </button>
            <button class="wfa-row" type="button">
              <Icon name="info" :size="20" />
              <span class="wfa-row__t">Destination info</span>
            </button>
            <button class="wfa-row" type="button">
              <Icon name="share" :size="20" />
              <span class="wfa-row__t">Share ETA<small>Send 9:55 to {{ currentStop.customer }}</small></span>
            </button>
            <button class="wfa-row" type="button">
              <Icon name="note" :size="20" />
              <span class="wfa-row__t">Notes</span>
              <span class="wfa-row__v">1</span>
            </button>
            <button class="wfa-row" type="button">
              <Icon name="scan" :size="20" />
              <span class="wfa-row__t">Scan barcode</span>
            </button>
          </nav>
        </section>
      </template>
    </template>
    <template v-else-if="screen === `end`">
      <section class="wfa-body">
        <p class="wfa-kicker">3 of 15 done · 12 pending</p>
        <h1 class="wfa-verb">End the<br />route now?</h1>
        <p class="wfa-sub">The 12 destinations left stay pending. You can reopen the route later today and pick up where you stopped.</p>
      </section>
      <div class="wfa-strip wro-strip--tall">
        <MapView class="wfa-strip__map" :statuses="statuses" :current="currentStopIndex" started :pad="20" dots />
      </div>
      <footer class="wfa-foot wfa-foot--row">
        <button class="wfa-btn wfa-btn--ghost" type="button">Keep driving</button>
        <button class="wfa-btn wfa-btn--danger" type="button"><Icon name="flag" :size="20" :stroke="2.4" /> End route</button>
      </footer>
    </template>
  </WfaFrame>
</template>

<style scoped>
.wro-map {
  position: absolute;
  inset: 0;
}
.wro-float {
  z-index: 5;
  top: 54px;
  left: var(--w-g);
  right: var(--w-g);
  align-items: center;
  gap: 8px;
  display: flex;
  position: absolute;
}
.wro-round {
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
  box-shadow: 0 6px 16px #00000038;
}
.wro-pill {
  background: var(--w-paper);
  border-radius: 24px;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 6px;
  height: 48px;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
  box-shadow: 0 6px 16px #00000038;
}
.wro-locate {
  z-index: 5;
  right: var(--w-g);
  position: absolute;
  bottom: 352px;
}
.wro-sheet {
  z-index: 5;
  padding: 24px var(--w-g) 34px;
  background: var(--w-paper);
  border-radius: 28px 28px 0 0;
  flex-direction: column;
  gap: 4px;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  box-shadow: 0 -10px 30px #0000003d;
}
.wro-sheet .wfa-slide {
  margin-top: 8px;
}
.wfa-verb-s {
  color: var(--w-ink-2);
  margin: 8px 0 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 28px;
}
.wro-verb-s {
  margin-top: 12px;
}
.wro-addr {
  letter-spacing: -0.03em;
  margin: 4px 0 0;
  font-size: 40px;
  font-weight: 800;
  line-height: 44px;
}
.wro-small {
  font-size: 17px !important;
}
.wro-gap {
  margin-top: 24px;
}
.wro-gap-s {
  margin-top: 16px;
}
.wro-copy {
  flex-direction: column;
  align-items: stretch;
  margin-top: 32px;
  display: flex;
}
.wro-copy__from,
.wro-copy__to {
  border-radius: 20px;
  flex-direction: column;
  gap: 4px;
  padding: 20px;
  display: flex;
}
.wro-copy__from {
  background: var(--w-paper-2);
}
.wro-copy__to {
  background: var(--w-deep);
  color: #fff;
}
.wro-copy__to .wfa-chip--go {
  color: #fff;
  background: #80bf0059;
}
.wro-copy b {
  font-size: 24px;
  font-weight: 800;
  line-height: 30px;
}
.wro-copy small {
  opacity: 0.75;
  font-size: 13px;
}
.wro-copy__arrow {
  color: var(--w-ink-3);
  align-self: center;
  margin: 4px 0;
  display: inline-flex;
}
.wro-deck {
  height: 240px;
  margin-top: 24px;
  position: relative;
}
.wro-c {
  background: var(--w-paper-2);
  border-radius: 20px;
  flex-direction: column;
  justify-content: flex-end;
  gap: 6px;
  padding: 20px;
  display: flex;
  position: absolute;
  top: 0;
  bottom: 0;
}
.wro-c--now {
  background: var(--w-deep);
  color: #fff;
  left: 32px;
  right: 32px;
}
.wro-c--done,
.wro-c--next {
  width: 220px;
  top: 24px;
  bottom: 24px;
}
.wro-c--done {
  text-align: right;
  align-items: flex-end;
  right: calc(100% - 24px);
}
.wro-c--next {
  left: calc(100% - 24px);
}
.wro-c--done > :deep(*),
.wro-c--next > :deep(*) {
  visibility: hidden;
}
.wro-hint {
  color: var(--w-ink-3);
  align-items: center;
  gap: 6px;
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 20px;
  display: flex;
}
.wro-c__k {
  color: var(--w-ink-2);
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
  display: inline-flex;
}
.wro-c__v {
  font-size: 17px;
  font-weight: 700;
}
.wro-c--ahead {
  background: var(--w-navy);
}
.wfa--night .wro-c--ahead {
  background: #3b4a8a;
}
.wro-k-ahead {
  background: #ffffff38 !important;
}
.wro-push {
  margin-right: -12px;
  margin-left: auto !important;
}
.wro-strip {
  height: 112px;
  margin-top: 16px;
}
.wro-strip--tall {
  height: 176px;
}
.wro-switch {
  background: var(--w-deep);
  border-radius: 999px;
  padding: 3px;
  display: flex;
  position: absolute;
  bottom: 8px;
  right: 8px;
}
.wro-switch b {
  color: #ffffffb3;
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 13px;
  font-weight: 700;
}
.wro-switch b.on {
  color: #1e2b48;
  background: #fff;
}
.wro-toast {
  bottom: 130px;
}
.wro-visit {
  border-top: 2px solid var(--w-ink);
  grid-template-columns: 1fr auto auto;
  gap: 0 24px;
  margin-top: 8px;
  font-size: 15px;
  display: grid;
}
.wro-visit > :deep(*) {
  border-bottom: 1px solid var(--w-line);
  padding: 10px 0;
}
.wro-visit b {
  text-align: right;
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 700;
}
.wro-visit span {
  font-weight: 600;
}
.wro-visit em {
  text-align: right;
  color: var(--w-ink-2);
  font-variant-numeric: tabular-nums;
  font-style: normal;
  font-weight: 600;
}
.wro-visit em.hot {
  color: var(--w-ink);
  font-weight: 800;
}
.wfa-note-x {
  background: var(--w-warn);
  border-radius: 12px;
  gap: 8px;
  margin: 16px 0 0;
  padding: 12px 16px;
  font-size: 15px;
  font-weight: 600;
  line-height: 22px;
  display: flex;
}
.wfa-note-x :deep(svg) {
  color: var(--w-pin);
  flex: none;
}
.wro-list {
  margin: 8px var(--w-g) 0;
  flex-direction: column;
  gap: 8px;
  display: flex;
}
.wro-done {
  background: color-mix(in srgb, var(--w-go) 18%, transparent);
  height: 48px;
  color: var(--w-ink);
  cursor: pointer;
  border: none;
  border-radius: 14px;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  font-size: 15px;
  font-weight: 600;
  display: flex;
}
.wro-done span {
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  overflow: hidden;
}
.wro-now {
  background: var(--w-deep);
  color: #fff;
  border-radius: 20px;
  flex-direction: column;
  gap: 4px;
  padding: 12px 16px 16px;
  display: flex;
}
.wro-now__top {
  align-items: center;
  gap: 8px;
  display: flex;
}
.wro-type {
  color: #ffffffbf;
  flex: 1;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
}
.wro-icon {
  width: 44px;
  height: 44px;
  color: inherit;
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: none;
  justify-content: center;
  align-items: center;
  margin-right: -8px;
  display: inline-flex;
}
.wro-now__addr {
  font-size: 24px;
  font-weight: 800;
  line-height: 30px;
}
.wro-now__m {
  color: #ffffffbf;
  font-size: 13px;
  line-height: 20px;
}
.wro-now__btns {
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 8px;
  display: grid;
}
.wro-now__btns .wfa-btn {
  border-radius: 22px;
  height: 44px;
  font-size: 15px;
}
.wro-arrived {
  color: #fff;
  background: #ffffff24;
}
.wro-item {
  border-bottom: 1px solid var(--w-line);
  align-items: center;
  gap: 12px;
  min-height: 64px;
  padding: 0 0 0 4px;
  display: flex;
}
.wro-item__t {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.wro-item__t b {
  font-size: 15px;
  line-height: 22px;
}
.wro-item__t small {
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--w-ink-2);
  font-size: 13px;
  overflow: hidden;
}
.wro-item__eta {
  font-variant-numeric: tabular-nums;
  flex-direction: column;
  align-items: flex-end;
  font-size: 15px;
  font-weight: 800;
  display: flex;
}
.wro-item__eta small {
  color: var(--w-ink-2);
  font-size: 12px;
  font-weight: 600;
}
.wro-item__eta small.info {
  color: var(--w-route);
}
.wro-item__eta small.danger {
  color: var(--w-danger);
}
.wro-item .wro-icon {
  color: var(--w-ink-2);
}
.wro-endbar {
  z-index: 10;
  padding: 8px var(--w-g) 30px;
  border-top: 1px solid var(--w-line);
  background: var(--w-paper);
  color: var(--w-ink-2);
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.wro-endbar b {
  color: var(--w-ink);
}
.wro-endbar .wfa-link {
  margin: 0 -12px 0 0;
}
.wro-sheet-h {
  margin-top: 4px;
}
.wro-bad {
  background: color-mix(in srgb, var(--w-danger) 12%, var(--w-paper));
}
.wro-bad :deep(svg) {
  color: var(--w-danger);
}
.wro-sheetbtns {
  flex-direction: column;
  gap: 8px;
  margin-top: 24px;
  display: flex;
}
.wro-elist {
  min-height: 0;
  margin: 8px var(--w-g) 0;
  flex-direction: column;
  flex: auto;
  display: flex;
  overflow: hidden;
}
.wro-erow {
  border-bottom: 1px solid var(--w-line);
  align-items: flex-start;
  gap: 12px;
  padding: 12px 0;
  display: flex;
}
.wro-erow__t {
  flex-direction: column;
  flex: 1;
  gap: 2px;
  min-width: 0;
  display: flex;
}
.wro-erow__t b {
  font-size: 15px;
  line-height: 20px;
}
.wro-erow__t small {
  color: var(--w-ink-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  line-height: 18px;
  overflow: hidden;
}
.wro-erow__t em {
  color: var(--w-ink);
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-style: normal;
  font-weight: 600;
  line-height: 18px;
  display: flex;
}
.wro-erow__t em :deep(svg) {
  color: var(--w-pin);
  flex: none;
}
.wro-erow .wfa-chip {
  flex: none;
  font-size: 12px;
}
.wro-left {
  grid-template-columns: repeat(15, 1fr);
  gap: 4px;
  margin-top: 24px;
  display: grid;
}
.wro-left span {
  background: var(--w-paper-3);
  border-radius: 6px;
  height: 24px;
}
.wro-left span.on {
  background: var(--w-go);
}
</style>
