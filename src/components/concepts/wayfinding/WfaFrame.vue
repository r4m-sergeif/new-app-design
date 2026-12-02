<script setup lang="ts">
import { computed } from 'vue'
import { useInDarkScope } from '@/modules/theme/design-systems'
import NextScope from '@/components/ui/NextScope.vue'
import Icon from '@/components/ui/Icon.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { currentDriver } from '@/modules/data/demo-route'
import type { WfaCells } from '@/types/wayfinding'

const props = withDefaults(
  defineProps<{
    crumb?: string
    back?: boolean
    close?: boolean
    act?: string
    time?: string
    cells?: WfaCells
    bare?: boolean
    light?: boolean
    menu?: boolean
  }>(),
  {
    back: true,
    close: false,
    time: `9:50`,
    bare: false,
    light: false,
    menu: false,
  },
)
const isDark = useInDarkScope()
const cellClasses = computed(() =>
  props.cells
    ? Array.from(
        {
          length: props.cells.n,
        },
        (_, index) => (index < props.cells.done ? `on` : index === props.cells.now ? `now` : ``),
      )
    : [],
)
</script>

<template>
  <NextScope>
    <div class="wfa" :class="{ 'wfa--night': isDark }">
      <StatusBar :time="time" :dark="light" />
      <template v-if="!bare">
        <header class="wfa-top">
          <button v-if="back" class="wfa-top__btn" type="button" aria-label="Back">
            <Icon name="chevron-left" :size="24" :stroke="2.4" />
          </button>
          <button v-else-if="close" class="wfa-top__btn" type="button" aria-label="Close">
            <Icon name="close" :size="22" :stroke="2.4" />
          </button>
          <span class="wfa-top__crumb" :class="{ 'wfa-top__crumb--pad': !back && !close }">
            <span class="wfa-top__level">{{ crumb }}</span>
            <Icon v-if="crumb" name="chevron-down" :size="16" />
          </span>
          <button v-if="act" class="wfa-top__act" type="button">{{ act }}</button>
          <slot name="right" />
          <button v-if="menu" class="wfa-top__me" type="button" aria-label="Menu">
            <span :style="{ background: currentDriver.color }">{{ currentDriver.initials }}</span>
          </button>
        </header>
        <div v-if="cells" class="wfa-cells" :style="{ gridTemplateColumns: `repeat(${cells.n}, 1fr)` }">
          <i v-for="(cellClass, index) in cellClasses" :key="index" :class="cellClass"></i>
        </div>
      </template>
      <slot />
    </div>
  </NextScope>
</template>
