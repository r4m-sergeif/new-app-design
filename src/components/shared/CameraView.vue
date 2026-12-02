<script setup lang="ts">
import Barcode from '@/components/shared/Barcode.vue'
import ScanFrame from '@/components/shared/ScanFrame.vue'
import { protoSettings } from '@/modules/proto/board-screens'
import z_ from '@/assets/img/z_.jpg'

withDefaults(
  defineProps<{
    code?: string
    state?: string
    light?: boolean
    compact?: boolean
  }>(),
  {
    state: `scanning`,
    light: false,
    compact: false,
  },
)
defineEmits<{ tap: [] }>()
</script>

<template>
  <div
    class="camera"
    :class="[`camera--${state}`, { 'camera--light': light, 'camera--compact': compact }]"
    @click="state === `scanning` && $emit(`tap`)"
  >
    <img v-if="protoSettings.design === `next`" class="camera__photo" :src="z_" alt="" draggable="false" />
    <div v-else class="camera__scene">
      <span v-for="slat in 7" :key="slat" class="camera__slat" :style="{ left: `${(slat - 1) * 16 + 2}%` }"></span>
      <span class="camera__floor"></span>
    </div>
    <div class="camera__glow"></div>
    <div class="camera__target">
      <div v-if="!(protoSettings.design === `next`)" class="camera__label">
        <Barcode :code="code" :width="164" :height="54" />
        <span class="camera__code">{{ code }}</span>
      </div>
      <ScanFrame
        class="camera__frame"
        :state="state"
        :width="state === `scanning` ? 252 : 200"
        :height="state === `scanning` ? 168 : 120"
      />
    </div>
    <slot />
  </div>
</template>

<style scoped>
.camera {
  background: var(--c-nav-bg);
  cursor: pointer;
  position: absolute;
  inset: 0;
  overflow: hidden;
}
.camera--matched,
.camera--problem {
  cursor: default;
}
.camera__scene {
  background: radial-gradient(
    120% 70% at 50% 38%,
    color-mix(in srgb, var(--c-nav-bg), #fff 16%) 0%,
    var(--c-nav-bg) 46%,
    color-mix(in srgb, var(--c-nav-bg), #000 45%) 100%
  );
  transition: filter 0.3s;
  position: absolute;
  inset: 0;
}
.camera--light .camera__scene {
  filter: brightness(1.45) saturate(0.9);
}
.camera__slat {
  background: linear-gradient(#0000, #ffffff17 30%, #ffffff0a);
  width: 1px;
  position: absolute;
  top: 0;
  bottom: 34%;
}
.camera__floor {
  background:
    repeating-linear-gradient(90deg, #ffffff0a 0 2px, transparent 2px 60px),
    linear-gradient(color-mix(in srgb, var(--c-nav-bg), #000 20%), color-mix(in srgb, var(--c-nav-bg), #000 55%));
  transform-origin: bottom;
  height: 36%;
  position: absolute;
  bottom: 0;
  left: -10%;
  right: -10%;
  transform: perspective(300px) rotateX(38deg);
}
.camera__glow {
  opacity: 0;
  pointer-events: none;
  background: radial-gradient(50% 40% at 50% 34%, #fffae166, #0000 70%);
  transition: opacity 0.3s;
  position: absolute;
  inset: 0;
}
.camera--light .camera__glow {
  opacity: 1;
}
.camera__photo {
  width: 560px;
  max-width: none;
  transition:
    top 0.32s cubic-bezier(0.2, 0.8, 0.2, 1),
    filter 0.3s;
  position: absolute;
  top: -182px;
  left: -61px;
}
.camera--compact .camera__photo {
  top: -234px;
}
.camera--light .camera__photo {
  filter: brightness(1.15);
}
.camera__target {
  justify-content: center;
  align-items: center;
  transition: top 0.32s cubic-bezier(0.2, 0.8, 0.2, 1);
  display: flex;
  position: absolute;
  top: 262px;
  left: 50%;
  transform: translate(-50%, -50%);
}
.camera--compact .camera__target {
  top: 210px;
}
.camera__label {
  background: #f7f6f1;
  border-radius: 10px;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 18px 10px;
  transition:
    opacity 0.26s,
    filter 0.26s,
    transform 0.26s;
  display: flex;
  transform: rotate(-2.5deg);
  box-shadow: 0 14px 30px #00000073;
}
.camera--matched .camera__label,
.camera--problem .camera__label {
  opacity: 0.28;
  filter: blur(2px);
  transform: rotate(-2.5deg) scale(0.86);
}
.camera__code {
  letter-spacing: 0.12em;
  color: #222;
  font-family:
    ui-monospace,
    SF Mono,
    Menlo,
    monospace;
  font-size: 13px;
  font-weight: 600;
}
.camera__frame {
  position: absolute;
}
</style>
