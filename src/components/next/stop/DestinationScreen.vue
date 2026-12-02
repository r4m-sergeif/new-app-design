<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import Toast from '@/components/ui/Toast.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import DestinationInfo from '@/components/next/stop/DestinationInfo.vue'
import MapView from '@/components/shared/MapView.vue'
import StreetHero from '@/components/next/stop/StreetHero.vue'
import StreetPlate from '@/components/next/stop/StreetPlate.vue'
import GoButton from '@/components/ui/GoButton.vue'
import CardPager from '@/components/ui/CardPager.vue'
import DestinationLedger from '@/components/next/stop/DestinationLedger.vue'
import { protoSettings } from '@/modules/proto/board-screens'
import type { DestinationStatus } from '@/modules/stores/driver-session'

const props = withDefaults(
  defineProps<{
    index?: number
    delay?: number
    current?: number
  }>(),
  {
    index: 3,
    delay: 0,
    current: 3,
  },
)
const emit = defineEmits<{
  back: []
  navigate: []
  arrive: []
  more: []
  info: []
}>()
const activeIndex = ref<number>(props.index)
const destination = computed(() => demoDestinations[activeIndex.value] ?? demoDestinations[0])
const isCurrent = computed<boolean>(() => activeIndex.value === props.current)
const prevDestination = computed(() => demoDestinations[activeIndex.value - 1])
const nextDestination = computed(() => demoDestinations[activeIndex.value + 1])
const stepLabel = computed<string>(() =>
  isCurrent.value ? `Current destination` : activeIndex.value > props.current ? `Upcoming` : `Visited`,
)
const infoOpen = ref(false)
function openInfo() {
  infoOpen.value = true
  emit(`info`)
}
function step(delta: number) {
  const target = activeIndex.value + delta
  if (demoDestinations[target]) activeIndex.value = target
}
const isHero = computed<boolean>(() => designVariants.value.streetView === `hero`)
const isNextDesign = computed<boolean>(() => protoSettings.design === `next`)
const deck = ref<HTMLElement>()
function slideWidth(): number {
  const deckEl = deck.value
  const firstSlide = deckEl?.children[0] as HTMLElement | undefined
  const secondSlide = deckEl?.children[1] as HTMLElement | undefined
  return firstSlide && secondSlide ? secondSlide.offsetLeft - firstSlide.offsetLeft : 1
}
function onDeckScroll() {
  if (!deck.value) return
  const slideIndex = Math.round(deck.value.scrollLeft / slideWidth())
  if (demoDestinations[slideIndex] && slideIndex !== activeIndex.value) activeIndex.value = slideIndex
}
function backToCurrent() {
  activeIndex.value = props.current
  deck.value?.scrollTo({
    left: props.current * slideWidth(),
    behavior: `smooth`,
  })
}
onMounted(async () => {
  await nextTick()
  if (deck.value) deck.value.scrollLeft = activeIndex.value * slideWidth()
})
const isPlate = computed<boolean>(() => designVariants.value.streetView === `plate`)
const focusDestinations = computed(() =>
  [prevDestination.value, destination.value, nextDestination.value].filter((item) => !!item),
)
const statuses = computed<DestinationStatus[]>(() =>
  demoDestinations.map((_item, stopIndex) => (stopIndex < props.current ? `completed` : `pending`)),
)
function shiftClockTime(time: string, minutes: number): string {
  const match = /(\d+):(\d+) (AM|PM)/.exec(time)
  if (!match) return time
  const totalMinutes = ((Number(match[1]) % 12) + (match[3] === `PM` ? 12 : 0)) * 60 + Number(match[2]) + minutes
  const hours = Math.floor(totalMinutes / 60) % 24
  return `${hours % 12 || 12}:${String(totalMinutes % 60).padStart(2, `0`)} ${hours >= 12 ? `PM` : `AM`}`
}
const eta = computed<string>(() => (props.delay > 0 ? shiftClockTime(destination.value.eta, props.delay) : destination.value.eta))
const plannedEta = computed<string>(() => destination.value.eta)
const toast = ref<string | null>(null)
function showToast(text: string) {
  toast.value = text
  setTimeout(() => (toast.value = null), 2200)
}
</script>

