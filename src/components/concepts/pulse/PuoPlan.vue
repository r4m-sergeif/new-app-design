<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import MapView from '@/components/shared/MapView.vue'
import { formatTimeWindow, parseTimeWindow } from '@/modules/utils/map-projection-and-time'
import PuoShell from '@/components/concepts/pulse/PuoShell.vue'

interface AddressSuggestion {
  t: string
  s: string
  d: string
}

const props = defineProps<{
  screen?: string
}>()
const clockTime = computed(() =>
  props.screen === `edit` || props.screen === `scan`
    ? `9:52`
    : props.screen === `new`
      ? `7:32`
      : props.screen === `list`
        ? `7:40`
        : `7:35`,
)
const addedStop = demoDestinations[14]
const stopStatuses = demoDestinations.map(() => `pending`)
const addressSuggestions: AddressSuggestion[] = [
  {
    t: `500 8th Ave`,
    s: `New York, NY 10018`,
    d: `0.4 mi`,
  },
  {
    t: `500 8th Ave Garage`,
    s: `W 36th St, New York`,
    d: `0.5 mi`,
  },
  {
    t: `500 W 8th St`,
    s: `Brooklyn, NY 11224`,
    d: `11 mi`,
  },
]
const formatClock = (minutes: number) => `${((Math.floor(minutes / 60) + 11) % 12) + 1}:${String(minutes % 60).padStart(2, `0`)}`
const listedStops = computed(() => (props.screen === `edit` ? demoDestinations.slice(0, 7) : demoDestinations.slice(0, 6)))
</script>

