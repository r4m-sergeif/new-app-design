<script setup lang="ts">
import { computed, ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDepot, demoDestinations } from '@/modules/data/demo-route'
import SearchField from '@/components/ui/SearchField.vue'

/** A searchable row: the route start or one destination. */
interface SearchItem {
  key: string
  start: boolean
  name: string
  street: string
  city: string
  done: boolean
  time: string
  tag: string
}

/** A piece of a highlighted text; `on` marks a piece that matches the query. */
interface HighlightPart {
  t: string
  on: boolean
}

const props = withDefaults(
  defineProps<{
    state?: string
  }>(),
  {
    state: `idle`,
  },
)
const query = ref(props.state === `results` ? `Ave` : props.state === `empty` ? `azzzq` : ``)
const searchItems: SearchItem[] = [
  {
    key: `start`,
    start: true,
    name: `Start`,
    street: demoDepot.street,
    city: demoDepot.city,
    done: false,
    time: `9:00 AM`,
    tag: `Start`,
  },
  ...demoDestinations.map((destination, index) => ({
    key: String(destination.id),
    start: false,
    name: destination.customer,
    street: destination.street,
    city: destination.city,
    done: index < 3,
    time: destination.eta,
    tag: index < 3 ? `Done` : `ETA`,
  })),
]
const searchFields = [`Address`, `Customer`, `Order ID`]
const normalizedQuery = computed(() => query.value.trim().toLowerCase())
const matches = computed(() =>
  normalizedQuery.value
    ? searchItems.filter((item) => `${item.name} ${item.street} ${item.city}`.toLowerCase().includes(normalizedQuery.value))
    : searchItems,
)
function highlight(text: string): HighlightPart[] {
  const needle = normalizedQuery.value
  if (!needle)
    return [
      {
        t: text,
        on: false,
      },
    ]
  const parts: HighlightPart[] = []
  let rest = text
  for (let index = rest.toLowerCase().indexOf(needle); index >= 0; index = rest.toLowerCase().indexOf(needle)) {
    if (index)
      parts.push({
        t: rest.slice(0, index),
        on: false,
      })
    parts.push({
      t: rest.slice(index, index + needle.length),
      on: true,
    })
    rest = rest.slice(index + needle.length)
  }
  if (rest)
    parts.push({
      t: rest,
      on: false,
    })
  return parts
}
</script>

<template>
  <NextScope>
    <div class="rs">
      <StatusBar />
      <header class="rs__head">
        <button class="rs__back" type="button" aria-label="Back" title="Back">
          <Icon name="arrow-back" :size="26" />
        </button>
        <SearchField
          v-model="query"
          class="rs__field"
          placeholder="Search in Route 0001"
        />
      </header>
      <div class="rs__body">
        <template v-if="state === `idle`">
          <p class="rs__label">Search by</p>
          <div class="rs__chips">
            <span v-for="field in searchFields" :key="field" class="rs__chip">{{ field }}</span>
          </div>
          <p class="rs__label">All destinations · {{ demoDestinations.length }}</p>
        </template>
        <p v-else-if="state === `results`" class="rs__label">{{ matches.length }} matches</p>
        <div v-if="state === `empty`" class="rs__empty">
          <span class="rs__empty-icon">
            <Icon name="search" :size="26" />
          </span>
          <b>No matches for “{{ query }}”</b>
          <span>Try a street number, alias, customer name or order ID. Search covers this route only.</span>
        </div>
        <div v-else class="rs__list">
          <article v-for="hit in matches" :key="hit.key" class="rs__hit">
            <span
              class="rs__start"
              :class="{ 'rs__start--done': hit.done }"
              :aria-label="hit.start ? `Start` : hit.done ? `Completed` : `Pending`"
            >
              <Icon :name="hit.start ? `home` : hit.done ? `check` : `pin`" :size="16" />
            </span>
            <span class="rs__text">
              <b>
                <template v-for="(part, partIndex) in highlight(hit.name)" :key="partIndex">
                  <mark v-if="part.on">{{ part.t }}</mark>
                  <template v-else>{{ part.t }}</template>
                </template>
              </b>
              <span>
                <template v-for="(part, partIndex) in highlight(`${hit.street}, ${hit.city.split(`, `).slice(-1)[0]}`)" :key="partIndex">
                  <mark v-if="part.on">{{ part.t }}</mark>
                  <template v-else>{{ part.t }}</template>
                </template>
              </span>
            </span>
            <span class="rs__when" :class="{ 'rs__when--done': hit.done }">
              <b>{{ hit.time }}</b>
              <small>{{ hit.tag }}</small>
            </span>
          </article>
        </div>
      </div>
    </div>
  </NextScope>
