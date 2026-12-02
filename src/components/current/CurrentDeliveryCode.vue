<script setup lang="ts">
import { ref } from 'vue'
import AppIcon from '@/components/current/AppIcon.vue'
import StatusBarD from '@/components/current/StatusBarD.vue'

interface DeliveryCode {
  name: string
  desc: string
}

const deliveryCodes: DeliveryCode[] = [
  {
    name: `FDR`,
    desc: `Delivered to the front door`,
  },
  {
    name: `BDR`,
    desc: `Delivered to the back door`,
  },
  {
    name: `SDR`,
    desc: `Delivered to the side door`,
  },
  {
    name: `LBX`,
    desc: `Delivered to the lockbox`,
  },
  {
    name: `EAR`,
    desc: `8:30 release`,
  },
  {
    name: `OTH`,
    desc: `Other`,
  },
]
const selectedCode = ref<string>(`FDR`)
</script>

<template>
  <div class="scr">
    <StatusBarD />
    <AppIcon name="back" :size="26" class="back" color="#515151" />
    <h1 class="title">Set Delivery Code</h1>
    <div class="group">
      <label v-for="code in deliveryCodes" :key="code.name" class="row" @click="selectedCode = code.name">
        <span class="radio" :class="{ 'radio--on': selectedCode === code.name }"></span>
        <span class="row__txt">
          <b>{{ code.name }}</b>
          <small>{{ code.desc }}</small>
        </span>
      </label>
    </div>
    <div class="spacer"></div>
    <button class="cta" type="button">Set Delivery Code</button>
  </div>
</template>

<style scoped>
.scr {
  background: #fff;
  flex-direction: column;
  padding-top: 28px;
  display: flex;
  position: absolute;
  inset: 0;
}
.back {
  margin: 20px 0 0 24px;
}
.title {
  color: #000000de;
  margin: 16px 24px 0 16px;
  font-size: 22px;
  font-weight: 300;
}
.group {
  flex-direction: column;
  gap: 10px;
  margin: 42px 24px 0;
  display: flex;
}
.row {
  cursor: pointer;
  align-items: center;
  gap: 20px;
  padding: 8px 0;
  display: flex;
}
.radio {
  border: 2px solid #757575;
  border-radius: 50%;
  flex: none;
  width: 20px;
  height: 20px;
}
.radio--on {
  background: radial-gradient(circle, #45659e 0 5px, #0000 6px);
  border-color: #45659e;
}
.row__txt b {
  color: #212121;
  font-size: 18px;
  font-weight: 700;
  display: block;
}
.row__txt small {
  color: #757575;
  font-size: 12px;
}
.spacer {
  flex: 1;
}
.cta {
  color: #fff;
  height: 70px;
  font-family: var(--font);
  cursor: pointer;
  background: #80bf00;
  border: none;
  font-size: 18px;
  font-weight: 700;
}
</style>