<template>
  <PuoShell
    :head="screen === `scan` ? `none` : `push`"
    :time="clockTime"
    :close="screen === `added` || screen === `new`"
    :title="screen === `new` ? `New route` : screen === `add` ? `Add destination` : screen === `added` ? `Destination added` : screen === `list` ? `Route 0001` : `Edit route`"
    :sub="screen === `new` ? `Set up the basics, then add destinations` : screen === `add` ? `Route 0001 · 14 destinations so far` : screen === `added` ? `${addedStop.street} · destination 15 added` : screen === `list` ? `Thu, Nov 12 · starts 9:00 AM` : `15 destinations · starts 9:00 AM`"
    :sub-edit="screen === `edit`"
  >
    <template #right>
      <template v-if="screen === `list`">
        <button class="puo-icon" type="button" aria-label="Search">
          <Icon name="search" :size="20" />
        </button>
        <button class="puo-icon" type="button" aria-label="Route settings">
          <Icon name="sliders" :size="20" />
        </button>
      </template>
      <template v-else-if="screen === `edit`">
        <button class="puo-icon" type="button" aria-label="Map hint">
          <Icon name="info" :size="20" />
        </button>
        <button class="puo-icon" type="button" aria-label="More">
          <Icon name="more" :size="20" />
        </button>
      </template>
      <button v-else-if="screen === `added`" class="puo-icon" type="button" aria-label="More">
        <Icon name="more" :size="20" />
      </button>
    </template>
    <template #default>
      <template v-if="screen === `new`">
        <section class="puo-card pl-start">
          <span class="puo-hero__k">Starts</span>
          <div class="pl-start__row">
            <button class="pl-start__time" type="button">9:00 <small>AM</small></button>
            <button class="puo-chip" type="button"><Icon name="calendar" :size="16" /> Thu, Nov 12</button>
          </div>
          <span class="puo-hero__m">Back time shows up once destinations are added</span>
        </section>
        <p class="puo-cap">General</p>
        <div class="puo-group pl-g">
          <div class="puo-field">
            <small>Route name</small>
            <b>New York Last Mile Route 0001</b>
          </div>
        </div>
        <p class="puo-cap">Optimization</p>
        <div class="puo-group pl-g">
          <div class="puo-row">
            <span class="puo-row__b">
              <b>Enable optimization</b>
              <small>Reorder destinations to minimize total travel time</small>
            </span>
            <i class="puo-switch puo-switch--on"></i>
          </div>
          <button class="puo-row" type="button">
            <span class="puo-row__b">
              <b>Route end</b>
              <small>End anywhere</small>
            </span>
            <Icon name="chevron-right" :size="18" />
          </button>
        </div>
        <p class="puo-cap">Multiple routes</p>
        <div class="puo-group pl-g">
          <div class="puo-row">
            <span class="puo-row__b">
              <b>Split into multiple routes</b>
              <small>The system may divide the route into two or more smaller routes</small>
            </span>
            <i class="puo-switch"></i>
          </div>
        </div>
        <div class="puo-cta">
          <button class="puo-go" type="button">Confirm</button>
        </div>
      </template>
      <template v-else-if="screen === `add`">
        <div class="puo-search puo-search--on">
          <Icon name="search" :size="20" />
          <span>500 8th<i class="pl-caret"></i></span>
          <button class="puo-ev__more" type="button" aria-label="Clear">
            <Icon name="close" :size="18" />
          </button>
          <button class="puo-ev__more" type="button" aria-label="Dictate address">
            <Icon name="mic" :size="20" />
          </button>
          <button class="puo-ev__more" type="button" aria-label="Scan address label">
            <Icon name="camera" :size="20" />
          </button>
        </div>
        <div class="puo-group pl-g pl-quick">
          <button class="puo-row" type="button">
            <Icon name="locate" :size="20" />
            <span class="puo-row__b">
              <b>Use current location</b>
              <small>6th Ave & W 35th St, New York</small>
            </span>
          </button>
          <button class="puo-row" type="button">
            <Icon name="drop" :size="20" />
            <span class="puo-row__b">
              <b>Import addresses</b>
              <small>CSV, Google Drive or Dropbox</small>
            </span>
            <Icon name="chevron-right" :size="18" />
          </button>
        </div>
        <p class="puo-cap">Suggestions</p>
        <div class="puo-list">
          <div v-for="suggestion in addressSuggestions" :key="suggestion.t" class="puo-ev">
            <Icon name="pin" :size="18" />
            <span class="puo-ev__b">
              <b>{{ suggestion.t }}</b>
              <small>{{ suggestion.s }}</small>
            </span>
            <span class="puo-ev__r">{{ suggestion.d }}</span>
          </div>
        </div>
        <p class="puo-cap">Recent</p>
        <div class="puo-list">
          <div class="puo-ev">
            <Icon name="clock" :size="18" />
            <span class="puo-ev__b">
              <b>Empire State Building</b>
              <small>350 5th Ave, New York, NY 10118</small>
            </span>
          </div>
          <div class="puo-ev">
            <Icon name="clock" :size="18" />
            <span class="puo-ev__b">
              <b>350 W 57th St</b>
              <small>New York, NY 10019</small>
            </span>
          </div>
        </div>
      </template>
      <template v-else-if="screen === `added`">
        <section class="pl-mapcard">
          <MapView
            class="puo-map"
            :statuses="stopStatuses"
            :focus="[{ x: addedStop.x - 40, y: addedStop.y - 30 }, { x: addedStop.x + 40, y: addedStop.y + 30 }]"
            bare
          />
          <span class="pl-pin">
            <Icon name="pin" :size="34" :stroke="2.2" />
          </span>
          <button class="pl-adjust" type="button"><Icon name="pin" :size="16" /> Adjust pin</button>
        </section>
        <section class="pl-addr">
          <b>{{ addedStop.street }}</b>
          <small>{{ addedStop.city }}, USA</small>
        </section>
        <section class="puo-card pl-svc">
          <p class="puo-cap">Service category</p>
          <div class="puo-chips">
            <button class="puo-chip puo-chip--on" type="button"><Icon name="drop" :size="16" /> Delivery</button>
            <button class="puo-chip" type="button"><Icon name="pickup" :size="16" /> Pickup</button>
            <button class="puo-chip" type="button"><Icon name="clock" :size="16" /> Service</button>
          </div>
          <div class="pl-svc__time">
            <span>
              <small>Service time</small>
              <b>5 min</b>
            </span>
            <button class="puo-icon" type="button" aria-label="Less">
              <Icon name="minus" :size="20" />
            </button>
            <button class="puo-icon" type="button" aria-label="More time">
              <Icon name="plus" :size="20" />
            </button>
          </div>
        </section>
        <div class="puo-group pl-g pl-fields">
          <div class="puo-field puo-field--empty">
            <small>Address 2</small>
            <b>Suite, floor, gate code</b>
          </div>
          <div class="puo-field">
            <small>Alias</small>
            <b>{{ addedStop.customer }}</b>
          </div>
          <div class="puo-field puo-field--empty">
            <small>Phone number</small>
            <b>Add phone</b>
          </div>
        </div>
        <div class="puo-cta">
          <div class="puo-pair">
            <button class="puo-sec" type="button">Go to route</button>
            <button class="puo-go" type="button"><Icon name="plus" :size="20" /> Add next</button>
          </div>
        </div>
      </template>
      <template v-else-if="screen === `list` || screen === `edit`">
        <section v-if="screen === `list`" class="puo-hero puo-hero--md">
          <span class="puo-hero__k">Plan now and you're back at</span>
          <span class="puo-hero__v">12:40 <small class="puo-ok">−18 min</small></span>
          <span class="puo-hero__m">15 destinations · 17 mi · order is not optimized yet</span>
        </section>
        <template v-else>
          <section class="pl-impact">
            <span>
              <small>Back at the depot</small>
              <b>12:46</b>
            </span>
            <span class="puo-delta puo-delta--warn">+6 min since edit</span>
          </section>
          <div class="puo-search">
            <Icon name="plus" :size="20" />
            <span>Enter address</span>
            <button class="puo-ev__more" type="button" aria-label="Dictate address">
              <Icon name="mic" :size="20" />
            </button>
            <button class="puo-ev__more" type="button" aria-label="Scan address">
              <Icon name="camera" :size="20" />
            </button>
          </div>
          <div class="puo-seg">
            <button class="on" type="button">List</button>
            <button type="button">Map</button>
          </div>
        </template>
        <section class="puo-list pl-rows">
          <div class="puo-ev">
            <span class="puo-ev__t">{{ screen === `edit` ? `9:02` : `9:00` }}</span>
            <Icon name="home" :size="18" />
            <span class="puo-ev__b">
              <b>Start · {{ demoDepot.street }}</b>
              <small>{{ screen === `edit` ? `Left 9:02 · ${demoDepot.city}` : demoDepot.city }}</small>
            </span>
            <button class="puo-ev__more" type="button" aria-label="Start point menu">
              <Icon name="more" :size="20" />
            </button>
          </div>
          <div
            v-for="(destination, index) in listedStops"
            :key="destination.id"
            class="puo-ev"
            :class="{ 'puo-ev--ok': screen === `edit` && index < 3, 'puo-ev--now': screen === `edit` && index === 3 }"
          >
            <span class="puo-ev__t">{{ screen === `edit` ? destination.eta.replace(/ [AP]M/, ``) : formatClock(parseTimeWindow(destination.window).start) }}</span>
            <Icon :name="screen === `edit` && index < 3 ? `check` : `menu`" :size="18" />
            <span class="puo-ev__b">
              <b>{{ destination.street }}</b>
              <small>{{ screen === `edit` && index < 3 ? `Delivered` : `Delivery · ${formatTimeWindow(destination.window)}` }}</small>
            </span>
            <button class="puo-ev__more" type="button" aria-label="Destination menu">
              <Icon name="more" :size="20" />
            </button>
          </div>
        </section>
        <div class="puo-cta pl-foot">
          <div v-if="screen === `list`" class="puo-pair">
            <button class="puo-sec puo-sec--sq" type="button" aria-label="Add destination">
              <Icon name="plus" :size="22" />
            </button>
            <button class="puo-go pl-hold" type="button">
              <i></i>
              <span><Icon name="route" :size="20" /> Hold to plan route</span>
            </button>
          </div>
          <div v-else class="puo-pair">
            <button class="puo-sec" type="button"><Icon name="sliders" :size="20" /> Settings</button>
            <button class="puo-go" type="button">Done</button>
          </div>
        </div>
      </template>
      <template v-else>
        <div class="pl-cam"></div>
        <header class="puo-push pl-scanhead">
          <button class="puo-icon" type="button" aria-label="Back">
            <Icon name="chevron-left" :size="22" :stroke="2.4" />
          </button>
          <span class="puo-push__t">
            <b>Scan address</b>
            <small>Frame the whole label</small>
          </span>
          <button class="puo-icon" type="button" aria-label="Flash">
            <Icon name="flash" :size="20" />
          </button>
          <button class="puo-icon" type="button" aria-label="Scanning mode">
            <Icon name="sliders" :size="20" />
          </button>
        </header>
        <section class="pl-label">
          <i class="pl-corner pl-corner--a"></i>
          <i class="pl-corner pl-corner--b"></i>
          <i class="pl-corner pl-corner--c"></i>
          <i class="pl-corner pl-corner--d"></i>
          <div class="pl-label__paper">
            <small>SHIP TO</small>
            <b>SAM OKAFOR</b>
            <b>200 E 61ST ST</b>
            <b>NEW YORK NY 10065</b>
          </div>
        </section>
        <section class="pl-found">
          <Icon name="pin" :size="20" />
          <span class="puo-ev__b">
            <b>200 E 61st St</b>
            <small>New York, NY 10065 · recognized</small>
          </span>
        </section>
        <div class="pl-shoot">
          <button class="puo-chip" type="button">Manual mode</button>
          <button class="pl-shutter" type="button" aria-label="Capture">
            <Icon name="camera" :size="30" />
          </button>
          <button class="puo-chip" type="button"><Icon name="search" :size="16" /> Type</button>
        </div>
      </template>
    </template>
  </PuoShell>
