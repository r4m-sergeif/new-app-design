<script lang="ts">
/** In edit mode: how many destinations are already delivered (and locked); also the index of the current one. */
const DELIVERED_COUNT = 3
</script>

<script setup lang="ts">
import { computed, ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDepot, demoDestinations, demoRoute, type Destination } from '@/modules/data/demo-route'
import Banner from '@/components/ui/Banner.vue'
import MapView from '@/components/shared/MapView.vue'
import { protoSettings } from '@/modules/proto/board-screens'
import { isOptionOn } from '@/options'

interface PlanRow extends Destination {
  category: 'Pickup' | 'Delivery'
  service: string
  locked: boolean
  current: boolean
}

const props = withDefaults(
  defineProps<{
    mode?: 'plan' | 'edit'
  }>(),
  {
    mode: `plan`,
  },
)
const isEdit = computed(() => props.mode === `edit`)
const rows = computed<PlanRow[]>(() =>
  demoDestinations.map((destination, index) => ({
    ...destination,
    category: index % 4 == 2 ? `Pickup` : `Delivery`,
    service: destination.pieces > 3 ? `10 min` : `5 min`,
    locked: isEdit.value && index < DELIVERED_COUNT,
    current: isEdit.value && index === DELIVERED_COUNT,
  })),
)
const statuses = computed(() =>
  demoDestinations.map((_, index) => (isEdit.value && index < DELIVERED_COUNT ? `completed` : `pending`)),
)
const isHolding = ref(false)
const isPlanned = ref(false)
const holdLabel = computed(() =>
  isPlanned.value ? `Route Planned` : isHolding.value ? `Keep Holding` : `Hold to Plan Route`,
)
function cancelHold() {
  isHolding.value = false
}
function onHoldTransitionEnd(event: TransitionEvent) {
  if (isHolding.value && event.propertyName === `transform`) {
    isHolding.value = false
    isPlanned.value = true
  }
}
/* Option "Map tool stack shows Sound, Settings and Pin …": filled MDI glyphs instead of full screen / re-center / my location. */
const altMapTools = computed(() => isOptionOn('icons-map-tools-sound-settings-pin'))
const SOUND_GLYPH = `M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z`
const SETTINGS_GLYPH = `M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z`
</script>

