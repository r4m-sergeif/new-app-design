<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import PuaFrame from '@/components/concepts/pulse/PuaFrame.vue'

interface SettingOption {
  label: string
  hint?: string
}

interface SettingPicker {
  title: string
  sub?: string
  options: SettingOption[]
}

interface MapTypeChoice {
  label: string
  cls: string
}

const props = defineProps<{
  screen?: string
}>()
const page = computed(() => {
  const screen = props.screen
  return [`main`, `theme-light`, `language`, `maptype`].includes(screen)
    ? `main`
    : [`main-2`, `cluster`].includes(screen)
      ? `main-2`
      : [`defaults`, `service`, `end`].includes(screen)
        ? `defaults`
        : screen === `defaults-off`
          ? `defaults-off`
          : `nav`
})
const isScrolled = computed(() => page.value === `main-2`)
const isLight = computed(() => props.screen === `theme-light`)
const pickers: Record<string, SettingPicker> = {
  language: {
    title: `Language`,
    options: [`English`, `Spanish`, `Portuguese`, `French`, `Italian`, `German`, `Dutch`, `Russian`].map((language) => ({
      label: language,
    })),
  },
  end: {
    title: `Route end`,
    sub: `How the optimized route finishes by default`,
    options: [
      {
        label: `End anywhere`,
        hint: `Finish at the last destination`,
      },
      {
        label: `Round trip`,
        hint: `Come back to the start point`,
      },
      {
        label: `Lock last destination`,
        hint: `Keep the last destination fixed`,
      },
    ],
  },
  'nav-app': {
    title: `Default navigation app`,
    options: [
      {
        label: `Route4Me in-app navigation`,
        hint: `Turn-by-turn inside the app`,
      },
      {
        label: `Maps`,
        hint: `Opens the phone’s maps app for each destination`,
      },
    ],
  },
  'nav-mode': {
    title: `Navigation mode`,
    options: [
      {
        label: `Continuous route navigation`,
        hint: `Guides through every destination in order`,
      },
      {
        label: `Single destination navigation`,
        hint: `Stops guidance after each arrival`,
      },
    ],
  },
  color: {
    title: `Color scheme`,
    sub: `Navigation map colors`,
    options: [
      {
        label: `Auto`,
        hint: `Dark at night, light by day`,
      },
      {
        label: `Light`,
      },
      {
        label: `Dark`,
      },
    ],
  },
  speed: {
    title: `Show speed limit`,
    options: [
      {
        label: `Only when speeding`,
      },
      {
        label: `Never`,
      },
      {
        label: `Always`,
      },
    ],
  },
}
const picker = computed(() => pickers[props.screen])
const mapTypes: MapTypeChoice[] = [
  {
    label: `Normal`,
    cls: `normal`,
  },
  {
    label: `Satellite`,
    cls: `sat`,
  },
  {
    label: `Hybrid`,
    cls: `hybrid`,
  },
  {
    label: `Terrain`,
    cls: `terrain`,
  },
]
</script>

