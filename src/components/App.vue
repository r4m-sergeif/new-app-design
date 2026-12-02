<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { protoSettings } from '@/modules/proto/board-screens'
import PhoneFrame from '@/components/proto/PhoneFrame.vue'
import {
  findFlowBoardScreen,
  flowBoardEdges,
  flowBoardScreens,
  isFlowBoardScreenVisibleInDesign,
  resolveFlowBoardScreenView,
} from '@/modules/board/flow-board-screens'
import FlowBoard from '@/components/proto/FlowBoard.vue'

interface DesignOption {
  value: string
  label: string
  concept?: boolean
  rejected?: boolean
}

const DESIGN_OPTIONS: DesignOption[] = [
  {
    value: `pro`,
    label: `R4M Pro`,
  },
  {
    value: `here`,
    label: `R4M Compass`,
  },
  {
    value: `hivis`,
    label: `R4M Hi-Vis`,
  },
  {
    value: `hivisent`,
    label: `Hi-Vis Enterprise`,
  },
  {
    value: `meridian`,
    label: `R4M Meridian`,
  },
  {
    value: `next`,
    label: `R4M Next`,
  },
  {
    value: `daylight`,
    label: `Daylight`,
    concept: true,
  },
  {
    value: `wayfinding`,
    label: `Wayfinding`,
    concept: true,
  },
  {
    value: `pulse`,
    label: `Live Pulse`,
    concept: true,
  },
  {
    value: `current`,
    label: `Current`,
    rejected: true,
  },
]
protoSettings.design = `next`
// no flow picker any more: the board always shows every flow
protoSettings.flow = `all`
// The design groups below are computed but not used (the design picker is not rendered).
DESIGN_OPTIONS.filter((option) => !option.rejected && !option.concept)
DESIGN_OPTIONS.filter((option) => option.concept)
DESIGN_OPTIONS.filter((option) => option.rejected)
const soloScreen = computed(() => {
  const selected = findFlowBoardScreen(protoSettings.screen)
  return selected && isFlowBoardScreenVisibleInDesign(selected, protoSettings.design)
    ? selected
    : (flowBoardScreens.find((screen) => isFlowBoardScreenVisibleInDesign(screen, protoSettings.design)) ?? flowBoardScreens[0])
})
const soloView = computed(() => resolveFlowBoardScreenView(soloScreen.value, protoSettings.design))
const nextEdges = computed(() =>
  flowBoardEdges
    .filter((edge) => edge.from === soloScreen.value.id)
    .map((edge) => ({
      ...edge,
      title: findFlowBoardScreen(edge.to)?.title ?? edge.to,
    }))
    .filter((edge) => {
      const target = findFlowBoardScreen(edge.to)
      return target && isFlowBoardScreenVisibleInDesign(target, protoSettings.design)
    }),
)
const previousScreens = computed(() =>
  flowBoardEdges
    .filter((edge) => edge.to === soloScreen.value.id)
    .map((edge) => findFlowBoardScreen(edge.from))
    .filter((screen) => screen && isFlowBoardScreenVisibleInDesign(screen, protoSettings.design)),
)
function openScreen(id: string) {
  protoSettings.screen = id
}
const phoneZoom = ref(1)
const updatePhoneZoom = () => (phoneZoom.value = Math.min(1, (window.innerHeight - 140) / 844))
onMounted(() => {
  updatePhoneZoom()
  window.addEventListener(`resize`, updatePhoneZoom)
})
onBeforeUnmount(() => window.removeEventListener(`resize`, updatePhoneZoom))
</script>

<template>
  <div class="shell">
    <FlowBoard v-if="protoSettings.view === `board`" />
    <main v-else class="solo">
      <div class="solobar">
        <button class="sb__board" type="button" @click="protoSettings.view = `board`">‹ Board</button>
        <button v-if="previousScreens[0]" class="sb__back" type="button" @click="openScreen(previousScreens[0].id)" title="Back">‹</button>
        <span class="sb__title">{{ soloScreen.title }}</span>
      </div>
      <div class="solo__phone" :style="{ zoom: phoneZoom }">
        <PhoneFrame>
          <component :is="soloView.component" :key="`${soloScreen.id}-${protoSettings.design}`" v-bind="soloView.props" />
        </PhoneFrame>
      </div>
      <div v-if="nextEdges.length" class="solonext">
        <span class="solonext__cap">Next:</span>
        <button v-for="edge in nextEdges" :key="edge.to" class="solonext__btn" type="button" @click="openScreen(edge.to)">{{ edge.title }} <i>{{ edge.label }}</i></button>
      </div>
    </main>
  </div>
</template>

<style scoped>
.shell {
  height: 100vh;
  position: relative;
  overflow: auto;
}
.designs {
  z-index: 20;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  background: #202226eb;
  border: 1px solid #3a3d44;
  border-radius: 12px;
  gap: 2px;
  padding: 3px;
  display: flex;
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translate(-50%);
  box-shadow: 0 8px 24px #00000059;
}
.designs__item {
  color: #aab1bd;
  white-space: nowrap;
  cursor: pointer;
  background: 0 0;
  border: none;
  border-radius: 9px;
  height: 32px;
  padding: 0 16px;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  font-size: 13px;
  font-weight: 600;
  transition:
    background-color 0.15s,
    color 0.15s;
}
.designs__item:hover {
  color: #fff;
}
.designs__item--on {
  color: #1e2b48;
  background: #fff;
}
.designs__item--on:hover {
  color: #1e2b48;
}
.designs__group {
  border-left: 1px solid #3a3d44;
  align-items: center;
  gap: 2px;
  margin-left: 6px;
  padding-left: 10px;
  display: flex;
}
.designs__cap {
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #6b7280;
  margin-right: 6px;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  font-size: 10px;
  font-weight: 700;
}
.designs__item--rejected {
  color: #7d8490;
}
.designs__item--rejected.designs__item--on {
  color: #e5e7eb;
  background: #3a3d44;
}
.solo {
  background: #202226;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 64px 20px 70px;
  display: flex;
  position: relative;
}
.solobar {
  z-index: 5;
  align-items: center;
  gap: 8px;
  display: flex;
  position: fixed;
  top: 16px;
  left: 16px;
}
.solobar button {
  color: #e7e9ee;
  cursor: pointer;
  background: #2b2d31;
  border: 1px solid #3a3d44;
  border-radius: 8px;
  height: 32px;
  padding: 0 12px;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  font-size: 13px;
}
.sb__back {
  width: 32px;
  padding: 0;
  font-size: 16px;
}
.sb__title {
  color: #cdd2da;
  margin-left: 4px;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  font-size: 14px;
  font-weight: 600;
}
.solonext {
  white-space: nowrap;
  scrollbar-width: none;
  z-index: 5;
  align-items: center;
  gap: 8px;
  max-width: 92vw;
  display: flex;
  position: fixed;
  bottom: 16px;
  left: 50%;
  overflow-x: auto;
  transform: translate(-50%);
}
.solonext__cap {
  color: #8b93a1;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  font-size: 13px;
}
.solonext__btn {
  color: #e7e9ee;
  cursor: pointer;
  background: #2b2d31;
  border: 1px solid #3a3d44;
  border-radius: 999px;
  flex: none;
  height: 34px;
  padding: 0 14px;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  font-size: 13px;
}
.solonext__btn i {
  color: #8b93a1;
  font-style: normal;
}
</style>
