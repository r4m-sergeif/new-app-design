<script lang="ts">
const currentStopIndex = 3

const selectedPlaceIndex = 2
</script>

<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import WfoShell from '@/components/concepts/wayfinding/WfoShell.vue'

interface PlaceOption {
  key: number
  title: string
  meta: string
}

defineProps<{
  screen?: string
}>()
const pendingStatuses = demoDestinations.map(() => `pending`)
const movingStop = demoDestinations[4]
const statuses = demoDestinations.map((_, index) => (index < currentStopIndex ? `completed` : `pending`))
const otherStops = demoDestinations.slice(currentStopIndex).filter((destination) => destination.id !== movingStop.id)
const placeOptions = otherStops
  .map(
    (destination, index): PlaceOption => ({
      key: destination.id,
      title: index === 0 ? `First · before ${destination.street}` : `After ${otherStops[index - 1].street}`,
      meta:
        index === 0
          ? `Next destination · ${destination.eta}`
          : index === 1
            ? `Now here · ${otherStops[index - 1].eta} · then ${destination.street}`
            : `${otherStops[index - 1].eta} · then ${destination.street} ${destination.eta}`,
    }),
  )
  .concat([
    {
      key: 0,
      title: `Last · after ${otherStops[otherStops.length - 1].street}`,
      meta: `${otherStops[otherStops.length - 1].eta} · then back to the depot`,
    },
  ])
const calendarDays = Array.from(
  {
    length: 35,
  },
  (_, index) => (index < 30 ? index + 1 : 0),
)
const hourOptions = [`7`, `8`, `9`, `10`, `11`]
const minuteOptions = [`50`, `55`, `00`, `05`, `10`]
</script>

