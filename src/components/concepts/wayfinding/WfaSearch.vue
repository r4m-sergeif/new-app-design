<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'
import { demoDestinations } from '@/modules/data/demo-route'
import WfaFrame from '@/components/concepts/wayfinding/WfaFrame.vue'
import WfaKeys from '@/components/concepts/wayfinding/WfaKeys.vue'

defineProps<{
  state?: string
}>()
const matches = demoDestinations
  .map((destination, index) => ({
    ...destination,
    i: index,
  }))
  .filter((destination) => destination.street.includes(`Ave`))
const statusLabel = (index: number) => (index < 3 ? `Done` : index === 3 ? `Now` : `Later`)
</script>

<template>
  <WfaFrame crumb="Route 0001 · Search" time="10:12">
    <section class="wfa-body">
      <h1 class="wfa-verb wfa-verb--mid">Find a destination.</h1>
      <div class="wfa-field wfa-field--focus">
        <div class="wfa-field__box">
          <Icon name="search" :size="20" />
          <span v-if="state === `idle`" class="ph">Address, order, name or phone</span>
          <span v-else>{{ state === `results` ? `Ave` : `azzzq` }}</span>
          <button v-if="!(state === `idle`)" class="wfa-field__icon" type="button" aria-label="Clear query">
            <Icon name="close" :size="18" />
          </button>
        </div>
      </div>
    </section>
    <template v-if="state === `idle`">
      <div class="wfa-body wfa-body--tight">
        <p class="wfa-line">Searches all 15 destinations by alias, address, order, contact or any other destination detail.</p>
      </div>
      <WfaKeys action="Search" />
    </template>
    <template v-else-if="state === `results`">
      <div class="wfa-body wfa-body--tight">
        <p class="wfa-line"><b>{{ matches.length }} destinations match</b> · tap one to go there</p>
      </div>
      <section class="ws-list">
        <button v-for="match in matches" :key="match.id" class="ws-hit" type="button">
          <span class="ws-hit__t">
            <b>{{ match.street.replace(`Ave`, ``) }}<mark>Ave</mark></b>
            <small>{{ match.customer }}</small>
          </span>
          <span
            class="wfa-chip"
            :class="{ 'wfa-chip--pin': statusLabel(match.i) === `Now`, 'wfa-chip--go': statusLabel(match.i) === `Done` }"
          >{{ statusLabel(match.i) }}</span>
        </button>
      </section>
    </template>
    <section v-else class="wfa-body">
      <div class="ws-empty">
        <Icon name="search" :size="32" />
        <b>No destination matches “azzzq”.</b>
        <span>Try an alias, address, order number, contact name or phone.</span>
      </div>
      <button class="wfa-btn wfa-btn--ghost ws-clear" type="button">Clear search</button>
    </section>
  </WfaFrame>
</template>

<style scoped>
.ws-list {
  margin: 8px var(--w-g) 0;
  border-top: 1px solid var(--w-line);
  flex-direction: column;
  display: flex;
}
.ws-hit {
  border: none;
  border-bottom: 1px solid var(--w-line);
  text-align: left;
  min-height: 68px;
  color: var(--w-ink);
  cursor: pointer;
  background: 0 0;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  display: flex;
}
.ws-hit__t {
  flex-direction: column;
  flex: 1;
  gap: 2px;
  min-width: 0;
  display: flex;
}
.ws-hit__t b {
  font-size: 17px;
  line-height: 24px;
}
.ws-hit__t mark {
  background: color-mix(in srgb, var(--w-go) 35%, transparent);
  color: inherit;
  border-radius: 4px;
}
.ws-hit__t small {
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--w-ink-2);
  font-size: 13px;
  overflow: hidden;
}
.ws-empty {
  background: var(--w-paper-2);
  color: var(--w-ink-2);
  border-radius: 20px;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  margin-top: 32px;
  padding: 24px;
  font-size: 15px;
  line-height: 22px;
  display: flex;
}
.ws-empty :deep(svg) {
  color: var(--w-ink-3);
}
.ws-empty b {
  color: var(--w-ink);
  font-size: 20px;
  line-height: 28px;
}
.ws-clear {
  margin-top: 16px;
}
</style>
