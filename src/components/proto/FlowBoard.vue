<script lang="ts">
const PHONE_WIDTH = 390

const PHONE_HEIGHT = 844

const NODE_TITLE_HEIGHT = 76

const COLUMN_WIDTH = 640

const FLOW_BOTTOM_TRIM = 340

const FLOW_HEADER_HEIGHT = 420

const FLOW_GAP = 1e3

const FLOW_LINE_OFFSET = 490
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { KIT_DESIGN_TITLES, isKitDesign, protoSettings } from '@/modules/proto/board-screens'
import PhoneFrame from '@/components/proto/PhoneFrame.vue'
import KitPanel from '@/components/proto/KitPanel.vue'
import {
  FLOW_BOARD_FLOW_TABS,
  findFlowBoardScreen,
  flowBoardEdges,
  flowBoardScreens,
  isFlowBoardScreenVisibleInDesign,
  resolveFlowBoardScreenView,
} from '@/modules/board/flow-board-screens'
import { isOptionOn } from '@/options'
import { bezierPath, placeLabels, routeAroundScreens, type Box, type EdgeLayout } from './flow-edges'

interface Point {
  x: number
  y: number
}

interface FlowHead {
  id: string
  name: string
  x: number
  y: number
  count: number
  line: number | null
}

const visibleScreens = computed(() =>
  flowBoardScreens.filter(
    (screen) =>
      isFlowBoardScreenVisibleInDesign(screen, protoSettings.design) &&
      (isKitDesign(protoSettings.design) || protoSettings.flow === `all` || screen.flow === protoSettings.flow),
  ),
)
const visibleIds = computed(() => new Set(visibleScreens.value.map((screen) => screen.id)))
const ROW_HEIGHT = 1260
const scale = ref(0.42)
const panX = ref(60)
const panY = ref(80)
const board = ref<HTMLElement>()
let dragging = false
let dragDistance = 0
let dragStartX = 0
let dragStartY = 0
let dragStartPanX = 0
let dragStartPanY = 0
function onPointerDown(event: PointerEvent) {
  if (event.button !== 0 || (event.target as Element).closest(`.hud`)) return
  event.preventDefault()
  window.getSelection()?.removeAllRanges()
  dragging = true
  dragDistance = 0
  dragStartX = event.clientX
  dragStartY = event.clientY
  dragStartPanX = panX.value
  dragStartPanY = panY.value
  board.value?.setPointerCapture(event.pointerId)
}
function onPointerMove(event: PointerEvent) {
  if (dragging) {
    dragDistance = Math.max(dragDistance, Math.hypot(event.clientX - dragStartX, event.clientY - dragStartY))
    panX.value = dragStartPanX + (event.clientX - dragStartX)
    panY.value = dragStartPanY + (event.clientY - dragStartY)
  }
}
function onPointerUp(event: PointerEvent) {
  if (!dragging) return
  dragging = false
  if (dragDistance > 5) return
  const target = (document.elementsFromPoint(event.clientX, event.clientY) as HTMLElement[]).find((el) => el.dataset?.node)
  if (target?.dataset.node) openScreen(target.dataset.node)
}
function zoomAt(nextScale: number, originX: number, originY: number) {
  nextScale = Math.min(1.4, Math.max(0.05, nextScale))
  const ratio = nextScale / scale.value
  panX.value = originX - (originX - panX.value) * ratio
  panY.value = originY - (originY - panY.value) * ratio
  scale.value = nextScale
}
function zoomBy(factor: number) {
  const rect = board.value.getBoundingClientRect()
  zoomAt(scale.value * factor, rect.width / 2, rect.height / 2)
}
function onWheel(event: WheelEvent) {
  event.preventDefault()
  const rect = board.value.getBoundingClientRect()
  const pointerX = event.clientX - rect.left
  const pointerY = event.clientY - rect.top
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1
  let dx = event.deltaX * unit
  let dy = event.deltaY * unit
  if (event.ctrlKey || event.metaKey) {
    const zoomDelta = Math.max(-25, Math.min(25, dy))
    zoomAt(scale.value * Math.exp(-zoomDelta * 0.006), pointerX, pointerY)
    return
  }
  if (event.shiftKey && !dx) {
    dx = dy
    dy = 0
  }
  const horizontalFactor = Math.abs(dx) >= 50 ? 0.7 : 1
  panX.value -= dx * horizontalFactor
  panY.value -= dy * 1.15
}
onMounted(() =>
  board.value?.addEventListener(`wheel`, onWheel, {
    passive: false,
  }),
)
onBeforeUnmount(() => board.value?.removeEventListener(`wheel`, onWheel))
const flowTabs = computed<{ id: string; name: string }[]>(() =>
  isKitDesign(protoSettings.design)
    ? [
        {
          id: `concept`,
          name: KIT_DESIGN_TITLES[protoSettings.design],
        },
      ]
    : FLOW_BOARD_FLOW_TABS,
)
const layout = computed(() => {
  const positions = new Map<string, Point>()
  const heads: FlowHead[] = []
  let top = 0
  let isFirst = true
  for (const tab of flowTabs.value) {
    const screens = visibleScreens.value.filter((screen) => screen.flow === tab.id)
    if (!screens.length) continue
    if (!isFirst) top += FLOW_GAP
    const line = isFirst ? null : top - FLOW_GAP + FLOW_LINE_OFFSET
    isFirst = false
    heads.push({
      id: tab.id,
      name: tab.name,
      x: 0,
      y: top,
      count: screens.length,
      line: line,
    })
    const rows = [...new Set(screens.map((screen) => screen.y))].sort((a, b) => a - b)
    const rowsTop = top + FLOW_HEADER_HEIGHT
    for (const screen of screens)
      positions.set(screen.id, {
        x: (screen.x / 520) * COLUMN_WIDTH,
        y: rowsTop + rows.indexOf(screen.y) * ROW_HEIGHT,
      })
    top = rowsTop + rows.length * ROW_HEIGHT - FLOW_BOTTOM_TRIM
  }
  const xs = [...positions.values()].map((position) => position.x)
  return {
    pos: positions,
    heads: heads,
    width: (xs.length ? Math.max(...xs) : 0) + PHONE_WIDTH,
    height: top,
  }
})
const positionOf = (id: string): Point =>
  layout.value.pos.get(id) ?? {
    x: 0,
    y: 0,
  }