<template>
  <NextScope>
    <DestinationLedger
      v-if="designVariants.placeCard === `ledger`"
      :key="activeIndex"
      :index="activeIndex"
      :delay="delay"
      :current="current"
      @back="$emit(`back`)"
      @navigate="$emit(`navigate`)"
      @arrive="$emit(`arrive`)"
      @more="$emit(`more`)"
      @info="openInfo"
      @step="step"
      @current="activeIndex = current"
    />
    <div v-else-if="designVariants.placeCard === `deck`" class="place">
      <StatusBar />
      <MapView :statuses="statuses" :current="activeIndex" started :focus="focusDestinations" :inset-top="140" :inset-bottom="430" :pad="50" />
      <div class="hx-top">
        <button class="hx-mod hx-btn" type="button" aria-label="Back to route" @click="$emit(`back`)">
          <Icon name="chevron-left" :size="22" :stroke="2.4" />
        </button>
        <div class="hx-mod hx-tile">
          <Icon :name="isCurrent ? `flag` : `pin`" :size="20" :stroke="2.4" />
          <small>{{ isCurrent ? `Now` : activeIndex > current ? `Later` : `Done` }}</small>
        </div>
        <button class="hx-mod hx-card hx-card--btn" type="button" @click="openInfo">
          <span class="hx-card__title">{{ destination.street }}</span>
          <span class="hx-card__sub">{{ destination.city }}</span>
        </button>
        <button class="hx-mod hx-btn" type="button" aria-label="Destination actions" @click="$emit(`more`)">
          <Icon name="more" :size="22" :stroke="2.4" />
        </button>
      </div>
      <div class="hx-side">
        <IconButton icon="layers" label="Map layers" float />
        <IconButton icon="locate" label="Center on my location" float />
      </div>
      <div class="hx-bottom">
        <div class="hx-pills deck-pills">
          <button class="hx-pill" type="button"><Icon name="image" :size="18" />Street View</button>
          <button class="hx-pill" type="button" @click="openInfo"><Icon name="info" :size="18" />Destination Info</button>
        </div>
        <div class="deck-pager">
          <CardPager :prev="prevDestination" :next="nextDestination" @prev="step(-1)" @next="step(1)" />
        </div>
        <article class="hx-panel hx-panel--full">
          <div class="hx-row">
            <button class="hx-main hx-main--btn" type="button" @click="openInfo">
              <span class="hx-cap" :class="{ 'hx-cap--accent': isCurrent }">{{ stepLabel }} · Delivery</span>
              <span class="hx-title">{{ destination.customer }}</span>
              <span class="hx-meta">{{ destination.pieces }}{{ destination.pieces === 1 ? ` piece · 5 min service` : ` pieces · 5 min service` }}</span>
            </button>
            <GoButton v-if="isCurrent" label="Navigate" @click="$emit(`navigate`)" />
            <GoButton v-else label="Current" icon="undo" @click="activeIndex = current" />
          </div>
          <div class="hx-facts">
            <span class="hx-fact" :class="delay > 0 ? `hx-fact--warn` : `hx-fact--accent`">
              <b>{{ eta }}</b>
              <small>{{ delay > 0 ? `ETA · +${delay} min` : `ETA` }}</small>
            </span>
            <span class="hx-fact">
              <b>{{ destination.window }}</b>
              <small>Time window</small>
            </span>
            <span class="hx-fact">
              <b>1.4 mi</b>
              <small>7 min</small>
            </span>
          </div>
          <p v-if="destination.note" class="hx-note">
            <Icon name="note" :size="16" />
            <span>{{ destination.note }}</span>
          </p>
          <div class="hx-acts">
            <button v-if="isCurrent" class="hx-act hx-act--stack" type="button" @click="$emit(`arrive`)"><Icon name="flag" :size="18" />Arrived</button>
            <button v-else class="hx-act hx-act--stack" type="button" @click="$emit(`navigate`)"><Icon name="navigate" :size="18" />Navigate</button>
            <button class="hx-act hx-act--stack" type="button" @click="showToast(`Calling ${destination.customer}`)"><Icon name="phone" :size="18" />Call</button>
            <button class="hx-act hx-act--stack" type="button" @click="showToast(`ETA ${eta} sent to ${destination.customer}`)"><Icon name="share" :size="18" />Share ETA</button>
          </div>
        </article>
      </div>
      <div v-if="toast" class="dest__toast">
        <Toast :text="toast" />
      </div>
    </div>
    <div v-else class="dest" :class="{ 'dest--hero': isHero, 'dest--plate': isPlate }">
      <StatusBar />
      <StreetHero v-if="isHero" :step="stepLabel" :street="destination.street" :city="destination.city">
        <template #left>
          <IconButton icon="chevron-left" label="Back to route" @click="$emit(`back`)" />
        </template>
        <template #right>
          <IconButton icon="map" label="Show on map" />
        </template>
        <template #default>
          <span class="hero__badge"><Icon name="box" :size="14" />Delivery · {{ destination.pieces }}{{ destination.pieces === 1 ? ` piece` : ` pieces` }}</span>
        </template>
      </StreetHero>
      <StreetPlate
        v-else-if="isPlate"
        :tag="isCurrent ? `Now` : activeIndex > current ? `Later` : `Done`"
        :street="destination.street"
        :city="destination.city"
      >
        <template #left>
          <IconButton icon="chevron-left" label="Back to route" @click="$emit(`back`)" />
        </template>
        <template #right>
          <IconButton icon="map" label="Show on map" />
        </template>
        <template #default>
          <span class="plate-tag"><Icon name="box" :size="16" />Delivery · {{ destination.pieces }} pcs</span>
        </template>
      </StreetPlate>
      <header v-else class="dest__bar">
        <IconButton icon="chevron-left" label="Back to route" @click="$emit(`back`)" />
        <span class="dest__step">{{ stepLabel }}</span>
        <IconButton icon="map" label="Show on map" />
      </header>
      <div class="dest__scroll">
        <div v-if="isNextDesign" ref="deck" class="deck" @scroll.passive="onDeckScroll">
          <article v-for="(stop, stopIndex) in demoDestinations" :key="stop.id" class="slide">
            <div class="slide__eta">
              <div>
                <span class="times__label">ETA</span>
                <span class="times__value" :class="{ 'times__value--late': delay > 0 && stopIndex >= current }">{{ delay > 0 && stopIndex >= current ? shiftClockTime(stop.eta, delay) : stop.eta }}</span>
              </div>
              <span v-if="delay > 0 && stopIndex >= current" class="times__late"><Icon name="clock" :size="14" />+{{ delay }} min</span>
            </div>
            <dl class="slide__grid">
              <div>
                <dt class="times__label">Time Window</dt>
                <dd class="times__small">{{ stop.window }}</dd>
              </div>
              <div>
                <dt class="times__label">Service Time</dt>
                <dd class="times__small">5 min</dd>
              </div>
            </dl>
            <button class="slide__who" type="button" @click="openInfo">
              <span class="slide__who-main">
                <span class="customer__name">{{ stop.customer }}</span>
                <span class="customer__meta">Order {{ stop.orderId }} · {{ stop.pieces }}{{ stop.pieces === 1 ? ` piece` : ` pieces` }}</span>
              </span>
              <Icon name="chevron-right" :size="18" class="customer__chev" />
            </button>
          </article>
        </div>
        <div v-if="isNextDesign" class="acts">
          <AppButton
            variant="secondary"
            size="small"
            icon="phone"
            block
            @click="showToast(`Calling ${destination.customer}`)"
          >Call</AppButton>
          <AppButton
            variant="secondary"
            size="small"
            icon="share"
            block
            @click="showToast(`ETA ${eta} sent to ${destination.customer}`)"
          >Share ETA</AppButton>
          <IconButton class="acts__more" icon="more" label="More actions" @click="$emit(`more`)" />
        </div>
        <p v-if="isNextDesign && destination.note" class="note notice">
          <Icon name="note" :size="16" />
          <span>{{ destination.note }}</span>
        </p>
        <template v-if="!isNextDesign">
          <div class="pager-wrap">
            <CardPager :prev="prevDestination" :next="nextDestination" @prev="step(-1)" @next="step(1)" />
          </div>
          <template v-if="!isHero && !isPlate">
            <section class="head">
              <span class="head__type"><Icon name="box" :size="14" />Delivery · {{ destination.pieces }}{{ destination.pieces === 1 ? ` piece` : ` pieces` }}</span>
              <h1 class="head__street" @click="openInfo">{{ destination.street }}</h1>
              <p class="head__city">{{ destination.city }}</p>
            </section>
            <div class="photo" aria-label="Street view">
              <StreetView />
              <span class="photo__tag"><Icon name="image" :size="14" />Street View</span>
            </div>
          </template>
          <section class="times">
            <div class="times__eta">
              <div>
                <span class="times__label">ETA</span>
                <span class="times__value" :class="{ 'times__value--late': delay > 0 }">{{ eta }}</span>
              </div>
              <span v-if="delay > 0" class="times__late"><Icon name="clock" :size="14" />+{{ delay }} min</span>
            </div>
            <p v-if="delay > 0" class="times__hint">Planned {{ plannedEta }} · {{ delay }} min behind plan</p>
            <dl class="times__grid">
              <div>
                <dt class="times__label">Time Window</dt>
                <dd class="times__small">{{ destination.window }}</dd>
              </div>
              <div>
                <dt class="times__label">Service Time</dt>
                <dd class="times__small">5 min</dd>
              </div>
            </dl>
          </section>
          <section class="quick">
            <button class="quick__item" type="button" @click="showToast(`Calling ${destination.customer}`)"><span class="quick__icon">
  <Icon name="phone" :size="20" />
