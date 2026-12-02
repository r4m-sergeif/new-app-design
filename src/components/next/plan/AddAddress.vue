<script setup lang="ts">
import { computed, ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import SectionHeader from '@/components/ui/SectionHeader.vue'
import { addAddressRootProps } from '@/modules/vnode-props/add-address'
import ScreenHeader from '@/components/ui/ScreenHeader.vue'

interface Place {
  title: string
  address: string
}

/** A text split around the matched query: [before, match, after]. */
type MatchParts = [before: string, match: string, after: string]

const places: Place[] = [
  {
    title: `Empire State Building`,
    address: `350 5th Ave, New York, NY`,
  },
  {
    title: `350 5th Ave`,
    address: `Brooklyn, NY 11215`,
  },
  {
    title: `350 W 50th St`,
    address: `New York, NY 10019`,
  },
  {
    title: `Grand Central Terminal`,
    address: `89 E 42nd St, New York, NY 10017`,
  },
  {
    title: `200 Park Ave`,
    address: `New York, NY 10166`,
  },
  {
    title: `Bryant Park`,
    address: `5th Ave & W 42nd St, New York, NY 10018`,
  },
  {
    title: `Penn Station`,
    address: `8th Ave & W 33rd St, New York, NY 10001`,
  },
]
const recentPlaces: Place[] = [
  {
    title: `20 W 34th St`,
    address: `New York, NY 10001`,
  },
  {
    title: `405 Lexington Ave`,
    address: `New York, NY 10174`,
  },
  {
    title: `150 E 52nd St`,
    address: `New York, NY 10022`,
  },
]
const query = ref(`350 5th`)
const addedTitles = ref<string[]>([])
const normalizedQuery = computed(() => query.value.trim().toLowerCase())
const results = computed(() =>
  normalizedQuery.value
    ? places.filter((place) => `${place.title} ${place.address}`.toLowerCase().includes(normalizedQuery.value))
    : recentPlaces,
)
function splitMatch(text: string): MatchParts {
  const start = normalizedQuery.value ? text.toLowerCase().indexOf(normalizedQuery.value) : -1
  return start < 0
    ? [text, ``, ``]
    : [
        text.slice(0, start),
        text.slice(start, start + normalizedQuery.value.length),
        text.slice(start + normalizedQuery.value.length),
      ]
}
function toggleAdded(title: string) {
  addedTitles.value = addedTitles.value.includes(title)
    ? addedTitles.value.filter((added) => added !== title)
    : [...addedTitles.value, title]
}
</script>

<template>
  <NextScope>
    <div v-bind="addAddressRootProps">
      <StatusBar />
      <ScreenHeader back="Route" title="Add Address" />
      <label class="search">
        <Icon name="search" :size="20" class="search__icon" />
        <input
          class="search__input"
          type="text"
          placeholder="Search address or place"
          v-model="query"
        />
        <button v-if="query" class="search__clear" type="button" aria-label="Clear" @click="query = ``">
          <Icon name="close" :size="14" :stroke="2.6" />
        </button>
        <span class="search__sep"></span>
        <button class="search__tool" type="button" aria-label="Dictate address">
          <Icon name="mic" :size="20" />
        </button>
        <button class="search__tool" type="button" aria-label="Scan address label">
          <Icon name="camera" :size="20" />
        </button>
      </label>
      <div class="add__body">
        <section class="list">
          <button class="place" type="button">
            <span class="place__pin place__pin--accent">
              <Icon name="locate" :size="18" />
            </span>
            <span class="place__text">
              <span class="place__title place__title--strong">Use Current Location</span>
              <span class="place__address">6th Ave & W 35th St, New York</span>
            </span>
          </button>
          <button class="place" type="button">
            <span class="place__pin place__pin--accent">
              <Icon name="drop" :size="18" />
            </span>
            <span class="place__text">
              <span class="place__title place__title--strong">Import Addresses</span>
              <span class="place__address">Spreadsheet, contacts or photo</span>
            </span>
            <Icon name="chevron-right" :size="18" class="place__chev" />
          </button>
        </section>
        <SectionHeader class="add__h" :title="normalizedQuery ? `Suggestions` : `Recent`" :count="results.length" />
        <section v-if="results.length" class="list">
          <button
            v-for="place in results"
            :key="place.title + place.address"
            class="place"
            :class="{ 'place--added': addedTitles.includes(place.title) }"
            type="button"
            @click="toggleAdded(place.title)"
          >
            <span class="place__pin">
              <Icon :name="normalizedQuery ? `pin` : `clock`" :size="18" />
            </span>
            <span class="place__text">
              <span class="place__title">
                <template v-for="(part, index) in splitMatch(place.title)" :key="index">
                  <mark v-if="index === 1">{{ part }}</mark>
                  <template v-else>{{ part }}</template>
                </template>
              </span>
              <span class="place__address">
                <template v-for="(part, index) in splitMatch(place.address)" :key="index">
                  <mark v-if="index === 1">{{ part }}</mark>
                  <template v-else>{{ part }}</template>
                </template>
              </span>
            </span>
            <span class="place__add">
              <Icon v-if="addedTitles.includes(place.title)" name="check" :size="16" :stroke="2.8" />
              <Icon v-else name="plus" :size="16" :stroke="2.6" />
            </span>
          </button>
        </section>
        <section v-else class="none">
          <span class="none__icon">
            <Icon name="search" :size="22" />
          </span>
          <p class="none__title">No matches found</p>
          <p class="none__text">Try a street name, ZIP code or place name</p>
        </section>
      </div>
      <footer v-if="addedTitles.length" class="add__footer">
        <AppButton icon="check" block>Add {{ addedTitles.length }} {{ addedTitles.length === 1 ? `Destination` : `Destinations` }}</AppButton>
      </footer>
    </div>
  </NextScope>
</template>

<style scoped>
.add {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.add__bar {
  padding: 54px var(--sp-gutter) 4px;
  flex: none;
  justify-content: space-between;
  align-items: center;
  display: flex;
}
.add__title {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  font-weight: var(--fw-strong);
  margin: 0;
}
.add__spacer {
  width: 44px;
}
.search {
  height: 56px;
  margin: 14px var(--sp-gutter) 0;
  border: 1px solid var(--c-primary);
  border-radius: var(--r-control);
  background: var(--c-surface);
  box-shadow: 0 0 0 3px var(--c-primary-soft);
  color: var(--c-text-3);
  flex: none;
  align-items: center;
  gap: 10px;
  padding: 0 8px 0 16px;
  display: flex;
}
.search__input {
  min-width: 0;
  height: 100%;
  font-family: var(--font);
  font-size: var(--fs-body);
  font-weight: var(--fw-medium);
  color: var(--c-text-1);
  background: 0 0;
  border: none;
  outline: none;
  flex: 1;
  padding: 0;
}
.search__input::placeholder {
  color: var(--c-text-3);
  font-weight: 400;
}
.search__clear {
  background: var(--c-surface-2);
  width: 26px;
  height: 26px;
  color: var(--c-text-2);
  cursor: pointer;
  border: none;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.search__sep {
  background: var(--c-line);
  flex: none;
  width: 1px;
  height: 24px;
}
.search__tool {
  width: 36px;
  height: 36px;
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: var(--r-md);
  flex: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
.search__tool:active {
  background: var(--c-primary-soft);
}
.add__body {
  min-height: 0;
  padding: 6px var(--sp-gutter) 120px;
  scrollbar-width: none;
  flex: 1;
  overflow-y: auto;
}
.add__h {
  margin-top: var(--sp-section);
}
.list {
  border: var(--card-border);
  box-shadow: var(--shadow-card);
  border-radius: var(--r-card);
  background: var(--c-surface);
  margin-top: 12px;
  overflow: hidden;
}
.place {
  border: none;
  border-bottom: 1px solid var(--c-line);
  text-align: left;
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 16px;
  display: flex;
}
.place:last-child {
  border-bottom: none;
}
.place:active {
  background: var(--c-surface-2);
}
.place__pin {
  background: var(--c-surface-2);
  width: 38px;
  height: 38px;
  color: var(--c-text-2);
  border-radius: 12px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.place__pin--accent {
  background: var(--c-primary-soft);
  color: var(--c-primary);
}
.place__title--strong {
  color: var(--c-text-1);
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.place__chev {
  color: var(--c-text-3);
}
.place__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.place__title {
  color: var(--c-text-2);
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.place__address {
  color: var(--c-text-3);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
mark {
  font-weight: var(--fw-heavy);
  color: var(--c-text-1);
  background: 0 0;
}
.place__add {
  background: var(--c-primary-soft);
  width: 32px;
  height: 32px;
  color: var(--c-primary);
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  transition: background-color 0.14s;
  display: inline-flex;
}
.place--added .place__add {
  background: var(--c-action);
  color: var(--c-on-action);
}
.place--added .place__pin {
  background: var(--c-success-soft);
  color: color-mix(in srgb, var(--c-success) 70%, #000);
}
.none {
  padding: 28px var(--sp-card);
  border: var(--card-border);
  box-shadow: var(--shadow-card);
  border-radius: var(--r-card);
  background: var(--c-surface);
  text-align: center;
  flex-direction: column;
  align-items: center;
  margin-top: 12px;
  display: flex;
}
.none__icon {
  background: var(--c-surface-2);
  width: 48px;
  height: 48px;
  color: var(--c-text-3);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.none__title {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  font-weight: var(--fw-strong);
  margin: 12px 0 0;
}
.none__text {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 2px 0 0;
}
.add__footer {
  padding: 30px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 36%);
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>