/** Box of a screen on the board (title + phone). */
const boxOf = (id: string): Box => {
  const { x, y } = positionOf(id)
  return { l: x, t: y, r: x + PHONE_WIDTH, b: y + NODE_TITLE_HEIGHT + PHONE_HEIGHT }
}
let labelContext: CanvasRenderingContext2D | null = null
/** Width of a flow arrow label as drawn (.elabel: 17px Open Sans, 600 with the "Flow arrows" board option). */
function measureLabel(text: string): number {
  labelContext ??= document.createElement('canvas').getContext('2d')
  if (!labelContext) return text.length * 9
  labelContext.font = `${isOptionOn('board-flow-arrows') ? 600 : 400} 17px "Open Sans", system-ui, sans-serif`
  return labelContext.measureText(text).width
}
/* Board option "Ground": the dot grid moves with the board's pan / zoom, and doubles / halves with the zoom
   so the dots stay 16-40px apart on screen. */
const dotGridStyle = computed(() => {
  if (!isOptionOn('board-ground')) return undefined
  let step = 32 * scale.value
  while (step < 16) step *= 2
  while (step > 40) step /= 2
  return {
    backgroundSize: `${step.toFixed(2)}px ${step.toFixed(2)}px`,
    backgroundPosition: `${((panX.value % step) - step / 2).toFixed(2)}px ${((panY.value % step) - step / 2).toFixed(2)}px`,
  }
})
const edges = computed<EdgeLayout[]>(() => {
  let layout = flowBoardEdges
    .map((edge): EdgeLayout | null => {
      if (!visibleIds.value.has(edge.from) || !visibleIds.value.has(edge.to)) return null
      const fromScreen = findFlowBoardScreen(edge.from)
      const toScreen = findFlowBoardScreen(edge.to)
      if (!fromScreen || !toScreen || fromScreen.flow !== toScreen.flow) return null
      const fromPos = positionOf(fromScreen.id)
      const toPos = positionOf(toScreen.id)
      const startX = fromPos.x + PHONE_WIDTH
      const startY = fromPos.y + NODE_TITLE_HEIGHT + PHONE_HEIGHT / 2
      const endX = toPos.x
      const endY = toPos.y + NODE_TITLE_HEIGHT + PHONE_HEIGHT / 2
      const bend = Math.max(80, Math.abs(endX - startX) * 0.4)
      const backwards = endX < startX
      const control1X = startX + (backwards ? -bend : bend)
      const control2X = endX - (backwards ? -bend : bend)
      return {
        key: `${edge.from}-${edge.to}`,
        label: edge.label,
        from: boxOf(fromScreen.id),
        to: boxOf(toScreen.id),
        d: `M${startX},${startY} C${control1X},${startY} ${control2X},${endY} ${endX},${endY}`,
        samples: bezierPath(startX, startY, control1X, startY, control2X, endY, endX, endY),
        labelX: (startX + endX) / 2,
        labelY: (startY + endY) / 2,
      }
    })
    .filter((edge): edge is EdgeLayout => edge !== null)
  const boxes = visibleScreens.value.map((screen) => boxOf(screen.id))
  if (isOptionOn('board-route-arrows-around-screens')) layout = routeAroundScreens(layout, boxes)
  if (isOptionOn('board-arrow-labels-avoid-overlap')) layout = placeLabels(layout, boxes, measureLabel)
  return layout
})
const canvasSize = computed(() => ({
  maxX: layout.value.width + 400,
  maxY: layout.value.height + 400,
}))
const showKit = computed(() => protoSettings.design !== `current`)
function openScreen(id: string) {}
function fit() {
  if (!visibleScreens.value.length || !board.value) return
  const top = -160
  const right = layout.value.width + 80
  const bottom = Math.min(layout.value.height, 4200) + 80
  const rect = board.value.getBoundingClientRect()
  const fitScale = Math.min(rect.width / (right - -80), rect.height / (bottom - top), 1)
  scale.value = Math.max(0.1, fitScale)
  panX.value = (rect.width - (right - -80) * scale.value) / 2 - -80 * scale.value
  panY.value = (rect.height - (bottom - top) * scale.value) / 2 - top * scale.value
}
watch(
  () => [protoSettings.flow, protoSettings.design],
  () => requestAnimationFrame(fit),
)
onMounted(() => requestAnimationFrame(fit))
defineExpose({
  fit: fit,
})
</script>

