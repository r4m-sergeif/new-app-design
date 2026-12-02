<script setup lang="ts">
import AppIcon from '@/components/current/AppIcon.vue'
import StatusBarD from '@/components/current/StatusBarD.vue'
</script>

<template>
  <div class="scr">
    <StatusBarD />
    <AppIcon name="back" :size="26" class="back" color="#515151" />
    <h1 class="title">Delivery Signature Name</h1><div class="field"><span class="field__label">Recipient Name</span><span class="field__val">Joe Hart<i class="caret"></i></span></div><div class="spacer"></div><button class="cta" type="button">Set Name</button>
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
.field {
  border-bottom: 1px solid #00000040;
  margin: 40px 20px 0;
  padding-bottom: 8px;
}
.field__label {
  color: #00000080;
  margin-bottom: 6px;
  font-size: 12px;
  display: block;
}
.field__val {
  color: #000000de;
  font-size: 17px;
}
.caret {
  vertical-align: -3px;
  background: #2e48b1;
  width: 1.5px;
  height: 18px;
  margin-left: 1px;
  animation: 1s step-end infinite blink;
  display: inline-block;
}
.spacer {
  flex: 1;
}
.cta {
  color: #fff;
  height: 70px;
  font-family: var(--font);
  letter-spacing: 0.02em;
  cursor: pointer;
  background: #80bf00;
  border: none;
  font-size: 18px;
  font-weight: 700;
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
