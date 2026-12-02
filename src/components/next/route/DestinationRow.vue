<script setup lang="ts">
import { computed } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'
import { addMinutesToClockTime } from '@/modules/stores/driver-session'
import NumberBadge from '@/components/ui/NumberBadge.vue'
import type { Destination } from '@/modules/data/demo-route'

const props = withDefaults(
  defineProps<{
    destination?: Destination
    status?: string
    reason?: string
    last?: boolean
    late?: number
    extra?: string
  }>(),
  {
    status: `pending`,
    last: false,
    late: 0,
  },
)
const lateLabel = computed(() => (props.late > 0 && props.status === `pending` ? `+${props.late} min` : ``))
const eta = computed(() =>
  lateLabel.value ? addMinutesToClockTime(props.destination.eta, props.late) : props.destination.eta,
)
</script>

<template>
  <div v-if="designVariants.list === `board`" class="tt" :class="[{ 'tt--last': last }, `tt--${status}`]">
    <span class="tt__index">
      <Icon v-if="status === `completed`" name="check" :size="18" :stroke="3" />
      <Icon v-else-if="status === `failed`" name="close" :size="18" :stroke="3" />
    </span>
    <div class="tt__main">
      <span class="tt__street">{{ destination.street }}</span>
      <span class="tt__meta">
        <template v-if="status === `failed` && reason">{{ reason }}</template>
        <template v-else-if="status === `completed`">Delivered · {{ destination.customer }}</template>
        <template v-else>{{ destination.customer }} · {{ destination.pieces }} {{ destination.pieces === 1 ? `pc` : `pcs` }}</template>
      </span>
    </div>
    <div class="tt__aside">
      <span class="tt__eta">{{ eta.replace(/ (AM|PM)$/, ``) }}</span>
      <span v-if="lateLabel" class="late">{{ lateLabel }}</span>
      <span v-if="extra" class="extra">{{ extra }}</span>
      <span class="tt__window">{{ destination.window }}</span>
    </div>
  </div>
  <div v-else-if="designVariants.list === `ledger`" class="lg" :class="[{ 'lg--last': last }, `lg--${status}`]">
    <span class="lg__no">
      <Icon v-if="status === `completed`" name="check" :size="18" :stroke="3" />
      <Icon v-else-if="status === `failed`" name="close" :size="18" :stroke="3" />
    </span>
    <div class="lg__main">
      <span class="lg__street">{{ destination.street }}</span>
      <span class="lg__meta" :class="{ 'lg__meta--failed': status === `failed` }">
        <template v-if="status === `failed`">{{ reason || `Failed` }}</template>
        <template v-else>{{ destination.customer }}</template>
      </span>
    </div>
    <div class="lg__aside">
      <span class="lg__eta">{{ eta }}</span>
      <span v-if="lateLabel" class="late">{{ lateLabel }}</span>
      <span v-if="extra" class="extra">{{ extra }}</span>
      <span class="lg__window">{{ destination.window.replace(/ (AM|PM)/g, ``) }}</span>
    </div>
  </div>
  <div
    v-else-if="designVariants.list === `path`"
    class="pth"
    :class="[{ 'pth--last': last }, `pth--${status}`]"
  >
    <span class="pth__rail">
      <span class="pth__node">
        <Icon v-if="status === `completed`" name="check" :size="18" :stroke="3.2" />
        <Icon v-else-if="status === `failed`" name="close" :size="18" :stroke="3.2" />
      </span>
    </span>
    <div class="pth__main">
      <span class="pth__street">{{ destination.street }}</span>
      <span class="pth__meta" :class="{ 'pth__meta--failed': status === `failed` }">
        <template v-if="status === `failed`">{{ reason || `Failed` }}</template>
        <template v-else-if="status === `completed`">Delivered</template>
        <template v-else>{{ destination.customer }}</template>
      </span>
    </div>
    <span class="pth__eta">{{ eta }}<span v-if="lateLabel" class="late">{{ lateLabel }}</span><span v-if="extra" class="extra">{{ extra }}</span></span>
  </div>
  <div
    v-else-if="designVariants.list === `itinerary`"
    class="itin"
    :class="[{ 'itin--last': last }, `itin--${status}`]"
  >
    <span class="itin__node">
      <Icon v-if="status === `completed`" name="check" :size="14" :stroke="3" />
      <Icon v-else-if="status === `failed`" name="close" :size="14" :stroke="3" />
    </span>
    <div class="itin__main">
      <span class="itin__cap">{{ status === `pending` ? `Delivery · ${destination.pieces} pcs` : status === `completed` ? `Delivered` : `Failed` }}</span>
      <span class="itin__street">{{ destination.street }}</span>
      <span class="itin__meta" :class="{ 'itin__meta--failed': status === `failed` && reason }">{{ status === `failed` && reason ? reason : destination.customer }}</span>
    </div>
    <div class="itin__aside">
      <span class="itin__eta">{{ eta }}</span>
      <span v-if="lateLabel" class="late">{{ lateLabel }}</span>
      <span v-if="extra" class="extra">{{ extra }}</span>
      <span class="itin__window">{{ destination.window.replace(` AM`, ``).replace(` PM`, ``) }}</span>
    </div>
  </div>
  <div
    v-else
    class="row"
    :class="[{ 'row--circuit': designVariants.list === `timeline`, 'row--last': last }, `row--${status}`]"
  >
    <div class="row__gutter">
      <span v-if="designVariants.list === `timeline`" class="row__index">
        <Icon v-if="status === `completed`" name="check" :size="14" :stroke="2.6" />
        <Icon v-else-if="status === `failed`" name="close" :size="14" :stroke="2.6" />
      </span>
      <NumberBadge v-else value="" :status="status" />
    </div>
    <div class="row__main">
      <span class="row__street">{{ destination.street }}</span>
      <span class="row__meta">
        <template v-if="status === `failed` && reason">{{ reason }}</template>
        <template v-else>{{ designVariants.list === `timeline` ? destination.city : destination.customer }}</template>
      </span>
    </div>
    <div class="row__aside">
      <span class="row__eta">{{ eta }}</span>
      <span v-if="lateLabel" class="late">{{ lateLabel }}</span>
      <span v-if="extra" class="extra">{{ extra }}</span>
      <span class="row__window">{{ destination.window }}</span>
    </div>
  </div>