<template>
  <div ref="board" class="board" :style="dotGridStyle" @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp" @pointercancel="onPointerUp">
    <div class="board__canvas" :style="{ transform: `translate(${panX}px, ${panY}px) scale(${scale})` }">
      <template v-if="showKit">
        <div class="kithead" :style="{ left: `-6500px`, top: `0px` }">
          <span class="kithead__over">{{ KIT_DESIGN_TITLES[protoSettings.design] ?? `Design system` }}</span>
          <span class="kithead__name">Components and tokens</span>
        </div>
        <div
          class="kitbody"
          :style="{ left: `-6500px`, top: `${FLOW_HEADER_HEIGHT}px`, transform: `scale(1.6)`, transformOrigin: `0 0` }"
        >
          <KitPanel />
        </div>
        <div class="vline" :style="{ left: `-1200px`, height: `${layout.height + 400}px` }"></div>
      </template>
      <svg class="board__edges" :width="canvasSize.maxX" :height="canvasSize.maxY">
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" fill="#8b93a1"></path>
          </marker>
        </defs>
        <g v-for="edge in edges" :key="edge.key">
          <path :d="edge.d" fill="none" stroke="#8b93a1" stroke-width="2.5" marker-end="url(#arrow)"></path>
          <foreignObject :x="edge.labelX - 90" :y="edge.labelY - 28" width="180" height="36">
            <div class="elabel">{{ edge.label }}</div>
          </foreignObject>
        </g>
      </svg>
      <template v-for="head in layout.heads" :key="head.id">
        <div
          v-if="!(head.line === null)"
          class="hline"
          :style="{ top: `${head.line}px`, width: `${layout.width + 400}px` }"
        ></div>
        <div class="flowhead" :style="{ left: `${head.x}px`, top: `${head.y}px` }">
          <span class="flowhead__name">{{ head.name }}</span>
          <span class="flowhead__count">{{ head.count }} screens</span>
        </div>
      </template>
      <div
        v-for="screen in visibleScreens"
        :key="screen.id"
        class="node"
        :data-node="screen.id"
        :style="{ left: `${positionOf(screen.id).x}px`, top: `${positionOf(screen.id).y}px` }"
      >
        <div class="node__title" :data-node="screen.id">
          <span class="node__name" :data-node="screen.id">{{ screen.title }}</span>
        </div>
        <div class="node__phone" :data-node="screen.id">
          <PhoneFrame>
            <component
              :is="resolveFlowBoardScreenView(screen, protoSettings.design).component"
              :key="protoSettings.design"
              v-bind="resolveFlowBoardScreenView(screen, protoSettings.design).props"
            />
          </PhoneFrame>
        </div>
      </div>
    </div>
    <div class="hud">
      <button type="button" @click="zoomBy(1.25)">+</button>
      <button type="button" @click="zoomBy(0.8)">−</button>
      <button type="button" @click="fit">Fit</button>
    </div>
  </div>