<template>
  <NextScope>
    <div class="plan">
      <div class="plan__map">
        <MapView
          :statuses="statuses"
          :started="isEdit"
          :current="isEdit ? DELIVERED_COUNT : -1"
          dots
          :inset-top="110"
          :inset-bottom="76"
          :pad="24"
        />
        <StatusBar />
        <header class="bar">
          <IconButton :icon="isEdit ? `close` : `menu`" :label="isEdit ? `Discard changes` : `Open menu`" float />
          <div class="bar__card">
            <span class="bar__fact"><Icon name="pin" :size="16" />{{ rows.length }} destinations</span>
            <span class="bar__fact"><Icon name="clock" :size="16" />{{ demoRoute.start }}</span>
            <button class="bar__more" type="button" aria-label="Route menu">
              <Icon name="more" :size="20" />
            </button>
          </div>
        </header>
        <div class="tools">
          <div class="tools__stack">
            <button class="tool" type="button" aria-label="Full screen map">
              <svg v-if="altMapTools" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                <path :d="SOUND_GLYPH"></path>
              </svg>
              <svg
                v-else
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"></path>
              </svg>
            </button>
            <button class="tool" type="button" aria-label="Re-center on route">
              <svg v-if="altMapTools" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                <path :d="SETTINGS_GLYPH"></path>
              </svg>
              <Icon v-else name="route" :size="20" />
            </button>
            <button class="tool" type="button" aria-label="My location">
              <Icon :name="altMapTools ? 'pin' : 'locate'" :size="20" />
            </button>
          </div>
        </div>
        <button class="tool tool--solo" type="button" aria-label="Map tips">
          <Icon name="info" :size="20" />
        </button>
        <label class="addr">
          <Icon name="search" :size="18" class="addr__icon" />
          <input class="addr__input" type="text" placeholder="Enter Address" />
          <button class="addr__btn" type="button" aria-label="Say an address">
            <Icon name="mic" :size="20" />
          </button>
          <button class="addr__btn" type="button" aria-label="Scan an address">
            <Icon name="camera" :size="20" />
          </button>
        </label>
      </div>
      <div class="plan__sheet">
        <div class="plan__grab"></div>
        <div class="plan__scroll">
          <section class="head">
            <h1 class="head__title">{{ demoRoute.name }}</h1>
            <p class="head__sub">
              <span>{{ rows.length }} destinations</span>
              <span class="head__dot"></span>
              <span>{{ isEdit ? `${DELIVERED_COUNT} delivered` : `Starts Today, ${demoRoute.start}` }}</span>
            </p>
          </section>
          <p v-if="protoSettings.design === `next`" class="hint" :class="{ 'hint--ok': isPlanned && !isEdit }">
            <Icon :name="isEdit ? `lock` : isPlanned ? `check` : `route`" :size="16" />
            <span>{{ isEdit ? `Delivered destinations are locked. Drag the others to reorder.` : isPlanned ? `Route planned · ${demoRoute.distance} · ${demoRoute.duration}` : `Not optimized yet. Hold the button below to find the fastest order.` }}</span>
          </p>
          <Banner
            v-else-if="isEdit"
            tone="info"
            icon="lock"
            title="Delivered destinations are locked"
            text="Drag the others to reorder. Done saves the new order."
          />
          <Banner
            v-else-if="isPlanned"
            tone="success"
            icon="check"
            title="Route planned"
            :text="`${demoRoute.distance} · ${demoRoute.duration} · fastest order applied`"
          />
          <Banner
            v-else
            tone="info"
            icon="route"
            title="Order is not optimized yet"
            text="Hold the button below to find the fastest order"
          />
          <section class="list">
            <div class="row row--start">
              <span class="row__lead">
                <span class="row__home">
                  <Icon name="home" :size="16" :stroke="2.2" />
                </span>
              </span>
              <div class="row__main">
                <span class="row__over">Start</span>
                <span class="row__street">{{ demoDepot.street }}</span>
                <span class="row__city">{{ demoDepot.city }}</span>
              </div>
              <button class="row__more" type="button" aria-label="Start point actions">
                <Icon name="more" :size="20" />
              </button>
            </div>
            <div v-for="row in rows" :key="row.id" class="row" :class="{ 'row--locked': row.locked }">
              <span v-if="row.locked" class="row__lead row__lead--lock" aria-label="Locked">
                <Icon name="lock" :size="16" />
              </span>
              <button v-else class="row__lead row__grip" type="button" :aria-label="`Drag ${row.street}`">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                >
                  <path d="M5 9h14M5 15h14"></path>
                </svg>
              </button>
              <div class="row__main">
                <span class="row__street">{{ row.street }}</span>
                <span class="row__city">{{ row.city }}</span>
                <span class="row__tags">
                  <span v-if="row.locked" class="tag tag--done"><Icon name="check" :size="12" :stroke="2.6" />Delivered {{ row.eta }}</span>
                  <template v-else>
                    <span v-if="row.current" class="tag tag--now">Current</span>
                    <span class="tag" :class="`tag--${row.category.toLowerCase()}`"><Icon :name="row.category === `Pickup` ? `pickup` : `drop`" :size="12" :stroke="2.4" /> {{ row.category }}</span>
                    <span v-if="isEdit" class="tag tag--plain"><Icon name="clock" :size="12" :stroke="2.4" />ETA {{ row.eta }}</span>
                    <span v-else class="tag tag--plain"><Icon name="clock" :size="12" :stroke="2.4" />{{ row.service }}</span>
                  </template>
                </span>
              </div>
              <button
                v-if="!row.locked"
                class="row__more"
                type="button"
                :aria-label="`More actions for ${row.street}`"
              >
                <Icon name="more" :size="20" />
              </button>
            </div>
          </section>
        </div>
      </div>
      <footer class="plan__footer" :class="{ 'plan__footer--split': isEdit }">
        <template v-if="isEdit">
          <AppButton variant="secondary" icon="route" block>Re-optimize</AppButton>
          <AppButton block icon="check">Done</AppButton>
        </template>
        <button
          v-else
          class="hold"
          :class="{ 'hold--on': isHolding, 'hold--done': isPlanned }"
          type="button"
          @pointerdown="!isPlanned && (isHolding = true)"
          @pointerup="cancelHold"
          @pointerleave="cancelHold"
          @pointercancel="cancelHold"
        >
          <span class="hold__fill" @transitionend="onHoldTransitionEnd"></span>
          <span class="hold__label"><Icon :name="isPlanned ? `check` : `route`" :size="20" /> {{ holdLabel }}</span>
        </button>
      </footer>
    </div>
  </NextScope>