<template>
  <WfoShell v-if="screen === `edit`" time="9:51" crumb="Edit route">
    <template #right>
      <button class="we-start" type="button" aria-label="Start time 9:00 AM"><Icon name="clock" :size="18" /> 9:00 AM</button>
      <button class="wfo-top__btn" type="button" aria-label="Edit actions">
        <Icon name="more" :size="24" />
      </button>
    </template>
    <template #default>
      <section class="wfo-body">
        <p class="wfo-kicker">15 destinations · finish about 12:40 PM</p>
        <h1 class="wfo-verb wfo-verb--mid">Edit the route.</h1>
        <div class="wfo-field we-gap">
          <Icon name="plus" :size="20" />
          <span class="wfo-field__t wfo-field__t--ph">Add an address</span>
          <button class="wfo-field__btn" type="button" aria-label="Say the address">
            <Icon name="mic" :size="20" />
          </button>
          <button class="wfo-field__btn" type="button" aria-label="Scan the address">
            <Icon name="camera" :size="20" />
          </button>
        </div>
      </section>
      <div class="wfo-strip we-strip">
        <MapView class="wfo-strip__map" :statuses="statuses" :current="currentStopIndex" started :pad="16" dots />
        <div class="wfo-strip__btns we-btns">
          <button class="wfo-round wfo-round--float" type="button" aria-label="Full map">
            <Icon name="map" :size="20" />
          </button>
          <button class="wfo-round wfo-round--float" type="button" aria-label="Show my location">
            <Icon name="locate" :size="20" />
          </button>
          <button class="wfo-round wfo-round--float" type="button" aria-label="Map tips">
            <Icon name="info" :size="20" />
          </button>
        </div>
      </div>
      <section class="wfo-body wfo-body--tight wfo-grow">
        <div class="wfo-path">
          <div class="wfo-path__stop home">
            <span class="wfo-path__t">Start · depot<small>{{ demoDepot.street }}, {{ demoDepot.city }}</small></span>
            <span class="wfo-path__more">
              <Icon name="more" :size="20" />
            </span>
          </div>
          <div class="wfo-path__stop done">
            <span class="wfo-path__t">3 destinations done<small>Locked · {{ demoDestinations[0].street }} and 2 more</small></span>
            <Icon class="we-lock" name="lock" :size="18" />
          </div>
          <div
            v-for="destination in demoDestinations.slice(currentStopIndex, 7)"
            :key="destination.id"
            class="wfo-path__stop"
            :class="{ now: destination.id === 4 }"
          >
            <span class="wfo-path__t">{{ destination.street }}<small>Delivery · {{ destination.customer }}</small></span>
            <span class="wfo-path__more">
              <Icon name="more" :size="20" />
            </span>
            <span class="we-handle" aria-label="Drag to reorder">
              <Icon name="menu" :size="20" />
            </span>
          </div>
        </div>
      </section>
      <footer class="wfo-foot wfo-foot--row we-foot">
        <button class="wfo-ghost" type="button"><Icon name="sliders" :size="20" /> Settings</button>
        <button class="wfo-go" type="button"><Icon name="check" :size="20" :stroke="2.6" /> Done</button>
      </footer>
    </template>
  </WfoShell>
  <WfoShell v-else-if="screen === `menu`" time="9:52" crumb="Edit Route 0001">
    <div class="wfo-levels">
      <button class="wfo-lvl wfo-lvl--far" type="button">
        <span class="wfo-lvl__k">Day</span>
        <span class="wfo-lvl__v">Thursday, Nov 12</span>
      </button>
      <button class="wfo-lvl wfo-lvl--here" type="button">
        <span class="wfo-lvl__k">Editing</span>
        <span class="wfo-lvl__v">Route 0001</span>
        <span class="wfo-lvl__m">15 destinations · 17 mi · starts 9:00 AM</span>
      </button>
    </div>
    <section class="wfo-body wfo-body--tight">
      <div class="wfo-rows">
        <button class="wfo-row wfo-row--go" type="button">
          <span class="wfo-ico wfo-ico--go">
            <Icon name="route" :size="20" />
          </span>
          <span class="wfo-row__t">Re-optimize route<small>Find the fastest order again</small></span>
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="sliders" :size="20" />
          </span>
          <span class="wfo-row__t">Route settings<small>Name, start time, route end</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="export" :size="20" />
          </span>
          <span class="wfo-row__t">Import addresses<small>CSV, XLS, Drive, Dropbox</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="refresh" :size="20" />
          </span>
          <span class="wfo-row__t">Refresh route</span>
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="search" :size="20" />
          </span>
          <span class="wfo-row__t">Search in route</span>
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="share" :size="20" />
          </span>
          <span class="wfo-row__t">Export route</span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="plus" :size="20" />
          </span>
          <span class="wfo-row__t">Plan new route</span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row wfo-row--danger" type="button">
          <span class="wfo-ico wfo-ico--danger">
            <Icon name="trash" :size="20" />
          </span>
          <span class="wfo-row__t">Delete route</span>
        </button>
      </div>
    </section>
  </WfoShell>
  <WfoShell v-else-if="screen === `import`" time="9:52" crumb="Edit Route 0001">
    <section class="wfo-body">
      <p class="wfo-kicker">Add many destinations at once</p>
      <h1 class="wfo-verb wfo-verb--mid">Import<br />addresses.</h1>
      <div class="wfo-choices we-gap">
        <button class="wfo-choice on" type="button">
          <span class="wfo-ico wfo-ico--go">
            <Icon name="export" :size="20" />
          </span>
          <span class="wfo-row__t">Upload CSV or XLS file<small>From this phone</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-choice" type="button">
          <span class="wfo-ico">
            <Icon name="layers" :size="20" />
          </span>
          <span class="wfo-row__t">Google Drive<small>Pick a sheet from your Drive</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-choice" type="button">
          <span class="wfo-ico">
            <Icon name="box" :size="20" />
          </span>
          <span class="wfo-row__t">Dropbox<small>Pick a file from Dropbox</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
      </div>
      <p class="wfo-note wfo-note--info"><Icon name="info" :size="18" /> One address per row. Name, phone and time window columns are optional.</p>
    </section>
    <footer class="wfo-foot">
      <button class="wfo-ghost wfo-go--wide" type="button"><Icon name="copy" :size="20" /> Download route template</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `reopt`" time="9:53" crumb="Route 0001">
    <section class="wfo-body">
      <p class="wfo-kicker">Please wait · 15 destinations</p>
      <h1 class="wfo-verb">Planning<br />route…</h1>
      <div class="wfo-path we-gap">
        <div class="wfo-path__stop done">
          <span class="wfo-path__t">Checking addresses<small>15 of 15 found</small></span>
          <Icon class="we-ok" name="check" :size="20" :stroke="2.6" />
        </div>
        <div class="wfo-path__stop now">
          <span class="wfo-path__t">Calculating drive times<small>Live traffic for Thursday morning</small></span>
        </div>
        <div class="wfo-path__stop">
          <span class="wfo-path__t">Ordering destinations<small>Shortest drive, windows kept</small></span>
        </div>
      </div>
    </section>
    <div class="wfo-strip we-reopt">
      <MapView class="wfo-strip__map" :statuses="statuses" :current="currentStopIndex" started :pad="24" dots />
      <span class="we-reopt__bar">
        <i></i>
      </span>
    </div>
  </WfoShell>
  <WfoShell v-else-if="screen === `delroute`" time="9:53" crumb="Edit Route 0001">
    <section class="wfo-body">
      <p class="wfo-kicker">Route 0001 · Thursday, Nov 12</p>
      <h1 class="wfo-verb">Delete<br />this route?</h1>
      <dl class="wfo-facts">
        <div>
          <dt>Destinations</dt>
          <dd>15</dd>
        </div>
        <div>
          <dt>Distance</dt>
          <dd>17 mi</dd>
        </div>
        <div>
          <dt>Start</dt>
          <dd>9:00</dd>
        </div>
      </dl>
      <p class="wfo-note wfo-note--bad"><Icon name="trash" :size="18" /> The route and its destinations are removed for you and dispatch. This can't be undone.</p>
    </section>
    <footer class="wfo-foot wfo-foot--stack">
      <button class="wfo-ghost wfo-go--wide" type="button">Keep the route</button>
      <button class="wfo-go wfo-danger wfo-go--wide" type="button"><Icon name="trash" :size="20" :stroke="2.2" /> Delete route</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `date`" time="8:34" crumb="Route settings" :cells="[2, 0, 0, 0]">
    <section class="wfo-body">
      <p class="wfo-kicker">Start date</p>
      <h1 class="wfo-verb wfo-verb--mid">Thursday,<br />November 12.</h1>
      <div class="we-month">
        <button class="wfo-round" type="button" aria-label="Previous month">
          <Icon name="chevron-left" :size="20" />
        </button>
        <b>November 2026</b>
        <button class="wfo-round" type="button" aria-label="Next month">
          <Icon name="chevron-right" :size="20" />
        </button>
      </div>
      <div class="we-cal">
        <span v-for="(letter, index) in [`S`, `M`, `T`, `W`, `T`, `F`, `S`]" :key="index" class="we-cal__h">{{ letter }}</span>
        <button
          v-for="(day, index) in calendarDays"
          :key="index"
          type="button"
          :class="{ on: day === 12, past: day > 0 && day < 12 }"
          :disabled="!day"
        >{{ day || `` }}</button>
      </div>
      <div class="wfo-links">
        <button class="wfo-link" type="button"><Icon name="calendar" :size="20" /> Today</button>
      </div>
    </section>
    <footer class="wfo-foot">
      <button class="wfo-go wfo-go--wide" type="button">Confirm</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `time`" time="8:34" crumb="Route settings" :cells="[2, 0, 0, 0]">
    <section class="wfo-body">
      <p class="wfo-kicker">Route start time · Thursday, Nov 12</p>
      <h1 class="wfo-verb">9:00 AM.</h1>
      <div class="we-wheel">
        <span class="we-wheel__band"></span>
        <div class="we-wheel__col">
          <span v-for="(hour, index) in hourOptions" :key="hour" :class="{ on: index === 2 }">{{ hour }}</span>
        </div>
        <b class="we-wheel__sep">:</b>
        <div class="we-wheel__col">
          <span v-for="(minute, index) in minuteOptions" :key="minute" :class="{ on: index === 2 }">{{ minute }}</span>
        </div>
        <div class="we-wheel__col we-wheel__col--ap">
          <span></span>
          <span></span>
          <span class="on">AM</span>
          <span>PM</span>
          <span></span>
        </div>
      </div>
      <div class="wfo-links">
        <button class="wfo-link" type="button"><Icon name="clock" :size="20" /> Now</button>
      </div>
    </section>
    <footer class="wfo-foot">
      <button class="wfo-go wfo-go--wide" type="button">Confirm</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `hint`" time="9:54" crumb="Edit Route 0001">
    <div class="wfo-strip we-full">
      <MapView class="wfo-strip__map" :statuses="statuses" :current="currentStopIndex" started :pad="28" dots />
      <div class="wfo-strip__btns we-btns">
        <button class="wfo-round wfo-round--float wfo-round--on" type="button" aria-label="Close full map">
          <Icon name="list" :size="20" />
        </button>
        <button class="wfo-round wfo-round--float" type="button" aria-label="Show my location">
          <Icon name="locate" :size="20" />
        </button>
        <button class="wfo-round wfo-round--float wfo-round--on" type="button" aria-label="Map tips">
          <Icon name="info" :size="20" />
        </button>
      </div>
      <span class="we-press">
        <i></i>
        <b></b>
      </span>
      <div class="wfo-toast we-toast">
        <Icon name="pin" :size="20" />
        <span>Long-press the map to add a destination</span>
        <button type="button">Got it</button>
      </div>
    </div>
    <footer class="wfo-foot wfo-foot--row">
      <button class="wfo-ghost" type="button"><Icon name="sliders" :size="20" /> Settings</button>
      <button class="wfo-go" type="button"><Icon name="check" :size="20" :stroke="2.6" /> Done</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `voice`" time="9:55" crumb="Add a destination">
    <section class="wfo-body">
      <p class="wfo-kicker">Listening · English (United States)</p>
      <h1 class="wfo-verb">Say the<br />address.</h1>
      <p class="we-heard">“350 Fifth Avenue New…”</p>
    </section>
    <div class="we-mic">
      <span class="we-mic__ring we-mic__ring--b"></span>
      <span class="we-mic__ring"></span>
      <button class="we-mic__btn" type="button" aria-label="Tap to stop listening">
        <Icon name="mic" :size="40" :stroke="2.2" />
      </button>
    </div>
    <p class="we-tap">Tap to stop listening</p>
    <footer class="wfo-foot wfo-foot--row">
      <button class="wfo-ghost" type="button"><Icon name="keyboard" :size="20" /> Type it</button>
      <button class="wfo-ghost" type="button"><Icon name="layers" :size="20" /> Language</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `scan` || screen === `mode`" time="9:56" crumb="Add a destination" dark>
    <template #right>
      <button class="wfo-top__btn" type="button" aria-label="Scanning mode">
        <Icon name="sliders" :size="22" />
      </button>
    </template>
    <template #default>
      <section class="wfo-body">
        <p class="wfo-kicker">Fit the address inside the frame</p>
        <h1 class="wfo-verb wfo-verb--mid">Scan an address.</h1>
      </section>
      <div class="wfo-cam we-cam">
        <span class="we-paper">
          <b>Mia Chen</b>
          <span>350 5th Ave</span>
          <span>New York, NY 10118</span>
        </span>
        <span class="we-frame"></span>
        <span class="we-found"><Icon name="check" :size="14" :stroke="3" /> 350 5th Ave, New York</span>
      </div>
      <footer class="wfo-foot we-camfoot">
        <button class="wfo-link" type="button"><Icon name="search" :size="20" /> Type it</button>
        <button class="we-shutter" type="button" aria-label="Capture"></button>
        <button class="wfo-link we-mode" type="button">Manual</button>
      </footer>
    </template>
    <template v-if="screen === `mode`" #over>
      <div class="wfo-scrim"></div>
      <section class="wfo-sheet">
        <span class="wfo-sheet__grab"></span>
        <p class="wfo-kicker">Address scanner</p>
        <h2 class="wfo-verb wfo-verb--mid">Scanning mode.</h2>
        <div class="wfo-choices we-gap">
          <button class="wfo-choice on" type="button">
            <span class="wfo-choice__dot">
              <Icon name="check" :size="14" :stroke="3" />
            </span>
            <span class="wfo-row__t">Manual<small>Tap capture once the address is found</small></span>
          </button>
          <button class="wfo-choice" type="button">
            <span class="wfo-choice__dot"></span>
            <span class="wfo-row__t">Automatic<small>Captures by itself when it’s sharp</small></span>
          </button>
        </div>
      </section>
    </template>
  </WfoShell>
  <WfoShell v-else-if="screen === `stop`" time="9:57" crumb="Edit Route 0001">
    <div class="wfo-levels">
      <button class="wfo-lvl wfo-lvl--far" type="button">
        <span class="wfo-lvl__k">Editing</span>
        <span class="wfo-lvl__v">Route 0001</span>
      </button>
      <button class="wfo-lvl wfo-lvl--here" type="button">
        <span class="wfo-lvl__k">Destination</span>
        <span class="wfo-lvl__v">{{ movingStop.street }}</span>
        <span class="wfo-lvl__m">Delivery · {{ movingStop.customer }} · ETA {{ movingStop.eta }}</span>
      </button>
    </div>
    <section class="wfo-body wfo-body--tight">
      <div class="wfo-rows">
        <button class="wfo-row" type="button">
          <span class="wfo-ico wfo-ico--go">
            <Icon name="edit" :size="20" />
          </span>
          <span class="wfo-row__t">Edit destination<small>Address, type, time, notes</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="home" :size="20" />
          </span>
          <span class="wfo-row__t">Make it the start</span>
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="chevron-left" :size="20" />
          </span>
          <span class="wfo-row__t">Move to first</span>
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="flag" :size="20" />
          </span>
          <span class="wfo-row__t">Move to last</span>
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="list" :size="20" />
          </span>
          <span class="wfo-row__t">Move after another destination…</span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row wfo-row--danger" type="button">
          <span class="wfo-ico wfo-ico--danger">
            <Icon name="trash" :size="20" />
          </span>
          <span class="wfo-row__t">Delete destination</span>
        </button>
      </div>
    </section>
  </WfoShell>
  <WfoShell v-else-if="screen === `seq`" time="9:57" crumb="Edit Route 0001">
    <section class="wfo-body">
      <p class="wfo-kicker">Move {{ movingStop.street }} · {{ placeOptions.length }} places</p>
      <h1 class="wfo-verb wfo-verb--mid">Where should<br />it go?</h1>
    </section>
    <section class="wfo-body wfo-body--tight wfo-grow">
      <div class="wfo-path">
        <div class="wfo-path__stop done">
          <span class="wfo-path__t">3 destinations done<small>Locked</small></span>
          <Icon class="we-lock" name="lock" :size="18" />
        </div>
        <button
          v-for="(option, index) in placeOptions"
          :key="option.key"
          class="wfo-path__stop"
          :class="{ now: index === selectedPlaceIndex }"
          type="button"
        >
          <span class="wfo-path__t">{{ option.title }}<small>{{ option.meta }}</small></span>
          <span class="we-radio" :class="{ on: index === selectedPlaceIndex }">
            <Icon v-if="index === selectedPlaceIndex" name="check" :size="14" :stroke="3" />
          </span>
        </button>
      </div>
    </section>
    <section class="wfo-body wfo-body--tight">
      <p class="wfo-note wfo-note--info we-note"><Icon name="lock" :size="18" /> Optimization keeps this place locked.</p>
    </section>
    <footer class="wfo-foot">
      <button class="wfo-go wfo-go--wide" type="button">Move after {{ otherStops[1].street }}</button>
    </footer>
  </WfoShell>
  <WfoShell v-else-if="screen === `deldest`" time="9:58" crumb="Edit Route 0001">
    <section class="wfo-body">
      <p class="wfo-kicker">Route 0001 · Delivery</p>
      <h1 class="wfo-verb">Delete<br />this destination?</h1>
      <p class="wfo-verb-s">{{ movingStop.street }}</p>
      <p class="wfo-sub">{{ movingStop.customer }} · {{ movingStop.city }}</p>
    </section>
    <div class="wfo-strip we-tall">
      <MapView
        class="wfo-strip__map"
        :statuses="statuses"
        :current="currentStopIndex"
        started
        :focus="[demoDestinations[3], movingStop, demoDestinations[5]]"
        :pad="40"
        dots
      />
    </div>
    <section class="wfo-body wfo-body--tight">
      <p class="wfo-note wfo-note--bad"><Icon name="trash" :size="18" /> {{ movingStop.customer }} is removed from the route and gets no ETA. The order of the other destinations stays the same.</p>
    </section>
    <footer class="wfo-foot wfo-foot--stack">
      <button class="wfo-ghost wfo-go--wide" type="button">Keep the destination</button>
      <button class="wfo-go wfo-danger wfo-go--wide" type="button"><Icon name="trash" :size="20" :stroke="2.2" /> Delete destination</button>
    </footer>
  </WfoShell>
  <WfoShell v-else time="9:59" crumb="Edit Route 0001">
    <div class="wfo-levels">
      <button class="wfo-lvl wfo-lvl--far" type="button">
        <span class="wfo-lvl__k">Editing</span>
        <span class="wfo-lvl__v">Route 0001</span>
      </button>
      <button class="wfo-lvl wfo-lvl--here" type="button">
        <span class="wfo-lvl__k">Start point</span>
        <span class="wfo-lvl__v">{{ demoDepot.street }}</span>
        <span class="wfo-lvl__m">Depot · {{ demoDepot.city }}</span>
      </button>
    </div>
    <div class="wfo-strip we-tall">
      <MapView class="wfo-strip__map" :statuses="pendingStatuses" :focus="[demoDepot, movingStop]" :pad="48" dots />
    </div>
    <section class="wfo-body wfo-body--tight">
      <div class="wfo-rows">
        <button class="wfo-row" type="button">
          <span class="wfo-ico wfo-ico--go">
            <Icon name="edit" :size="20" />
          </span>
          <span class="wfo-row__t">Change start point<small>Search an address or pick on the map</small></span>
          <Icon class="wfo-row__end" name="chevron-right" :size="20" />
        </button>
        <button class="wfo-row" type="button">
          <span class="wfo-ico">
            <Icon name="locate" :size="20" />
          </span>
          <span class="wfo-row__t">Use my location<small>W 33rd St, New York</small></span>
        </button>
      </div>
    </section>
  </WfoShell>
