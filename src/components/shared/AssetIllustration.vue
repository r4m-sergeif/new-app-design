<script setup lang="ts">
withDefaults(
  defineProps<{
    kind?: string
    number?: string | number
  }>(),
  {
    number: ``,
  },
)
</script>

<template>
  <svg class="illustration" viewBox="0 0 340 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <defs><linearGradient id="ill-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"></stop><stop offset="1" stop-color="#e7ebf3"></stop></linearGradient><linearGradient id="ill-box" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3550c4"></stop><stop offset="1" stop-color="#2a3f9e"></stop></linearGradient></defs><ellipse cx="170" cy="138" rx="150" ry="7" fill="rgb(22 27 42 / 10%)"></ellipse>
    <template v-if="kind === `trailer`">
      <rect
        x="28"
        y="24"
        width="270"
        height="92"
        rx="6"
        fill="url(#ill-side)"
        stroke="#cdd5e1"
        stroke-width="1.5"
      ></rect>
      <path v-for="stripe in 11" :key="stripe" :d="`M${28 + stripe * 22.5} 28v84`" stroke="#e1e6ef" stroke-width="1.5"></path>
      <rect x="28" y="96" width="270" height="8" fill="#80bf00"></rect>
      <text
        x="48"
        y="76"
        font-family="Open Sans, sans-serif"
        font-weight="800"
        font-size="26"
        letter-spacing="-0.5"
        fill="#2e48b1"
      >ROUTE4ME</text>
      <text
        x="276"
        y="50"
        text-anchor="end"
        font-family="ui-monospace, Menlo, monospace"
        font-size="12"
        font-weight="600"
        fill="#8d94a2"
      >{{ number }}</text>
      <rect x="292" y="28" width="4" height="84" rx="2" fill="#cdd5e1"></rect><path d="M70 116v14M64 130h12" stroke="#5e6573" stroke-width="4" stroke-linecap="round"></path><rect x="214" y="114" width="70" height="8" rx="3" fill="#3c4250"></rect><circle cx="232" cy="128" r="12" fill="#262626"></circle><circle cx="232" cy="128" r="5" fill="#a2abc0"></circle><circle cx="262" cy="128" r="12" fill="#262626"></circle><circle cx="262" cy="128" r="5" fill="#a2abc0"></circle>
    </template>
    <template v-else>
      <rect x="54" y="30" width="232" height="98" rx="4" fill="url(#ill-box)"></rect>
      <path
        v-for="stripe in 15"
        :key="stripe"
        :d="`M${54 + stripe * 14.5} 36v86`"
        stroke="rgb(255 255 255 / 14%)"
        stroke-width="3"
      ></path>
      <rect x="54" y="30" width="232" height="8" fill="rgb(0 0 0 / 14%)"></rect>
      <rect x="54" y="120" width="232" height="8" fill="rgb(0 0 0 / 18%)"></rect>
      <rect x="64" y="52" width="94" height="30" rx="4" fill="#ffffff"></rect>
      <text x="72" y="73" font-family="Open Sans, sans-serif" font-weight="800" font-size="17" fill="#2e48b1">R4M</text>
      <text
        x="112"
        y="73"
        font-family="ui-monospace, Menlo, monospace"
        font-size="12"
        font-weight="600"
        fill="#262626"
      >{{ number }}</text>
      <rect x="54" y="30" width="10" height="10" fill="#80bf00"></rect>
      <rect x="276" y="30" width="10" height="10" fill="#80bf00"></rect>
    </template>
  </svg>
</template>

<style scoped>
.illustration {
  width: 100%;
  height: 100%;
  display: block;
}
</style>