</template>

<style scoped>
.rs {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.rs__head {
  padding: 56px max(var(--sp-gutter), 18px) 0;
  align-items: center;
  gap: 4px;
  display: flex;
}
.rs__field {
  flex: 1;
  min-width: 0;
}
.rs__back {
  /* Material arrow_back in the primary colour, drawn as large as the field's search icon (≈17.5px of ink: a 26px glyph)
     and on its centre line: as tall as the field and aligned to its bottom (the field can carry a top margin).
     The arrow's ink starts on the gutter. */
  color: var(--c-primary);
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: var(--r-md);
  flex: none;
  justify-content: flex-start;
  align-items: center;
  align-self: flex-end;
  width: 36px;
  height: 50px;
  margin-left: -4px;
  padding: 0;
  display: inline-flex;
}
.rs__body {
  min-height: 0;
  padding: 18px var(--sp-gutter) 40px;
  flex-direction: column;
  flex: 1;
  gap: 8px;
  display: flex;
  overflow-y: auto;
}
.rs__label {
  color: var(--c-text-3);
  margin: 6px 4px 2px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.rs__chips {
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
  display: flex;
}
.rs__chip {
  border: 1px solid var(--c-line-strong);
  height: 32px;
  color: var(--c-text-2);
  border-radius: 999px;
  align-items: center;
  padding: 0 12px;
  display: inline-flex;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.rs__list {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  flex-direction: column;
  display: flex;
  overflow: hidden;
}
.rs__hit {
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  display: flex;
}
.rs__hit + .rs__hit {
  border-top: 1px solid var(--c-line);
}
.rs__start {
  background: var(--c-surface-2);
  width: 28px;
  height: 28px;
  color: var(--c-text-2);
  border-radius: 8px;
  flex: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
.rs__start--done {
  background: var(--c-success-soft);
  color: color-mix(in srgb, var(--c-success) 68%, #000);
}
.rs__text {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.rs__text b {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.rs__text span {
  color: var(--c-text-2);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.rs__text mark {
  background: color-mix(in srgb, var(--c-warning) 32%, transparent);
  color: var(--c-text-1);
  border-radius: 3px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.rs__when {
  font-variant-numeric: tabular-nums;
  flex-direction: column;
  flex: none;
  align-items: flex-end;
  display: flex;
}
.rs__when b {
  white-space: nowrap;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.rs__when small {
  color: var(--c-text-3);
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.rs__when--done small {
  color: color-mix(in srgb, var(--c-success) 68%, #000);
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.rs__empty {
  text-align: center;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 70px 28px;
  display: flex;
}
.rs__empty-icon {
  background: var(--c-surface-2);
  width: 60px;
  height: 60px;
  color: var(--c-text-2);
  border-radius: var(--r-xl);
  justify-content: center;
  align-items: center;
  margin-bottom: 8px;
  display: inline-flex;
}
.rs__empty b {
  font-family: var(--ts-title-m-family);
  font-size: var(--ts-title-m-size);
  font-weight: var(--ts-title-m-weight);
  line-height: var(--ts-title-m-lh);
  letter-spacing: var(--ts-title-m-ls);
  text-transform: var(--ts-title-m-tt);
}
.rs__empty span {
  color: var(--c-text-2);
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.rs__body > :deep(*) {
  flex-shrink: 0;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
</style>
