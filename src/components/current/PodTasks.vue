<script setup lang="ts">
import AppIcon from '@/components/current/AppIcon.vue'
import StatusBarD from '@/components/current/StatusBarD.vue'
import IconD from '@/components/current/IconD.vue'
import StreetPhoto from '@/components/current/StreetPhoto.vue'

interface PodTask {
  icon: string
  label: string
}

withDefaults(
  defineProps<{
    done?: number
  }>(),
  {
    done: 0,
  },
)
const tasks: PodTask[] = [
  {
    icon: `photo`,
    label: `Proof Of Delivery
Or Visit Photo`,
  },
  {
    icon: `note`,
    label: `Driver or Field Tech
Note`,
  },
  {
    icon: `signature`,
    label: `Signature`,
  },
]
</script>

<template>
  <div class="scr">
    <div class="photo">
      <StreetPhoto />
      <div class="photo__shade"></div>
      <StatusBarD dark />
      <button class="rnd rnd--tl" type="button">
        <IconD name="back" :size="22" />
      </button>
      <button class="rnd rnd--tr" type="button">
        <IconD name="map" :size="20" />
      </button>
      <span class="count">1/15</span>
      <div class="dest">
        <h1>Destination 1/5</h1>
        <p>222 E 34th St, New York, NY 10016, USA</p>
      </div>
    </div>
    <div class="sheet">
      <div class="cust"><div class="cust__row"><span>First Name</span><b>Joe</b></div><div class="cust__row"><span>Last Name</span><b>Hart</b></div><div class="cust__row"><span>Receipt ID</span><b>92638AC2</b></div></div><p class="section">Delivery</p><button class="unload" type="button">Unload Items</button>
      <p class="mand">Mandatory Tasks ({{ done }}/3)<i>*</i></p>
      <div class="tasks">
        <div v-for="(task, index) in tasks" :key="index" class="task" :class="{ 'task--done': index < done }">
          <AppIcon :name="task.icon" :size="26" class="task__ic" />
          <span class="task__label">{{ task.label }}</span>
          <template v-if="index < done">
            <span class="task__n">1</span>
            <AppIcon name="add" :size="25" class="task__plus" />
            <AppIcon name="check" :size="25" class="task__check" />
          </template>
          <AppIcon v-else name="add" :size="25" class="task__add" />
        </div>
      </div>
    </div>
    <footer class="foot">
      <button class="foot__btn" type="button"><IconD name="x-circle" :size="18" />Unable to Complete</button>
      <button class="foot__btn foot__btn--done" :class="{ 'foot__btn--ready': done >= 3 }" type="button"><IconD name="check" :size="16" :stroke="2.4" />Done</button>
    </footer>
  </div>
</template>

<style scoped>
.scr {
  background: var(--surface);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.photo {
  flex: none;
  height: 300px;
  position: relative;
}
.photo__shade {
  background: linear-gradient(#00000038 0 44px, #0000 110px 70%, #0000008c);
  position: absolute;
  inset: 0;
}
.rnd {
  z-index: 20;
  color: #fff;
  cursor: pointer;
  background: #464e56b8;
  border: none;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 38px;
  height: 38px;
  display: inline-flex;
  position: absolute;
  top: 40px;
}
.rnd--tl {
  left: 14px;
}
.rnd--tr {
  right: 14px;
}
.count {
  z-index: 20;
  color: #333;
  background: #ffffffe0;
  border-radius: 6px;
  padding: 3px 9px;
  font-size: 13px;
  font-weight: 600;
  position: absolute;
  bottom: 56px;
  left: 16px;
}
.dest {
  z-index: 20;
  color: #fff;
  position: absolute;
  bottom: 14px;
  left: 16px;
  right: 16px;
}
.dest h1 {
  margin: 0;
  font-size: 21px;
  font-weight: 600;
}
.dest p {
  opacity: 0.92;
  margin: 2px 0 0;
  font-size: 13px;
}
.sheet {
  background: var(--surface);
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}
.cust {
  padding: 14px 16px 10px;
}
.cust__row {
  justify-content: space-between;
  padding: 5px 0;
  font-size: 14px;
  display: flex;
}
.cust__row span {
  color: var(--ink-2);
}
.cust__row b {
  color: var(--ink-1);
  font-weight: 400;
}
.section {
  border-top: 1px solid var(--line);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink-2);
  margin: 2px 0 10px;
  padding: 8px 16px 0;
  font-size: 12px;
  font-weight: 600;
}
.unload {
  background: var(--cta);
  width: calc(100% - 32px);
  height: 44px;
  color: var(--cta-ink);
  font-family: var(--font);
  cursor: pointer;
  border: none;
  border-radius: 4px;
  margin: 0 16px;
  font-size: 15px;
  font-weight: 700;
  display: block;
}
.mand {
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--ink-2);
  margin: 18px 0 2px;
  padding: 0 16px;
  font-size: 12px;
  font-weight: 600;
}
.mand i {
  color: var(--danger);
  font-style: normal;
}
.tasks {
  border-top: 1px solid var(--line);
}
.task {
  border-bottom: 1px solid var(--line);
  align-items: center;
  gap: 20px;
  min-height: 56px;
  padding: 6px 16px;
  display: flex;
}
.task__label {
  white-space: pre-line;
  color: #515151;
  flex: 1;
  font-size: 18px;
  line-height: 22px;
}
.task__n {
  color: #515151;
  font-size: 18px;
}
.task__plus {
  margin-right: -6px;
}
.task__add {
  margin-right: 10px;
}
.foot {
  border-top: 1px solid var(--line);
  flex: none;
  display: flex;
}
.foot__btn {
  background: var(--surface);
  height: 56px;
  font-family: var(--font);
  color: var(--ink-2);
  cursor: pointer;
  border: none;
  flex: 1;
  justify-content: center;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  display: flex;
}
.foot__btn--done {
  border-left: 1px solid var(--line);
  color: var(--ink-3);
}
.foot__btn--ready {
  background: var(--cta);
  color: #fff;
  border-left: none;
}
</style>