</template>

<style scoped>
.hint {
  margin: -4px var(--sp-gutter) 14px;
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  gap: 8px;
  display: flex;
}
.hint :deep(.icon) {
  color: var(--c-text-3);
  flex: none;
  margin-top: 2px;
}
.hint--ok :deep(.icon) {
  color: var(--c-success);
}
.plan {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.plan__map {
  background: var(--c-map-land);
  flex: none;
  height: 336px;
  position: relative;
  overflow: hidden;
}
.plan__map > :deep(.status) {
  z-index: 2;
  position: relative;
}
.bar {
  z-index: 3;
  top: 54px;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  gap: 8px;
  display: flex;
  position: absolute;
}
.bar__card {
  border-radius: var(--r-float);
  background: var(--c-surface);
  min-width: 0;
  height: 44px;
  box-shadow: var(--shadow-float);
  flex: 1;
  align-items: center;
  gap: 16px;
  padding: 0 0 0 16px;
  display: flex;
}
.bar__fact {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  align-items: center;
  gap: 6px;
  display: inline-flex;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.bar__fact :deep(.icon) {
  color: var(--c-text-2);
}
.bar__more {
  border: none;
  border-left: 1px solid var(--c-line);
  width: 44px;
  height: 44px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  justify-content: center;
  align-items: center;
  margin-left: auto;
  padding: 0;
  display: inline-flex;
}
.tools {
  z-index: 3;
  top: 110px;
  right: var(--sp-gutter);
  flex-direction: column;
  gap: 8px;
  display: flex;
  position: absolute;
}
.tools__stack {
  border-radius: var(--r-float);
  background: var(--c-surface);
  box-shadow: var(--shadow-float);
  flex-direction: column;
  display: flex;
  overflow: hidden;
}
.tool {
  background: var(--c-surface);
  width: 44px;
  height: 44px;
  color: var(--c-text-1);
  cursor: pointer;
  border: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.tools__stack .tool + .tool {
  border-top: 1px solid var(--c-line);
}
.tool--solo {
  z-index: 3;
  top: 110px;
  left: var(--sp-gutter);
  border-radius: var(--r-float);
  box-shadow: var(--shadow-float);
  position: absolute;
}
.addr {
  z-index: 3;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  border-radius: var(--r-float);
  background: var(--c-surface);
  height: 52px;
  box-shadow: var(--shadow-float);
  align-items: center;
  gap: 4px;
  padding: 0 4px 0 16px;
  display: flex;
  position: absolute;
  bottom: 16px;
}
.addr__icon {
  color: var(--c-text-3);
  flex: none;
}
.addr__input {
  min-width: 0;
  height: 100%;
  font-family: var(--font);
  font-size: var(--fs-body);
  color: var(--c-text-1);
  background: 0 0;
  border: none;
  outline: none;
  flex: 1;
  margin-left: 8px;
}
.addr__input::placeholder {
  color: var(--c-text-2);
}
.addr__btn {
  border-radius: var(--r-control);
  width: 44px;
  height: 44px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.plan__sheet {
  z-index: 4;
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  background: var(--c-bg);
  min-height: 0;
  box-shadow: 0 -1px 0 var(--c-line);
  flex-direction: column;
  flex: 1;
  margin-top: -12px;
  display: flex;
  position: relative;
}
.plan__grab {
  background: var(--c-line-strong);
  border-radius: 2px;
  flex: none;
  width: 36px;
  height: 4px;
  margin: 8px auto 0;
}
.plan__scroll {
  min-height: 0;
  padding: 0 var(--sp-gutter) 130px;
  scrollbar-width: none;
  flex: 1;
  overflow-y: auto;
}
.head {
  padding: 12px 0 16px;
}
.head__title {
  margin: 0;
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.head__sub {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  align-items: center;
  gap: 8px;
  margin: 4px 0 0;
  display: flex;
}
.head__dot {
  background: var(--c-grp-pickup);
  border-radius: 50%;
  width: 4px;
  height: 4px;
}
.list {
  border: var(--card-border);
  box-shadow: var(--shadow-card);
  border-radius: var(--r-card);
  background: var(--c-surface);
  margin-top: 12px;
  overflow: hidden;
}
.row {
  border-bottom: 1px solid var(--c-line);
  align-items: flex-start;
  gap: 8px;
  padding: 12px 0 12px 4px;
  display: flex;
}
.row:last-child {
  border-bottom: none;
}
.row--start {
  background: var(--c-primary-soft);
}
.row--locked {
  background: var(--c-surface-2);
}
.row--locked .row__street {
  color: var(--c-text-2);
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.row__lead {
  width: 44px;
  height: 44px;
  color: var(--c-text-3);
  background: 0 0;
  border: none;
  flex: none;
  justify-content: center;
  align-items: center;
  margin-top: -10px;
  padding: 0;
  display: inline-flex;
}
.row--start .row__lead {
  margin-top: 0;
}
.row__grip {
  cursor: grab;
  touch-action: none;
}
.row__lead--lock {
  color: var(--c-text-3);
}
.row__home {
  border-radius: var(--r-pin);
  background: var(--c-primary);
  color: #fff;
  justify-content: center;
  align-items: center;
  width: 24px;
  height: 24px;
  display: inline-flex;
}
.row__main {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.row__over {
  color: var(--c-primary);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.row__street {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.row__city {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.row__tags {
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
  display: flex;
}
.tag {
  height: 24px;
  font-variant-numeric: tabular-nums;
  border-radius: 999px;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  display: inline-flex;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.tag--delivery {
  background: var(--c-primary-soft);
  color: var(--c-primary);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.tag--pickup {
  background: var(--c-warning-soft);
  color: color-mix(in srgb, var(--c-warning) 80%, #000);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.tag--plain {
  background: var(--c-surface-2);
  color: var(--c-text-2);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.tag--done {
  background: var(--c-success-soft);
  color: var(--c-success);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.tag--now {
  background: var(--c-action);
  color: var(--c-on-action);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.row__more {
  width: 44px;
  height: 44px;
  color: var(--c-text-3);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: var(--r-md);
  flex: none;
  justify-content: center;
  align-items: center;
  margin-top: -10px;
  padding: 0;
  display: inline-flex;
}
.row--start .row__more {
  margin-top: 0;
}
.plan__footer {
  z-index: 5;
  padding: 32px var(--sp-gutter) 32px;
  background: linear-gradient(transparent, var(--c-bg) 36%);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.plan__footer--split {
  gap: 8px;
  display: flex;
}
.hold {
  width: 100%;
  height: var(--h-button);
  border-radius: var(--r-control);
  background: var(--c-action);
  box-shadow: var(--shadow-action);
  color: var(--c-on-action);
  cursor: pointer;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  border: none;
  padding: 0;
  display: block;
  position: relative;
  overflow: hidden;
}
.hold__fill {
  background: color-mix(in srgb, var(--c-action) 70%, var(--c-primary));
  transform-origin: 0;
  transition: transform 0.2s;
  position: absolute;
  inset: 0;
  transform: scaleX(0);
}
.hold--on .hold__fill {
  transition: transform 1.1s linear;
  transform: scaleX(1);
}
.hold--done {
  background: var(--c-success);
  cursor: default;
}
.hold__label {
  height: 100%;
  justify-content: center;
  align-items: center;
  gap: 8px;
  display: flex;
  position: relative;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.head__sub > span,
.hint > span {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
</style>
