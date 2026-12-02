<script setup lang="ts">
import { provideDarkScope } from '@/modules/theme/design-systems'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver } from '@/modules/data/demo-route'

withDefaults(
  defineProps<{
    time?: string
    head?: string
    title?: string
    sub?: string
    tab?: string
    close?: boolean
    badge?: boolean
    subEdit?: boolean
  }>(),
  {
    time: `9:50`,
    head: `push`,
    title: ``,
    sub: ``,
    tab: ``,
    close: false,
    badge: true,
    subEdit: false,
  },
)
provideDarkScope()
</script>

<template>
  <NextScope>
    <div class="puo">
      <slot name="under" />
      <StatusBar :time="time" />
      <header v-if="head === `dock`" class="puo-head">
        <span class="puo-head__clock">{{ time.padStart(5, `0`) }}</span>
        <span class="puo-head__ctx">
          <slot name="ctx">Thu 12 Nov<br />Route 0001</slot>
        </span>
        <slot name="right" />
        <span class="puo-head__me" :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
      </header>
      <header v-else-if="head === `push`" class="puo-push">
        <button class="puo-icon" type="button" :aria-label="close ? `Close` : `Back`">
          <Icon :name="close ? `close` : `chevron-left`" :size="22" :stroke="2.4" />
        </button>
        <button v-if="subEdit" class="puo-push__t puo-push__t--edit" type="button">
          <b>{{ title }}</b>
          <small>{{ sub }}<Icon name="edit" :size="14" /></small>
        </button>
        <span v-else class="puo-push__t">
          <b>{{ title }}</b>
          <small v-if="sub">{{ sub }}</small>
        </span>
        <slot name="right" />
      </header>
      <slot />
      <nav v-if="tab" class="puo-dock" aria-label="Main">
        <button :class="{ on: tab === `day` }" type="button"><Icon name="clock" :size="20" /> Day</button>
        <button :class="{ on: tab === `map` }" type="button"><Icon name="map" :size="20" /> Map</button>
        <button :class="{ on: tab === `feed` }" type="button"><Icon name="list" :size="20" /> Feed<i v-if="badge && tab !== `feed`">2</i></button>
      </nav>
      <slot name="over" />
    </div>
  </NextScope>
</template>