</span>Call </button>
            <button class="quick__item" type="button" @click="showToast(`ETA ${eta} sent to ${destination.customer}`)"><span class="quick__icon">
  <Icon name="share" :size="20" />
</span>Share ETA </button>
            <button class="quick__item" type="button"><span class="quick__icon">
  <Icon name="scan" :size="20" />
</span>Scan Label </button>
            <button class="quick__item" type="button" @click="$emit(`more`)"><span class="quick__icon">
  <Icon name="more" :size="20" />
</span>More </button>
          </section>
          <button class="customer" type="button" @click="openInfo">
            <span class="customer__avatar">
              <Icon name="users" :size="20" />
            </span>
            <span class="customer__main">
              <span class="customer__name">{{ destination.customer }}</span>
              <span class="customer__meta">Order {{ destination.orderId }} · {{ destination.pieces }}{{ destination.pieces === 1 ? ` piece` : ` pieces` }}</span>
              <span class="customer__link">Destination Info</span>
            </span>
            <Icon name="chevron-right" :size="18" class="customer__chev" />
          </button>
          <p v-if="destination.note" class="note notice">
            <Icon name="note" :size="16" />
            <span>{{ destination.note }}</span>
          </p>
        </template>
      </div>
      <footer v-if="isCurrent" class="dest__footer">
        <AppButton variant="secondary" icon="flag" block @click="$emit(`arrive`)">Arrived</AppButton>
        <AppButton icon="navigate" block @click="$emit(`navigate`)">Navigate</AppButton>
      </footer>
      <footer v-else class="dest__footer">
        <AppButton icon="undo" block @click="backToCurrent">Back to Current</AppButton>
      </footer>
      <div v-if="toast" class="dest__toast">
        <Toast :text="toast" />
      </div>
    </div>
    <DestinationInfo v-if="infoOpen" class="dest-info" :index="activeIndex" @close="infoOpen = false" />
  </NextScope>
