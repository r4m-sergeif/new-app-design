<script setup lang="ts">
import AppIcon from '@/components/current/AppIcon.vue'
import StatusBarD from '@/components/current/StatusBarD.vue'
</script>

<template>
  <div class="scr">
    <div class="bar">
      <StatusBarD dark />
      <AppIcon name="back" :size="24" color="#fff" class="bar__back" />
      <div class="bar__t">
        <b>JFK Airport</b>
        <small>Scan the package barcode</small>
      </div>
    </div>
    <div class="cam"><div class="frame"><span class="c c--tl"></span><span class="c c--tr"></span><span class="c c--bl"></span><span class="c c--br"></span><div class="label"><svg viewBox="0 0 160 54" width="170" height="58" class="bc"><g fill="#141414"><rect x="4" width="3" height="46"></rect><rect x="10" width="1.5" height="46"></rect><rect x="14" width="4" height="46"></rect><rect x="21" width="2" height="46"></rect><rect x="26" width="1.5" height="46"></rect><rect x="30" width="5" height="46"></rect><rect x="38" width="2" height="46"></rect><rect x="43" width="3" height="46"></rect><rect x="49" width="1.5" height="46"></rect><rect x="53" width="4" height="46"></rect><rect x="60" width="2" height="46"></rect><rect x="65" width="3" height="46"></rect><rect x="71" width="1.5" height="46"></rect><rect x="75" width="5" height="46"></rect><rect x="83" width="2" height="46"></rect><rect x="88" width="3" height="46"></rect><rect x="94" width="1.5" height="46"></rect><rect x="98" width="4" height="46"></rect><rect x="105" width="2" height="46"></rect><rect x="110" width="3" height="46"></rect><rect x="116" width="1.5" height="46"></rect><rect x="120" width="5" height="46"></rect><rect x="128" width="2" height="46"></rect><rect x="133" width="3" height="46"></rect><rect x="139" width="1.5" height="46"></rect><rect x="143" width="4" height="46"></rect><rect x="150" width="2" height="46"></rect></g><text x="80" y="53" text-anchor="middle" font-size="7" fill="#141414" font-family="Open Sans">BARCODE0001</text></svg></div><span class="scanline"></span></div></div><div class="code"><div class="code__field"><span class="code__label">Label Code</span><span class="code__val">BARCODE0001</span><svg width="18" height="18" viewBox="0 0 24 24" class="code__x"><path d="M12,22a10,10 0 1,0 0,-20a10,10 0 0,0 0,20ZM15,9l-6,6M9,9l6,6" fill="none" stroke="#9aa0a6" stroke-width="1.8" stroke-linecap="round"></path></svg></div></div><button class="cta" type="button">Finish Scan</button>
  </div>
</template>

<style scoped>
.scr {
  background: #fff;
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.bar {
  background: #45659e;
  flex: none;
  height: 78px;
  padding-top: 28px;
  position: relative;
}
.bar__back {
  position: absolute;
  top: 46px;
  left: 20px;
}
.bar__t {
  text-align: center;
  color: #fff;
}
.bar__t b {
  margin-top: 6px;
  font-size: 16px;
  font-weight: 600;
  display: block;
}
.bar__t small {
  opacity: 0.85;
  font-size: 12px;
}
.cam {
  background: #2a2e33;
  flex: 1;
  justify-content: center;
  align-items: center;
  display: flex;
  position: relative;
  overflow: hidden;
}
.frame {
  justify-content: center;
  align-items: center;
  width: 240px;
  height: 180px;
  display: flex;
  position: relative;
}
.c {
  border: 3px solid #fff;
  width: 26px;
  height: 26px;
  position: absolute;
}
.c--tl {
  border-bottom: none;
  border-right: none;
  top: 0;
  left: 0;
}
.c--tr {
  border-bottom: none;
  border-left: none;
  top: 0;
  right: 0;
}
.c--bl {
  border-top: none;
  border-right: none;
  bottom: 0;
  left: 0;
}
.c--br {
  border-top: none;
  border-left: none;
  bottom: 0;
  right: 0;
}
.label {
  background: #f4f1ea;
  border-radius: 4px;
  padding: 8px 10px;
}
.scanline {
  background: #ff3b30;
  height: 2px;
  animation: 1.4s ease-in-out infinite alternate sweep;
  position: absolute;
  left: 10px;
  right: 10px;
  box-shadow: 0 0 8px #ff3b30;
}
.code {
  background: #fff;
  flex: none;
  padding: 16px 0 6px;
}
.code__field {
  border: 1px solid #e2e2e2;
  border-radius: 6px;
  align-items: center;
  height: 60px;
  margin: 0 15px;
  padding: 0 15px 0 20px;
  display: flex;
  position: relative;
}
.code__label {
  color: #00000080;
  background: #fff;
  padding: 0 7px;
  font-size: 13px;
  position: absolute;
  top: -9px;
  left: 35px;
}
.code__val {
  color: #212121;
  flex: 1;
  font-size: 18px;
}
.code__x {
  flex: none;
}
.cta {
  color: #fff;
  height: 70px;
  font-family: var(--font);
  cursor: pointer;
  background: #80bf00;
  border: none;
  flex: none;
  font-size: 18px;
  font-weight: 700;
}
@keyframes sweep {
  0% {
    transform: translateY(-78px);
  }
  to {
    transform: translateY(78px);
  }
}
</style>