</template>

<style scoped>
.board {
  -webkit-user-select: none;
  user-select: none;
  cursor: grab;
  touch-action: none;
  background: #202226;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  position: fixed;
  inset: 0;
  overflow: hidden;
}
.board:active {
  cursor: grabbing;
}
.board__canvas {
  transform-origin: 0 0;
  position: absolute;
  top: 0;
  left: 0;
}
.board__edges {
  pointer-events: none;
  position: absolute;
  top: 0;
  left: 0;
  overflow: visible;
}
.elabel {
  color: #cdd2da;
  text-align: center;
  justify-content: center;
  align-items: center;
  height: 36px;
  font-family:
    Open Sans,
    system-ui,
    sans-serif;
  font-size: 17px;
  display: flex;
}
.node {
  position: absolute;
}
.node__title {
  box-sizing: border-box;
  flex-direction: column;
  justify-content: flex-end;
  gap: 6px;
  width: 390px;
  height: 76px;
  padding: 0 8px 16px;
  display: flex;
}
.node__name {
  letter-spacing: -0.01em;
  color: #f1f3f6;
  text-wrap: balance;
  font-size: 24px;
  font-weight: 650;
  line-height: 28px;
}
.node__phone {
  cursor: pointer;
}
.hud {
  gap: 6px;
  display: flex;
  position: fixed;
  bottom: 20px;
  right: 20px;
}
.hud button {
  color: #e7e9ee;
  cursor: pointer;
  background: #2b2d31;
  border: 1px solid #3a3d44;
  border-radius: 8px;
  width: 40px;
  height: 40px;
  font-size: 16px;
}
.flowhead {
  pointer-events: none;
  flex-direction: column;
  gap: 18px;
  display: flex;
  position: absolute;
}
.flowhead__name {
  letter-spacing: -0.035em;
  color: #f1f3f6;
  white-space: nowrap;
  font-size: 200px;
  font-weight: 800;
  line-height: 200px;
}
.flowhead__count {
  color: #7d8593;
  font-size: 34px;
  font-weight: 600;
  line-height: 40px;
}
.hline {
  pointer-events: none;
  border-top: 16px solid #3a3e46;
  height: 0;
  position: absolute;
  left: -200px;
}
.vline {
  pointer-events: none;
  border-left: 16px solid #3a3e46;
  width: 0;
  position: absolute;
  top: -200px;
}
.kithead {
  pointer-events: none;
  flex-direction: column;
  gap: 18px;
  display: flex;
  position: absolute;
}
.kithead__over {
  color: #7d8593;
  font-size: 34px;
  font-weight: 600;
  line-height: 40px;
}
.kithead__name {
  letter-spacing: -0.035em;
  color: #f1f3f6;
  white-space: nowrap;
  font-size: 200px;
  font-weight: 800;
  line-height: 200px;
}
.kitbody {
  position: absolute;
}
</style>
