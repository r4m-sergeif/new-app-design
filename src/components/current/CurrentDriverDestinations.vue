<script setup lang="ts">
import StatusBarD from '@/components/current/StatusBarD.vue'
import IconD from '@/components/current/IconD.vue'
import StreetPhoto from '@/components/current/StreetPhoto.vue'

interface DriverDestination {
  n: number
  name: string
  addr: string
}

const destinations: DriverDestination[] = [
  {
    n: 1,
    name: `Destination 1`,
    addr: `222 E 34th St, New York, NY 10016, USA`,
  },
  {
    n: 2,
    name: `Destination 2`,
    addr: `405 Lexington Ave, New York, NY 10174, USA`,
  },
]
</script>

<template>
  <div class="scr">
    <StatusBarD />
    <header class="bar">
      <div class="bar__t">
        <IconD name="chevron-down" :size="22" class="bar__chev" />
        <div>
          <b>New York Last Mile Route…</b>
          <small>Starting: Today, 9:00 AM</small>
        </div>
      </div>
      <IconD name="search" :size="22" class="bar__search" />
    </header>
    <div class="list">
      <div class="origin">
        <span class="origin__ic">
          <IconD name="home" :size="18" />
        </span>
        <div>
          <b>Origin</b>
          <small>20 W 34th St, New York, NY, USA</small>
        </div>
      </div>
      <div v-for="destination in destinations" :key="destination.n" class="card">
        <StreetPhoto />
        <div class="card__shade"></div>
        <span class="card__badge">
          <IconD name="check" :size="13" :stroke="3" />
        </span>
        <span class="card__more">
          <IconD name="more" :size="18" />
        </span>
        <span class="card__num">{{ destination.n }}</span>
        <div class="card__meta">
          <b>{{ destination.name }}</b>
          <small>{{ destination.addr }}</small>
        </div>
      </div>
    </div>
    <footer class="foot">
      <button class="nav" type="button"><IconD name="nav" :size="18" />Navigate</button>
      <span class="fbtn">
        <IconD name="map" :size="20" />
      </span>
      <span class="fbtn">
        <IconD name="more" :size="20" />
      </span>
    </footer>
  </div>
</template>

<style scoped>
.scr {
  background: #e9e9e9;
  flex-direction: column;
  padding-top: 28px;
  display: flex;
  position: absolute;
  inset: 0;
}
.bar {
  background: #fff;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  display: flex;
  box-shadow: 0 1px 3px #0000001a;
}
.bar__t {
  align-items: center;
  gap: 10px;
  min-width: 0;
  display: flex;
}
.bar__chev {
  color: var(--ink-2);
}
.bar__t b {
  color: var(--ink-1);
  font-size: 16px;
  font-weight: 600;
  display: block;
}
.bar__t small {
  color: var(--ink-2);
  font-size: 13px;
}
.bar__search {
  color: var(--ink-2);
}
.list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.origin {
  color: #fff;
  background: #2b2f34;
  align-items: center;
  gap: 14px;
  padding: 12px 16px;
  display: flex;
}
.origin__ic {
  display: inline-flex;
}
.origin b {
  font-size: 16px;
  font-weight: 600;
}
.origin small {
  opacity: 0.8;
  font-size: 13px;
  display: block;
}
.card {
  border-bottom: 2px solid #e9e9e9;
  height: 220px;
  position: relative;
  overflow: hidden;
}
.card__shade {
  background: linear-gradient(#00000026 0 60px, #0000 120px 55%, #0009);
  position: absolute;
  inset: 0;
}
.card__badge {
  color: #fff;
  background: #37be5f;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 24px;
  height: 24px;
  display: inline-flex;
  position: absolute;
  top: 12px;
  right: 46px;
}
.card__more {
  color: #fff;
  justify-content: center;
  align-items: center;
  width: 26px;
  height: 26px;
  display: inline-flex;
  position: absolute;
  top: 12px;
  right: 12px;
}
.card__num {
  color: #333;
  background: #ffffffe6;
  border-radius: 4px;
  justify-content: center;
  align-items: center;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  position: absolute;
  bottom: 58px;
  left: 14px;
}
.card__meta {
  color: #fff;
  position: absolute;
  bottom: 14px;
  left: 14px;
  right: 14px;
}
.card__meta b {
  font-size: 20px;
  font-weight: 600;
}
.card__meta small {
  opacity: 0.95;
  font-size: 13px;
  display: block;
}
.foot {
  background: #fff;
  flex: none;
  align-items: center;
  gap: 10px;
  padding: 10px 12px 28px;
  display: flex;
}
.nav {
  color: #fff;
  height: 48px;
  font-family: var(--font);
  cursor: pointer;
  background: #82bd23;
  border: none;
  border-radius: 4px;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 700;
  display: flex;
}
.fbtn {
  background: var(--surface-2);
  width: 48px;
  height: 48px;
  color: var(--ink-2);
  border-radius: 4px;
  justify-content: center;
  align-items: center;
  display: inline-flex;
}
</style>