<template>
  <PuaFrame :light="isLight" time="9:50">
    <template v-if="page === `main` || page === `main-2`">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>Settings</b>
        </span>
        <button class="pua-icon" type="button" aria-label="Help">
          <Icon name="help" :size="20" />
        </button>
      </header>
      <div class="pus-scroll">
        <div class="pus-body" :class="{ 'pus-body--down': isScrolled }">
          <p class="pua-cap">Account</p>
          <section class="pua-card">
            <div class="pua-row">
              <Icon name="user" :size="20" />
              <span class="pua-row__b">
                <b>Subscription</b>
              </span>
              <span class="pua-chip">Mobile Free</span>
              <Icon class="pua-chev" name="chevron-right" :size="18" />
            </div>
          </section>
          <p class="pua-cap">Appearance</p>
          <section class="pua-card">
            <div class="pua-row">
              <span class="pua-row__b">
                <b>Theme</b>
              </span>
              <span class="pua-seg">
                <button type="button">Auto</button>
                <button type="button" :class="{ on: isLight }">Light</button>
                <button type="button" :class="{ on: !isLight }">Dark</button>
              </span>
            </div>
            <div class="pua-row">
              <span class="pua-row__b">
                <b>Units</b>
              </span>
              <span class="pua-seg">
                <button type="button" class="on">Imperial</button>
                <button type="button">Metric</button>
              </span>
            </div>
            <div class="pua-row">
              <span class="pua-row__b">
                <b>Language</b>
              </span>
              <span class="pua-row__v pua-row__v--mute">English</span>
              <Icon class="pua-chev" name="chevron-right" :size="18" />
            </div>
            <div class="pua-row">
              <span class="pua-row__b">
                <b>Immersive route view</b>
                <small>Map-first route screen. Off shows the classic list</small>
              </span>
              <button class="pua-tog on" type="button" aria-label="Immersive route view"></button>
            </div>
          </section>
          <p class="pua-cap">Map</p>
          <section class="pua-card">
            <div class="pua-row">
              <span class="pua-row__b">
                <b>Map type</b>
              </span>
              <span class="pua-row__v pua-row__v--mute">Normal</span>
              <Icon class="pua-chev" name="chevron-right" :size="18" />
            </div>
            <div class="pua-row">
              <span class="pua-row__b">
                <b>Simplified markers</b>
                <small>Circles instead of pins on routes over 100 destinations</small>
              </span>
              <button class="pua-tog on" type="button" aria-label="Simplified markers"></button>
            </div>
            <div class="pua-row">
              <span class="pua-row__b">
                <b>Marker clustering</b>
                <small>Group nearby pins into clusters</small>
              </span>
              <button class="pua-tog on" type="button" aria-label="Marker clustering"></button>
            </div>
            <div class="pua-row">
              <span class="pua-row__b">
                <b>Clustering threshold</b>
              </span>
              <span class="pua-row__v pua-row__v--mute">100 destinations</span>
              <Icon class="pua-chev" name="chevron-right" :size="18" />
            </div>
          </section>
          <p class="pua-cap">Defaults</p>
          <section class="pua-card">
            <div class="pua-row">
              <Icon name="route" :size="20" />
              <span class="pua-row__b">
                <b>Default route settings</b>
                <small>Service time, optimization, route end</small>
              </span>
              <Icon class="pua-chev" name="chevron-right" :size="18" />
            </div>
            <div class="pua-row">
              <Icon name="navigate" :size="20" />
              <span class="pua-row__b">
                <b>Navigation settings</b>
                <small>App, mode, traffic, speed limit</small>
              </span>
              <Icon class="pua-chev" name="chevron-right" :size="18" />
            </div>
          </section>
        </div>
      </div>
    </template>
    <template v-if="page === `defaults` || page === `defaults-off`">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>Default route settings</b>
          <small>Applied to new routes</small>
        </span>
      </header>
      <p class="pua-cap">General</p>
      <section class="pua-card">
        <div class="pua-row">
          <Icon name="timer" :size="20" />
          <span class="pua-row__b">
            <b>Service time</b>
            <small>Default time spent at each new location</small>
          </span>
          <span class="pua-chip">0h 05m</span>
        </div>
      </section>
      <p class="pua-cap">Optimization</p>
      <section class="pua-card">
        <div class="pua-row">
          <span class="pua-row__b">
            <b>Enable optimization</b>
            <small>Sequence routes for the selected route end</small>
          </span>
          <button
            class="pua-tog"
            :class="{ on: page === `defaults` }"
            type="button"
            aria-label="Enable optimization"
          ></button>
        </div>
        <div v-if="page === `defaults`" class="pua-row">
          <span class="pua-row__b">
            <b>Route end</b>
            <small>End anywhere</small>
          </span>
          <Icon class="pua-chev" name="chevron-right" :size="18" />
        </div>
        <div v-else class="pua-row">
          <span class="pua-row__b">
            <b>Route end</b>
            <small>Optimization off · end anywhere · destinations keep your order</small>
          </span>
        </div>
      </section>
      <template v-if="page === `defaults`">
        <p class="pua-cap">Multiple routes</p>
        <section class="pua-card">
          <div class="pua-row pua-row--off">
            <span class="pua-row__b">
              <b>Split into multiple routes</b>
              <small>The system may divide the route into two or more smaller routes</small>
            </span>
            <button class="pua-tog on" type="button" aria-label="Split into multiple routes" disabled></button>
          </div>
        </section>
      </template>
    </template>
    <template v-if="page === `nav`">
      <header class="pua-push">
        <button class="pua-icon" type="button" aria-label="Back">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <span class="pua-push__t">
          <b>Navigation settings</b>
        </span>
      </header>
      <p class="pua-cap">Navigation method</p>
      <section class="pua-card">
        <div class="pua-row">
          <Icon name="navigate" :size="20" />
          <span class="pua-row__b">
            <b>Default navigation app</b>
            <small>Route4Me in-app navigation</small>
          </span>
          <Icon class="pua-chev" name="chevron-right" :size="18" />
        </div>
        <div class="pua-row">
          <Icon name="route" :size="20" />
          <span class="pua-row__b">
            <b>Navigation mode</b>
            <small>Continuous route navigation</small>
          </span>
          <Icon class="pua-chev" name="chevron-right" :size="18" />
        </div>
      </section>
      <p class="pua-cap">Map and display</p>
      <section class="pua-card">
        <div class="pua-row">
          <Icon name="layers" :size="20" />
          <span class="pua-row__b">
            <b>Live traffic overlay</b>
            <small>Real-time traffic on the map</small>
          </span>
          <button
            class="pua-tog"
            :class="{ on: screen === `nav-traffic` }"
            type="button"
            aria-label="Live traffic overlay"
          ></button>
        </div>
        <div v-if="screen === `nav-traffic`" class="pus-traffic">
          <span class="pus-traffic__bar">
            <i :style="{ flex: `6`, background: `var(--p-ok)` }"></i>
            <i :style="{ flex: `1`, background: `var(--p-warn)` }"></i>
            <i :style="{ flex: `7`, background: `var(--p-ok)` }"></i>
          </span>
          <span class="pus-traffic__t">
            <span>Traffic ahead on Route 0001</span>
            <b>No delay</b>
          </span>
        </div>
        <div class="pua-row">
          <Icon name="image" :size="20" />
          <span class="pua-row__b">
            <b>Color scheme</b>
            <small>Auto</small>
          </span>
          <Icon class="pua-chev" name="chevron-right" :size="18" />
        </div>
        <div class="pua-row">
          <Icon name="alert-circle" :size="20" />
          <span class="pua-row__b">
            <b>Show speed limit</b>
            <small>Only when speeding</small>
          </span>
          <Icon class="pua-chev" name="chevron-right" :size="18" />
        </div>
      </section>
    </template>
    <template v-if="picker">
      <div class="pua-scrim"></div>
      <section class="pua-sheet">
        <div class="pua-sheet__h">
          <span class="pua-sheet__t">
            <b>{{ picker.title }}</b>
            <small v-if="picker.sub">{{ picker.sub }}</small>
          </span>
          <button class="pua-icon" type="button" aria-label="Close">
            <Icon name="close" :size="20" />
          </button>
        </div>
        <section class="pua-card">
          <div v-for="(option, index) in picker.options" :key="option.label" class="pua-opt" :class="{ on: index === 0 }">
            <span class="pua-radio"></span>
            <span class="pua-row__b">
              <b>{{ option.label }}</b>
              <small v-if="option.hint">{{ option.hint }}</small>
            </span>
          </div>
        </section>
      </section>
    </template>
    <template v-if="screen === `maptype`">
      <div class="pua-scrim"></div>
      <section class="pua-sheet">
        <div class="pua-sheet__h">
          <span class="pua-sheet__t">
            <b>Map type</b>
          </span>
          <button class="pua-icon" type="button" aria-label="Close">
            <Icon name="close" :size="20" />
          </button>
        </div>
        <section class="pus-maps">
          <button v-for="(mapType, index) in mapTypes" :key="mapType.label" type="button" :class="{ on: index === 0 }">
            <span class="pus-maps__img" :class="`pus-maps__img--${mapType.cls}`"></span>
            <span class="pus-maps__l"><span class="pua-radio"></span>{{ mapType.label }}</span>
          </button>
        </section>
      </section>
    </template>
    <template v-if="screen === `service` || screen === `cluster`">
      <div class="pua-scrim"></div>
      <section class="pua-sheet">
        <div class="pua-sheet__h">
          <span class="pua-sheet__t">
            <b>{{ screen === `service` ? `Service time` : `Clustering threshold` }}</b>
            <small>{{ screen === `service` ? `Default time at each new destination` : `Destinations on a route before pins start to group` }}</small>
          </span>
          <button class="pua-icon" type="button" aria-label="Close">
            <Icon name="close" :size="20" />
          </button>
        </div>
        <div v-if="screen === `service`" class="pus-hms">
          <div
            v-for="unit in [{ k: `Hours`, v: `0` }, { k: `Minutes`, v: `05` }, { k: `Seconds`, v: `00` }]"
            :key="unit.k"
            class="pus-hms__c"
          >
            <button class="pua-icon" type="button" :aria-label="`More ${unit.k}`">
              <Icon name="plus" :size="20" />
            </button>
            <b>{{ unit.v }}</b>
            <small>{{ unit.k }}</small>
            <button class="pua-icon" type="button" :aria-label="`Fewer ${unit.k}`">
              <Icon name="minus" :size="20" />
            </button>
          </div>
        </div>
        <div v-else class="pus-step">
          <button class="pua-icon pus-step__b" type="button" aria-label="Fewer">
            <Icon name="minus" :size="24" />
          </button>
          <span class="pus-step__v">
            <b>100</b>
            <small>destinations</small>
          </span>
          <button class="pua-icon pus-step__b" type="button" aria-label="More">
            <Icon name="plus" :size="24" />
          </button>
        </div>
        <div class="pus-presets">
          <button
            v-for="(preset, index) in screen === `service` ? [`2 min`, `5 min`, `10 min`, `15 min`] : [`50`, `100`, `200`, `300`]"
            :key="preset"
            type="button"
            :class="{ on: index === 1 }"
          >{{ preset }}</button>
        </div>
        <div class="pus-confirm">
          <button class="pua-go" type="button">Confirm</button>
        </div>
      </section>
    </template>
  </PuaFrame>