</template>

<style scoped>
.we-gap {
  margin-top: 16px;
}
.we-strip {
  height: 120px;
  margin-top: 16px;
}
.we-btns {
  flex-direction: row;
}
.we-btns .wfo-round {
  width: 44px;
  height: 44px;
}
.we-handle {
  width: 44px;
  height: 44px;
  color: var(--w-ink-3);
  flex: none;
  justify-content: center;
  align-items: center;
  margin-right: -10px;
  display: inline-flex;
}
.we-start {
  background: var(--w-paper-2);
  height: 44px;
  color: var(--w-ink);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  cursor: pointer;
  border: none;
  border-radius: 22px;
  flex: none;
  align-items: center;
  gap: 6px;
  padding: 0 12px;
  font-size: 15px;
  font-weight: 700;
  display: inline-flex;
}
.we-lock {
  color: var(--w-ink-3);
  flex: none;
}
.we-foot {
  padding-top: 12px;
}
.we-ok {
  color: #4a7a00;
  flex: none;
}
.we-reopt {
  height: 260px;
}
.we-reopt__bar {
  background: #fffc;
  border-radius: 4px;
  height: 8px;
  position: absolute;
  bottom: 16px;
  left: 16px;
  right: 16px;
  overflow: hidden;
}
.we-reopt__bar i {
  background: var(--w-go);
  border-radius: 4px;
  width: 55%;
  height: 100%;
  display: block;
}
.we-month {
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  display: flex;
}
.we-month b {
  font-size: 17px;
  font-weight: 800;
}
.we-cal {
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-top: 12px;
  display: grid;
}
.we-cal__h {
  text-align: center;
  color: var(--w-ink-2);
  font-size: 12px;
  font-weight: 700;
  line-height: 24px;
}
.we-cal button {
  height: 44px;
  color: var(--w-ink);
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 14px;
  padding: 0;
  font-size: 15px;
  font-weight: 700;
}
.we-cal button.past {
  color: var(--w-ink-3);
}
.we-cal button.today {
  box-shadow: inset 0 0 0 2px var(--w-line);
}
.we-cal button.on {
  background: var(--w-ink);
  color: #fff;
}
.we-wheel {
  background: var(--w-paper-2);
  border-radius: 20px;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
  padding: 8px 0;
  display: flex;
  position: relative;
}
.we-wheel__band {
  background: var(--w-paper);
  border-radius: 14px;
  height: 52px;
  position: absolute;
  top: calc(50% - 26px);
  left: 12px;
  right: 12px;
  box-shadow: 0 2px 8px #1e2b481a;
}
.we-wheel__col {
  flex-direction: column;
  align-items: center;
  width: 64px;
  display: flex;
  position: relative;
}
.we-wheel__col span {
  height: 48px;
  color: var(--w-ink-3);
  font-variant-numeric: tabular-nums;
  font-size: 20px;
  font-weight: 600;
  line-height: 48px;
}
.we-wheel__col span.on {
  color: var(--w-ink);
  font-size: 28px;
  font-weight: 800;
}
.we-wheel__col--ap span.on {
  font-size: 20px;
}
.we-wheel__sep {
  font-size: 28px;
  font-weight: 800;
  position: relative;
}
.we-full {
  flex: auto;
  height: auto;
  margin-top: 16px;
}
.we-press {
  position: absolute;
  top: 220px;
  left: 150px;
}
.we-press i {
  background: #ff64002e;
  border-radius: 50%;
  width: 56px;
  height: 56px;
  position: absolute;
  top: -28px;
  left: -28px;
  box-shadow: 0 0 0 10px #ff640014;
}
.we-press b {
  background: var(--w-pin);
  border: 3px solid #fff;
  border-radius: 50%;
  width: 16px;
  height: 16px;
  position: absolute;
  top: -8px;
  left: -8px;
}
.we-toast {
  bottom: 12px;
  left: 12px;
  right: 12px;
}
.we-heard {
  color: var(--w-ink-3);
  margin: 16px 0 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 28px;
}
.we-mic {
  justify-content: center;
  align-items: center;
  height: 260px;
  margin-top: 16px;
  display: flex;
  position: relative;
}
.we-mic__ring {
  background: color-mix(in srgb, var(--w-go) 22%, #fff);
  border-radius: 50%;
  width: 180px;
  height: 180px;
  position: absolute;
}
.we-mic__ring--b {
  background: color-mix(in srgb, var(--w-go) 10%, #fff);
  width: 240px;
  height: 240px;
}
.we-mic__btn {
  background: var(--w-go);
  width: 112px;
  height: 112px;
  color: var(--w-go-ink);
  cursor: pointer;
  border: none;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  position: relative;
}
.we-tap {
  text-align: center;
  color: var(--w-ink-2);
  margin: 8px 0 0;
  font-size: 15px;
  font-weight: 600;
}
.we-cam {
  margin: 24px var(--w-g) 0;
  background: radial-gradient(100% 80% at 50% 40%, #50545e 0%, #1c1f26 85%);
  flex: auto;
}
.we-paper {
  color: #141414;
  background: #f3efe7;
  border-radius: 6px;
  flex-direction: column;
  gap: 2px;
  width: 240px;
  padding: 20px;
  font-size: 15px;
  line-height: 20px;
  display: flex;
  position: absolute;
  top: 70px;
  left: calc(50% - 120px);
  transform: rotate(-2deg);
}
.we-frame {
  border: 3px solid var(--w-go);
  border-radius: 16px;
  width: 280px;
  height: 132px;
  position: absolute;
  top: 54px;
  left: calc(50% - 140px);
}
.we-found {
  background: var(--w-go);
  color: var(--w-go-ink);
  white-space: nowrap;
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translate(-50%);
}
.we-camfoot {
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  margin-top: 0;
  display: grid;
}
.we-mode {
  justify-self: end;
  margin: 0 -12px 0 0;
}
.we-shutter {
  background: var(--w-go);
  cursor: pointer;
  border: 6px solid #fff;
  border-radius: 50%;
  width: 80px;
  height: 80px;
}
.we-radio {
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
.we-radio.on {
  border-color: var(--w-go);
  background: var(--w-go);
}
.we-note {
  margin: 0;
}
.we-tall {
  height: 160px;
}
</style>
