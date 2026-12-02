<script setup lang="ts">
import { computed } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver } from '@/modules/data/demo-route'
import type { WfoCellState, WfoShellCells } from '@/types/wayfinding'

const props = withDefaults(
  defineProps<{
    time?: string
    crumb?: string
    back?: boolean
    chev?: boolean
    cells?: WfoShellCells
    bare?: boolean
    dark?: boolean
    menu?: boolean
  }>(),
  {
    time: `9:50`,
    crumb: ``,
    back: true,
    chev: true,
    cells: `route`,
    bare: false,
    dark: false,
    menu: false,
  },
)
const cellStates = computed<WfoCellState[]>(() =>
  props.cells === `none`
    ? []
    : props.cells === `route`
      ? Array.from(
          {
            length: 15,
          },
          (_, index) => (index < 3 ? 1 : index === 3 ? 2 : 0),
        )
      : props.cells,
)
</script>

<template>
  <NextScope>
    <div class="wfo" :class="{ 'wfo--dark': dark }">
      <template v-if="bare">
        <slot name="under" />
        <StatusBar :dark="dark" :time="time" />
        <slot />
      </template>
      <template v-else>
        <StatusBar :dark="dark" :time="time" />
        <header class="wfo-top">
          <button v-if="back" class="wfo-top__btn" type="button" aria-label="Back">
            <Icon name="chevron-left" :size="24" :stroke="2.4" />
          </button>
          <button class="wfo-top__crumb" :class="{ 'wfo-top__crumb--flush': !back }" type="button">
            <span class="wfo-top__level">{{ crumb }}</span>
            <Icon v-if="chev" name="chevron-down" :size="16" />
          </button>
          <slot name="right" />
          <button v-if="menu" class="wfo-top__me" type="button" aria-label="Menu">
            <span :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
          </button>
        </header>
        <div v-if="cellStates.length" class="wfo-cells" :style="{ gridTemplateColumns: `repeat(${cellStates.length}, 1fr)` }">
          <i v-for="(cellState, index) in cellStates" :key="index" :class="{ on: cellState === 1, now: cellState === 2 }"></i>
        </div>
        <slot />
      </template>
      <slot name="over" />
    </div>
  </NextScope>
</template>