</template>

<style scoped>
.dest {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.dest__bar {
  flex: none;
  justify-content: space-between;
  align-items: center;
  padding: 54px 12px 4px;
  display: flex;
}
.dest__bar :deep(.icon-btn) {
  background: 0 0;
  border-color: #0000;
}
.dest__step {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  font-weight: var(--fw-strong);
  color: var(--c-text-2);
}
.deck {
  padding: 0 var(--sp-gutter);
  scroll-snap-type: x mandatory;
  scroll-padding: 0 var(--sp-gutter);
  scrollbar-width: none;
  gap: 10px;
  display: flex;
  overflow-x: auto;
}
.deck::-webkit-scrollbar {
  display: none;
}
.slide {
  min-width: 0;
  padding: 16px var(--sp-card) 4px;
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  scroll-snap-align: start;
  flex: 0 0 calc(100% - 22px);
}
.slide__eta {
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.slide__eta > div {
  flex-direction: column;
  display: flex;
}
.slide__grid {
  border-top: 1px solid var(--c-line);
  border-bottom: 1px solid var(--c-line);
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin: 12px 0 0;
  padding: 12px 0;
  display: grid;
}
.slide__grid dd {
  margin: 0;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.slide__who {
  width: 100%;
  min-height: 56px;
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  display: flex;
}
.slide__who-main {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.acts {
  margin: var(--sp-gap) var(--sp-gutter) 0;
  gap: 10px;
  display: flex;
}
.acts > :deep(:not(.acts__more)) {
  flex: 1 1 0;
  min-width: 0;
}
.acts__more {
  flex: none;
}
.dest__scroll {
  scrollbar-width: none;
  flex: 1;
  min-height: 0;
  padding-bottom: 130px;
  overflow-y: auto;
}
.head {
  padding: 6px var(--sp-gutter) 18px;
}
.head__type {
  background: var(--c-primary-soft);
  color: var(--c-primary);
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  border-radius: 999px;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
  padding: 5px 11px;
  display: inline-flex;
}
.head__street {
  font-size: var(--fs-display);
  line-height: var(--lh-display);
  font-weight: var(--fw-heavy);
  letter-spacing: var(--ls-title);
  margin: 0;
}
.head__city {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  color: var(--c-text-2);
  margin: 4px 0 0;
}
.photo {
  height: 120px;
  margin: 0 var(--sp-gutter);
  border-radius: var(--r-card);
  box-shadow: var(--shadow-card);
  position: relative;
  overflow: hidden;
}
.photo__tag {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  background: #ffffffeb;
  border-radius: 999px;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  display: inline-flex;
  position: absolute;
  bottom: 10px;
  left: 10px;
}
.times,
.customer {
  margin: var(--sp-gap) var(--sp-gutter) 0;
  padding: 16px var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
}
.times__eta {
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  display: flex;
}
.times__eta > div {
  flex-direction: column;
  display: flex;
}
.times__label {
  color: var(--c-text-3);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.times__value {
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-title-l-family);
  font-size: var(--ts-title-l-size);
  font-weight: var(--ts-title-l-weight);
  line-height: var(--ts-title-l-lh);
  letter-spacing: var(--ts-title-l-ls);
  text-transform: var(--ts-title-l-tt);
}
.times__value--late {
  color: var(--c-warning);
}
.times__late {
  background: var(--c-warning-soft);
  color: var(--c-warning);
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  border-radius: 999px;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  display: inline-flex;
}
.times__hint {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--c-text-2);
  margin: 4px 0 0;
}
.times__grid {
  border-top: 1px solid var(--c-line);
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
  gap: 12px;
  margin: 14px 0 0;
  padding-top: 14px;
  display: grid;
}
.times__grid div {
  flex-direction: column;
  display: flex;
}
.times__small {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  margin: 2px 0 0;
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.quick {
  margin: var(--sp-gap) var(--sp-gutter) 0;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  display: grid;
}
.quick__item {
  border: var(--card-border);
  border-radius: var(--r-control);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  white-space: nowrap;
  cursor: pointer;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 12px 4px 10px;
  display: flex;
}
.quick__icon {
  height: 28px;
  color: var(--c-primary);
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.customer {
  align-items: center;
  gap: 14px;
  display: flex;
}
.customer__avatar {
  background: var(--c-surface-2);
  width: 44px;
  height: 44px;
  color: var(--c-text-2);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.customer__main {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.customer {
  width: calc(100% - 2 * var(--sp-gutter));
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.customer__chev {
  color: var(--c-text-3);
  flex: none;
}
.customer__link {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  color: var(--c-primary);
  margin-top: 2px;
}
.pager-wrap {
  padding: 4px var(--sp-gutter) 8px;
}
.dest--hero .pager-wrap {
  z-index: 1;
  margin: 0 0 var(--sp-gap);
  padding: 0 var(--sp-gutter);
  position: relative;
}
.r4m-next .hx-pills.deck-pills {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
  display: grid;
}
.r4m-next .hx-pills.deck-pills > .hx-pill {
  justify-content: center;
  padding: 0 12px;
}
.deck-pager {
  margin: 0 var(--sp-gutter) 8px;
}
.deck-pager :deep(.pager__swipe) {
  display: none;
}
.deck-pager :deep(.pager__btn) {
  background: var(--hx-surface);
  box-shadow: var(--hx-shadow);
  border-radius: 999px;
  padding: 0 14px;
}
.hx-card--btn {
  text-align: left;
  cursor: pointer;
  border: none;
}
.hx-main--btn {
  color: inherit;
  text-align: left;
  cursor: pointer;
  background: 0 0;
  border: none;
  padding: 0;
}
.head__street {
  cursor: pointer;
}
.dest-info {
  z-index: 80;
}
.customer__name {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.customer__meta {
  color: var(--c-text-2);
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.note {
  --tone: var(--c-warning);
  margin: var(--sp-gap) var(--sp-gutter) 0;
  border-radius: var(--r-card);
  background: var(--c-warning-soft);
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  align-items: flex-start;
  gap: 10px;
  padding: 16px;
  display: flex;
}
.note :deep(.icon) {
  color: var(--c-warning);
  margin-top: 2px;
}
.dest__footer {
  padding: 30px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 36%);
  gap: 10px;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.dest--hero :deep(.status) {
  color: #fff;
}
.dest--hero .dest__scroll {
  z-index: 1;
  margin-top: -24px;
  position: relative;
}
.dest--hero .dest__footer {
  z-index: 2;
}
.dest--hero .times {
  margin-top: 0;
  box-shadow:
    0 1px 2px #1018280f,
    0 10px 24px #1018281f;
}
.dest--hero .quick {
  gap: var(--sp-gap);
}
.dest__toast {
  z-index: 70;
  left: var(--sp-gutter);
  right: var(--sp-gutter);
  position: absolute;
  bottom: 120px;
}
.place {
  position: absolute;
  inset: 0;
}
.note > span {
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
</style>