</template>

<style scoped>
.pus-scroll {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.pus-body--down {
  transform: translateY(-276px);
}
.pus-traffic {
  border-bottom: 1px solid var(--p-line);
  flex-direction: column;
  gap: 8px;
  padding: 0 16px 16px 48px;
  display: flex;
}
.pus-traffic__bar {
  gap: 2px;
  height: 8px;
  display: flex;
}
.pus-traffic__bar i {
  border-radius: 3px;
}
.pus-traffic__t {
  color: var(--p-ink-2);
  justify-content: space-between;
  font-size: 13px;
  display: flex;
}
.pus-traffic__t b {
  color: var(--p-ok);
}
.pus-maps {
  margin: 16px var(--p-g) 0;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  display: grid;
}
.pus-maps button {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  cursor: pointer;
  border-radius: 16px;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  display: flex;
}
.pus-maps button.on {
  border-color: var(--p-go);
  box-shadow: 0 0 0 1px var(--p-go);
}
.pus-maps__img {
  border-radius: 10px;
  height: 88px;
}
.pus-maps__img--normal {
  background:
    repeating-linear-gradient(13deg, #0000 0 18px, #3a4560 18px 20px),
    repeating-linear-gradient(103deg, #0000 0 10px, #2f3950 10px 11px), #222b40;
}
.pus-maps__img--sat {
  background:
    radial-gradient(circle at 30% 40%, #4a5a3a 0 18%, #0000 19%),
    radial-gradient(circle at 70% 70%, #3b4a2e 0 22%, #0000 23%),
    repeating-linear-gradient(13deg, #34362f 0 6px, #2a2d27 6px 12px);
}
.pus-maps__img--hybrid {
  background:
    repeating-linear-gradient(13deg, #0000 0 18px, #c9c3a6 18px 20px),
    radial-gradient(circle at 30% 40%, #4a5a3a 0 18%, #0000 19%),
    repeating-linear-gradient(13deg, #34362f 0 6px, #2a2d27 6px 12px);
}
.pus-maps__img--terrain {
  background:
    radial-gradient(at 30% 60%, #4f6b45 0 25%, #0000 26%), radial-gradient(at 70% 30%, #6b7a52 0 20%, #0000 21%),
    repeating-radial-gradient(circle, #3a4a39 0 6px, #34433a 6px 12px);
}
.pus-maps__l {
  min-height: 32px;
  color: var(--p-ink);
  align-items: center;
  gap: 8px;
  padding: 0 4px;
  font-size: 15px;
  font-weight: 700;
  display: flex;
}
.pus-maps button.on .pua-radio {
  border-color: var(--p-go);
}
.pus-maps button.on .pua-radio:after {
  content: '';
  background: var(--p-go);
  border-radius: 50%;
  position: absolute;
  inset: 3px;
}
.pus-hms {
  margin: 20px var(--p-g) 0;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  display: grid;
}
.pus-hms__c {
  border-left: 1px solid var(--p-line);
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 4px 0;
  display: flex;
}
.pus-hms__c:first-child {
  border-left: none;
}
.pus-hms__c b {
  letter-spacing: -0.03em;
  margin-top: 4px;
  font-size: 40px;
  line-height: 44px;
}
.pus-hms__c small {
  color: var(--p-ink-3);
  margin-bottom: 4px;
  font-size: 12px;
  font-weight: 700;
}
.pus-step {
  margin: 24px var(--p-g) 0;
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.pus-step__b {
  border-radius: 16px;
  width: 60px;
  height: 60px;
}
.pus-step__v {
  flex-direction: column;
  align-items: center;
  display: flex;
}
.pus-step__v b {
  letter-spacing: -0.04em;
  font-size: 64px;
  line-height: 68px;
}
.pus-step__v small {
  color: var(--p-ink-2);
  font-size: 13px;
}
.pus-presets {
  margin: 20px var(--p-g) 0;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  display: grid;
}
.pus-presets button {
  border: 1px solid var(--p-line);
  background: var(--p-s1);
  height: 44px;
  color: var(--p-ink);
  cursor: pointer;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 700;
}
.pus-presets button.on {
  border-color: var(--p-blue);
  background: color-mix(in srgb, var(--p-blue) 18%, var(--p-s1));
}
.pus-confirm {
  margin: 20px var(--p-g) 0;
}
</style>