</template>

<style scoped>
.extra {
  color: var(--c-text-3);
  white-space: nowrap;
  align-self: flex-end;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
}
.late {
  background: var(--c-danger-soft);
  height: 20px;
  color: var(--c-danger);
  white-space: nowrap;
  border-radius: var(--r-xs);
  align-self: flex-end;
  align-items: center;
  padding: 0 6px;
  display: inline-flex;
  font-family: var(--ts-label-family);
  font-size: var(--ts-label-size);
  font-weight: var(--ts-label-weight);
  line-height: var(--ts-label-lh);
  letter-spacing: var(--ts-label-ls);
  text-transform: var(--ts-label-tt);
}
.row {
  border-bottom: 1px solid var(--c-line);
  align-items: center;
  gap: 12px;
  min-height: 64px;
  padding: 10px 16px;
  display: flex;
  position: relative;
}
.row--last {
  border-bottom: none;
}
.row__gutter {
  flex: none;
  justify-content: center;
  width: 28px;
  display: flex;
}
.row__main {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.row__street {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.row__meta {
  color: var(--c-text-2);
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.row__aside {
  flex-direction: column;
  flex: none;
  align-items: flex-end;
  display: flex;
}
.row__eta {
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.row__window {
  color: var(--c-text-3);
  font-variant-numeric: tabular-nums;
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
.row--completed .row__street,
.row--failed .row__street {
  color: var(--c-text-2);
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.row--failed .row__meta {
  color: var(--c-danger);
}
.row--circuit {
  min-height: 78px;
  padding: 14px var(--sp-gutter);
  border-bottom: none;
  align-items: flex-start;
  gap: 12px;
}
/* --mk: the size of the round marker on the rail (set by the list, 24px by default) */
.row--circuit .row__gutter {
  width: var(--mk, 24px);
}
.row--circuit:before {
  content: '';
  z-index: 1;
  top: calc(14px + (var(--ts-headline-lh) + var(--mk, 24px)) / 2);   /* the marker's bottom */
  bottom: -14px;
  left: calc(var(--sp-gutter) + var(--mk, 24px) / 2 - 1px);
  background: var(--c-line);
  border-radius: 1px;
  width: 2px;
  position: absolute;
}
.row--circuit.row--last:before {
  display: none;
}
.row__index {
  background: var(--c-primary-soft);
  width: var(--mk, 24px);
  height: var(--mk, 24px);
  margin-top: calc((var(--ts-headline-lh) - var(--mk, 24px)) / 2);
  font-size: 12px;
  font-weight: var(--fw-heavy);
  color: var(--c-primary);
  font-variant-numeric: tabular-nums;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  display: flex;
}
.row--circuit.row--completed .row__index {
  background: var(--c-success);
  color: #fff;
}
.row--circuit.row--failed .row__index {
  background: var(--c-danger-soft);
  color: var(--c-danger);
}
.row--circuit .row__main {
  padding-top: 0;
}
.row--circuit .row__street {
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.row--circuit .row__eta {
  color: var(--c-text-1);
  /* centred on the first line of the address (the row's centre line) */
  padding-top: calc((var(--ts-headline-lh) - var(--ts-body-strong-lh)) / 2);
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.itin {
  padding: 12px var(--sp-gutter);
  align-items: flex-start;
  gap: 14px;
  display: flex;
  position: relative;
}
.itin:before {
  content: '';
  z-index: 1;
  top: 50px;
  bottom: -22px;
  left: calc(var(--sp-gutter) + 13px);
  background: var(--c-line-strong);
  width: 2px;
  position: absolute;
}
.itin--last:before {
  display: none;
}
.itin--completed:before {
  background: var(--c-action);
}
.itin__node {
  border: 2px solid var(--c-text-1);
  background: var(--c-surface);
  width: 28px;
  height: 28px;
  font-size: 12px;
  font-weight: var(--fw-heavy);
  color: var(--c-text-1);
  font-variant-numeric: tabular-nums;
  border-radius: 50%;
  flex: none;
  justify-content: center;
  align-items: center;
  margin-top: 10px;
  display: flex;
  position: relative;
}
.itin--completed .itin__node {
  border-color: var(--c-action);
  background: var(--c-action);
  color: var(--c-on-action);
}
.itin--failed .itin__node {
  border-color: var(--c-danger);
  color: var(--c-danger);
}
.itin__main {
  flex-direction: column;
  flex: 1;
  min-width: 0;
  display: flex;
}
.itin__cap {
  font-size: var(--fs-caption);
  line-height: 16px;
  font-weight: var(--fw-strong);
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--c-text-3);
}
.itin__street {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  font-weight: var(--fw-strong);
}
.itin__meta {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.itin__meta--failed {
  color: var(--c-danger);
}
.itin--completed .itin__street,
.itin--failed .itin__street {
  color: var(--c-text-2);
}
.itin__aside {
  flex-direction: column;
  flex: none;
  align-items: flex-end;
  padding-top: 16px;
  display: flex;
}
.itin__eta {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  font-weight: var(--fw-heavy);
  font-variant-numeric: tabular-nums;
}
.itin__window {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--c-text-3);
  font-variant-numeric: tabular-nums;
}
.tt {
  min-height: 74px;
  padding: 12px var(--sp-gutter);
  border-bottom: 1px solid var(--c-line);
  grid-template-columns: 44px 1fr auto;
  align-items: center;
  gap: 14px;
  display: grid;
}
.tt--last {
  border-bottom: none;
}
.tt__index {
  border: 2px solid var(--c-text-1);
  border-radius: var(--r-pin);
  font-variant-numeric: tabular-nums;
  width: 44px;
  height: 44px;
  color: var(--c-text-1);
  justify-content: center;
  align-items: center;
  font-size: 20px;
  font-weight: 800;
  font-stretch: 75%;
  display: flex;
}
.tt--completed .tt__index {
  border-color: var(--c-text-1);
  background: var(--c-text-1);
  color: var(--c-bg);
}
.tt--failed .tt__index {
  border-color: var(--c-danger);
  background: var(--c-danger);
  color: #fff;
}
.tt__main {
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  display: flex;
}
.tt__street {
  font-size: var(--fs-body);
  line-height: var(--lh-body);
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 700;
  overflow: hidden;
}
.tt__meta {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
}
.tt--completed .tt__street,
.tt--completed .tt__eta {
  color: var(--c-text-3);
}
.tt--failed .tt__meta {
  color: var(--c-danger);
  font-weight: 700;
}
.tt__aside {
  flex-direction: column;
  align-items: flex-end;
  display: flex;
}
.tt__eta {
  font-size: var(--fs-headline);
  font-variant-numeric: tabular-nums;
  font-weight: 800;
  font-stretch: 75%;
  line-height: 26px;
}
.tt__window {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  color: var(--c-text-3);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.lg {
  min-height: 72px;
  padding: 12px var(--sp-gutter);
  border-bottom: 1px solid var(--c-line);
  align-items: center;
  gap: 14px;
  display: flex;
}
.lg--last {
  border-bottom: none;
}
.lg__no {
  width: 34px;
  height: 34px;
  box-shadow: inset 0 0 0 1.5px var(--c-text-1);
  background: var(--c-surface);
  color: var(--c-text-1);
  border-radius: 8px;
  flex: none;
  justify-content: center;
  align-items: center;
  font-size: 15px;
  font-weight: 700;
  display: flex;
}
.lg--completed .lg__no {
  box-shadow: none;
  background: var(--c-success);
  color: #fff;
}
.lg--failed .lg__no {
  box-shadow: none;
  background: var(--c-danger);
  color: #fff;
}
.lg__main {
  flex-direction: column;
  flex: 1;
  gap: 2px;
  min-width: 0;
  display: flex;
}
.lg__street {
  font-size: var(--fs-body);
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 600;
  line-height: 22px;
  overflow: hidden;
}
.lg__meta {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.lg__meta--failed {
  color: var(--c-danger);
  font-weight: 600;
}
.lg__aside {
  flex-direction: column;
  flex: none;
  align-items: flex-end;
  gap: 2px;
  display: flex;
}
.lg__eta {
  font-size: var(--fs-body);
  font-weight: 600;
  line-height: 20px;
}
.lg__window {
  font-size: var(--fs-caption);
  color: var(--c-text-2);
  line-height: 16px;
}
.lg--completed .lg__street,
.lg--completed .lg__eta {
  color: var(--c-text-2);
}
.pth {
  min-height: 76px;
  padding: 0 var(--sp-gutter) 0 10px;
  align-items: center;
  gap: 12px;
  display: flex;
  position: relative;
}
.pth__rail {
  flex: none;
  justify-content: center;
  align-self: stretch;
  align-items: center;
  width: 44px;
  display: flex;
  position: relative;
}
.pth__rail:before {
  content: '';
  background: var(--c-line);
  width: 4px;
  margin-left: -2px;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
}
.pth--last .pth__rail:before {
  bottom: 50%;
}
.pth--completed .pth__rail:before {
  background: var(--c-success);
}
.pth__node {
  border: 3px solid var(--c-line-strong);
  background: var(--c-surface);
  width: 40px;
  height: 40px;
  box-shadow: 0 3px 0 var(--c-line-strong);
  font-family: 'Nunito Variable', var(--font);
  color: var(--c-text-1);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  font-size: 16px;
  font-weight: 800;
  display: flex;
  position: relative;
}
.pth--completed .pth__node {
  border-color: var(--c-success);
  background: var(--c-success);
  box-shadow: 0 3px 0 color-mix(in srgb, var(--c-success) 70%, #000);
  color: #fff;
}
.pth--failed .pth__node {
  border-color: var(--c-danger);
  background: var(--c-danger);
  box-shadow: 0 3px 0 color-mix(in srgb, var(--c-danger) 70%, #000);
  color: #fff;
}
.pth__main {
  flex-direction: column;
  flex: 1;
  gap: 1px;
  min-width: 0;
  display: flex;
}
.pth__street {
  font-size: var(--fs-body);
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 800;
  line-height: 22px;
  overflow: hidden;
}
.pth__meta {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  white-space: nowrap;
  text-overflow: ellipsis;
  font-weight: 600;
  overflow: hidden;
}
.pth__meta--failed {
  color: var(--c-danger);
}
.pth--completed .pth__meta {
  color: var(--c-success);
}
.pth__eta {
  font-size: var(--fs-body);
  flex-direction: column;
  flex: none;
  align-items: flex-end;
  gap: 2px;
  font-weight: 800;
  line-height: 22px;
  display: flex;
}
.pth--completed .pth__street,
.pth--completed .pth__eta {
  color: var(--c-text-2);
}
</style>