</template>

<style scoped>
.pl-start {
  flex-direction: column;
  margin-top: 20px;
  display: flex;
}
.pl-start__row {
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 4px;
  display: flex;
}
.pl-start__time {
  border: none;
  border-bottom: 2px dashed var(--p-line);
  letter-spacing: -0.03em;
  color: var(--p-ink);
  cursor: pointer;
  background: 0 0;
  padding: 0;
  font-size: 48px;
  font-weight: 700;
  line-height: 56px;
}
.pl-start__time small {
  letter-spacing: 0;
  color: var(--p-ink-2);
  font-size: 22px;
}
.pl-g {
  margin: 0 var(--p-g);
  background: var(--p-s1);
}
.pl-g .puo-row {
  cursor: default;
}
.pl-quick {
  margin-top: 12px;
}
.pl-caret {
  vertical-align: -3px;
  background: var(--p-blue);
  width: 2px;
  height: 18px;
  margin-left: 2px;
  display: inline-block;
}
.pl-mapcard {
  height: 148px;
  margin: 16px var(--p-g) 0;
  border: 1px solid var(--p-line);
  border-radius: 16px;
  position: relative;
  overflow: hidden;
}
.pl-pin {
  color: var(--p-pin);
  filter: drop-shadow(0 2px 4px #0006);
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -90%);
}
.pl-adjust {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  height: 44px;
  color: var(--p-ink);
  cursor: pointer;
  border-radius: 12px;
  align-items: center;
  gap: 6px;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
  position: absolute;
  bottom: 8px;
  right: 8px;
}
.pl-addr {
  margin: 16px var(--p-g) 0;
  flex-direction: column;
  display: flex;
}
.pl-addr b {
  font-size: 22px;
  line-height: 28px;
}
.pl-addr small {
  color: var(--p-ink-2);
  font-size: 13px;
  line-height: 18px;
}
.pl-svc {
  margin-top: 12px;
  padding: 12px 16px;
}
.pl-svc__time {
  align-items: center;
  gap: 8px;
  margin-top: 12px;
  display: flex;
}
.pl-svc__time span {
  flex-direction: column;
  flex: 1;
  display: flex;
}
.pl-svc__time small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.pl-svc__time b {
  font-size: 28px;
  line-height: 34px;
}
.pl-fields {
  margin-top: 12px;
}
.pl-impact {
  margin: 16px var(--p-g) 0;
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.pl-impact span:first-child {
  flex-direction: column;
  display: flex;
}
.pl-impact small {
  color: var(--p-ink-2);
  font-size: 12px;
}
.pl-impact b {
  color: var(--p-warn);
  font-size: 34px;
  line-height: 40px;
}
.pl-rows {
  flex: 1;
  min-height: 0;
  margin-top: 8px;
  overflow: hidden;
}
.pl-rows .puo-ev__t {
  width: 40px;
}
.pl-foot {
  border-top: 1px solid var(--p-line);
  background: var(--p-bg);
  margin-top: 0;
}
.pl-hold {
  position: relative;
  overflow: hidden;
}
.pl-hold i {
  background: #ffffff38;
  width: 38%;
  position: absolute;
  inset: 0 auto 0 0;
}
.pl-hold span {
  align-items: center;
  gap: 8px;
  display: inline-flex;
  position: relative;
}
.pl-cam {
  background: radial-gradient(120% 60% at 50% 46%, #3a4558 0%, #1b2233 60%, #0c111d 100%);
  position: absolute;
  inset: 0;
}
.pl-scanhead {
  position: relative;
}
.pl-label {
  width: 280px;
  height: 200px;
  margin: 96px auto 0;
  position: relative;
}
.pl-label__paper {
  color: #20242c;
  background: #ece8df;
  border-radius: 4px;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  padding: 12px 16px;
  display: flex;
  position: absolute;
  inset: 28px 20px;
  transform: rotate(-3deg);
}
.pl-label__paper small {
  color: #6b6f78;
  font-size: 12px;
  font-weight: 700;
}
.pl-label__paper b {
  font-family: ui-monospace, Menlo, monospace;
  font-size: 15px;
  line-height: 20px;
}
.pl-corner {
  border: 4px solid var(--p-go);
  width: 32px;
  height: 32px;
  position: absolute;
}
.pl-corner--a {
  border-bottom: none;
  border-right: none;
  border-radius: 12px 0 0;
  top: 0;
  left: 0;
}
.pl-corner--b {
  border-bottom: none;
  border-left: none;
  border-radius: 0 12px 0 0;
  top: 0;
  right: 0;
}
.pl-corner--c {
  border-top: none;
  border-right: none;
  border-radius: 0 0 0 12px;
  bottom: 0;
  left: 0;
}
.pl-corner--d {
  border-top: none;
  border-left: none;
  border-radius: 0 0 12px;
  bottom: 0;
  right: 0;
}
.pl-found {
  margin: 32px var(--p-g) 0;
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  border-radius: 16px;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  display: flex;
  position: relative;
}
.pl-found > svg {
  color: var(--p-ok);
}
.pl-shoot {
  margin: auto var(--p-g) 0;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 48px;
  display: flex;
  position: relative;
}
.pl-shoot .puo-chip {
  justify-content: center;
  min-width: 100px;
}
.pl-shutter {
  background: var(--p-go);
  width: 80px;
  height: 80px;
  color: var(--p-go-ink);
  cursor: pointer;
  border: 4px solid #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
</style>

<style>
.wfa {
  --w-ink: #1e2b48;
  --w-ink-2: #5b6478;
  --w-ink-3: #8a93a6;
  --w-paper: #fff;
  --w-paper-2: #f3f5f9;
  --w-paper-3: #e4e9f3;
  --w-line: #e4e8f0;
  --w-navy: #333e94;
  --w-deep: #1e2b48;
  --w-deep-ink: #fff;
  --w-go: #80bf00;
  --w-go-ink: #fff;
  --w-pin: #ff6400;
  --w-route: #3f7fe8;
  --w-warn: #fff4ec;
  --w-danger: #c4291d;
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
}
.wfa--night {
  --w-ink: #f3f5f8;
  --w-ink-2: #a9b3c7;
  --w-ink-3: #7d889e;
  --w-paper: #111827;
  --w-paper-2: #1b2436;
  --w-paper-3: #243049;
  --w-line: #ffffff1a;
  --w-navy: #9fb0ff;
  --w-deep: #2b3a63;
  --w-warn: #3a2a1f;
  --w-danger: #ff7a6e;
}
.wfa > * {
  flex-shrink: 0;
}
.wfa .map__num {
  display: none;
}
.wfa button {
  font-family: inherit;
}
.wfa-top {
  height: 48px;
  margin: 50px calc(var(--w-g) - 12px) 0;
  align-items: center;
  gap: 8px;
  display: flex;
}
.wfa-top__btn {
  width: 48px;
  height: 48px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wfa-top__me {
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
.wfa-top__me span {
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
.wfa-top__crumb {
  min-width: 0;
  height: 48px;
  color: var(--w-ink);
  flex: 1;
  align-items: center;
  gap: 6px;
  padding: 0 4px;
  display: inline-flex;
}
.wfa-top__crumb--pad {
  padding-left: 12px;
}
.wfa-top__level {
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  font-weight: 700;
  overflow: hidden;
}
.wfa-top__act {
  height: 48px;
  color: var(--w-navy);
  cursor: pointer;
  background: 0 0;
  border: none;
  padding: 0 12px;
  font-size: 15px;
  font-weight: 700;
}
.wfa-cells {
  margin: 4px var(--w-g) 0;
  gap: 4px;
  display: grid;
}
.wfa-cells i {
  background: var(--w-line);
  border-radius: 3px;
  height: 6px;
}
.wfa-cells i.on {
  background: var(--w-go);
}
.wfa-cells i.now {
  background: var(--w-pin);
}
.wfa-body {
  padding: 24px var(--w-g) 0;
  flex-direction: column;
  display: flex;
}
.wfa-body--tight {
  padding-top: 16px;
}
.wfa-kicker {
  color: var(--w-ink-2);
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
}
.wfa-verb {
  letter-spacing: -0.03em;
  margin: 8px 0 0;
  font-size: 48px;
  font-weight: 800;
  line-height: 52px;
}
.wfa-verb--mid {
  font-size: 36px;
  line-height: 42px;
}
.wfa-verb--s {
  letter-spacing: -0.02em;
  font-size: 28px;
  line-height: 34px;
}
.wfa-sub {
  color: var(--w-ink-2);
  margin: 8px 0 0;
  font-size: 15px;
  line-height: 22px;
}
.wfa-line {
  color: var(--w-ink-2);
  margin: 0;
  font-size: 15px;
  line-height: 20px;
}
.wfa-line b {
  color: var(--w-ink);
}
.wfa-facts {
  border-top: 2px solid var(--w-ink);
  grid-template-columns: repeat(3, 1fr);
  margin: 24px 0 0;
  display: grid;
}
.wfa-facts--2 {
  grid-template-columns: repeat(2, 1fr);
}
.wfa-facts div {
  min-width: 0;
  padding: 12px 0 0;
}
.wfa-facts div + div {
  border-left: 1px solid var(--w-line);
  padding-left: 16px;
}
.wfa-facts dt {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}
.wfa-facts dd {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  margin: 4px 0 0;
  font-size: 24px;
  font-weight: 800;
  line-height: 32px;
}
.wfa-facts dd small {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 600;
}
.wfa-foot {
  padding: 16px var(--w-g) 34px;
  margin-top: auto;
}
.wfa-foot--row {
  flex-direction: column;
  gap: 8px;
  display: flex;
}
.wfa-slide {
  background: var(--w-deep);
  border-radius: 36px;
  align-items: center;
  height: 72px;
  padding: 4px;
  display: flex;
  position: relative;
}
.wfa-slide__knob {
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
.wfa-slide__label {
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
.wfa-slide__tap {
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
.wfa-btn {
  background: var(--w-go);
  width: 100%;
  height: 56px;
  color: var(--w-go-ink);
  cursor: pointer;
  border: none;
  border-radius: 28px;
  justify-content: center;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  font-size: 17px;
  font-weight: 700;
  display: flex;
}
.wfa-btn--deep {
  background: var(--w-deep);
  color: #fff;
}
.wfa-btn--danger {
  background: var(--w-danger);
  color: #fff;
}
.wfa--night .wfa-btn--danger {
  background: #c4291d;
}
.wfa-btn--ghost {
  border: 1.5px solid var(--w-line);
  background: var(--w-paper);
  color: var(--w-ink);
}
.wfa-btn--off {
  background: var(--w-paper-2);
  color: var(--w-ink-3);
}
.wfa-link {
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
.wfa-link + .wfa-link {
  margin-left: 0;
}
.wfa-link--quiet {
  color: var(--w-ink);
  text-underline-offset: 4px;
  text-decoration: underline;
}
.wfa-link--danger {
  color: var(--w-danger);
}
.wfa-links {
  flex-wrap: wrap;
  gap: 0 8px;
  display: flex;
}
.wfa-sec {
  color: var(--w-ink-2);
  margin: 24px 0 0;
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
}
.wfa-rows {
  border-top: 1px solid var(--w-line);
  flex-direction: column;
  margin-top: 8px;
  display: flex;
}
.wfa-row {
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
.wfa-row > svg {
  color: var(--w-navy);
  flex: none;
}
.wfa-row__t {
  flex-direction: column;
  flex: 1;
  gap: 2px;
  min-width: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 20px;
  display: flex;
}
.wfa-row__t small {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 400;
  line-height: 18px;
}
.wfa-row__v {
  color: var(--w-ink-2);
  font-variant-numeric: tabular-nums;
  flex: none;
  font-size: 15px;
  font-weight: 600;
}
.wfa-row__chev {
  color: var(--w-ink-3);
  flex: none;
}
.wfa-row--danger,
.wfa-row--danger > svg {
  color: var(--w-danger);
}
.wfa-toggle {
  background: var(--w-paper-3);
  border-radius: 16px;
  flex: none;
  width: 51px;
  height: 31px;
  position: relative;
}
.wfa-toggle:after {
  content: '';
  background: #fff;
  border-radius: 50%;
  width: 27px;
  height: 27px;
  position: absolute;
  top: 2px;
  left: 2px;
  box-shadow: 0 2px 4px #1e2b4833;
}
.wfa-toggle.on {
  background: var(--w-go);
}
.wfa-toggle.on:after {
  left: 22px;
}
.wfa-seg {
  background: var(--w-paper-2);
  border-radius: 14px;
  gap: 4px;
  padding: 4px;
  display: flex;
}
.wfa-seg button {
  white-space: nowrap;
  height: 44px;
  color: var(--w-ink-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 10px;
  flex: auto;
  padding: 0 10px;
  font-size: 15px;
  font-weight: 600;
}
.wfa-seg button.on {
  background: var(--w-paper);
  color: var(--w-ink);
  font-weight: 700;
  box-shadow: 0 1px 3px #1e2b4829;
}
.wfa--night .wfa-seg button.on {
  background: var(--w-deep);
}
.wfa-strip {
  height: 120px;
  margin: 24px var(--w-g) 0;
  border: 1px solid var(--w-line);
  border-radius: 16px;
  position: relative;
  overflow: hidden;
}
.wfa-strip__map {
  position: absolute;
  inset: 0;
}
.wfa-strip__tag {
  background: var(--w-deep);
  color: #fff;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 13px;
  font-weight: 700;
  position: absolute;
  bottom: 8px;
  left: 8px;
}
.wfa-field {
  flex-direction: column;
  gap: 6px;
  margin-top: 16px;
  display: flex;
}
.wfa-field__l {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
}
.wfa-field__box {
  border: 1.5px solid var(--w-line);
  background: var(--w-paper);
  height: 56px;
  color: var(--w-ink);
  border-radius: 14px;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
  font-size: 17px;
  display: flex;
}
.wfa-field__box > svg {
  color: var(--w-ink-3);
  flex: none;
}
.wfa-field__box span {
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.wfa-field__box .ph {
  color: var(--w-ink-3);
}
.wfa-field--focus .wfa-field__box {
  border-color: var(--w-navy);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--w-navy) 18%, transparent);
}
.wfa-field--error .wfa-field__box {
  border-color: var(--w-danger);
}
.wfa-field__err {
  color: var(--w-danger);
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
}
.wfa-field__icon {
  width: 44px;
  height: 44px;
  color: var(--w-ink-2);
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  margin-right: -12px;
  display: inline-flex;
}
.wfa-chip {
  background: var(--w-paper-2);
  color: var(--w-ink-2);
  border-radius: 999px;
  align-self: flex-start;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  font-size: 13px;
  font-weight: 700;
  line-height: 20px;
  display: inline-flex;
}
.wfa-chip--pin {
  background: var(--w-pin);
  color: #fff;
}
.wfa-chip--go {
  background: color-mix(in srgb, var(--w-go) 22%, transparent);
  color: var(--w-ink);
}
.wfa-toast {
  z-index: 20;
  left: var(--w-g);
  right: var(--w-g);
  background: var(--w-deep);
  color: #fff;
  border-radius: 16px;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 0 8px 0 16px;
  font-size: 15px;
  font-weight: 600;
  display: flex;
  position: absolute;
  box-shadow: 0 12px 30px #1e2b483d;
}
.wfa-toast > svg {
  color: var(--w-go);
  flex: none;
}
.wfa-toast span {
  flex: 1;
}
.wfa-toast button {
  height: 44px;
  color: var(--w-go);
  cursor: pointer;
  background: 0 0;
  border: none;
  padding: 0 12px;
  font-size: 15px;
  font-weight: 700;
}
.wfa-opts {
  border-top: 1px solid var(--w-line);
  flex-direction: column;
  margin-top: 24px;
  display: flex;
}
.wfa-opt {
  border: none;
  border-bottom: 1px solid var(--w-line);
  text-align: left;
  min-height: 64px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  display: flex;
}
.wfa-opt__t {
  flex-direction: column;
  flex: 1;
  gap: 2px;
  font-size: 17px;
  font-weight: 700;
  line-height: 22px;
  display: flex;
}
.wfa-opt__t small {
  color: var(--w-ink-2);
  font-size: 13px;
  font-weight: 400;
  line-height: 18px;
}
.wfa-opt__dot {
  border: 2px solid var(--w-line);
  width: 28px;
  height: 28px;
  color: var(--w-go-ink);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.wfa-opt--on .wfa-opt__dot {
  border-color: var(--w-go);
  background: var(--w-go);
}
.wfa-card {
  background: var(--w-deep);
  color: #fff;
  border-radius: 20px;
  flex-direction: column;
  gap: 6px;
  padding: 20px;
  display: flex;
}
.wfa-card__k {
  background: var(--w-pin);
  color: #fff;
  border-radius: 999px;
  align-self: flex-start;
  padding: 2px 10px;
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
}
.wfa-card__verb {
  color: #ffffffb3;
  font-size: 17px;
  font-weight: 600;
}
.wfa-card__addr {
  letter-spacing: -0.02em;
  font-size: 32px;
  font-weight: 800;
  line-height: 38px;
}
.wfa-card__m {
  color: #ffffffbf;
  font-size: 13px;
  line-height: 20px;
}
.wfa-dim {
  z-index: 30;
  background: #1118277a;
  position: absolute;
  inset: 0;
}
.wfa-sheet {
  z-index: 31;
  padding: 12px var(--w-g) 34px;
  background: var(--w-paper);
  border-radius: 28px 28px 0 0;
  flex-direction: column;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.wfa-sheet__grip {
  background: var(--w-line);
  border-radius: 3px;
  align-self: center;
  width: 40px;
  height: 5px;
  margin-bottom: 16px;
}
</style>
