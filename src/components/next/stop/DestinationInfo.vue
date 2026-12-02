<script setup lang="ts">
import { computed, ref } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormGroup from '@/components/ui/FormGroup.vue'
import FormRow from '@/components/ui/FormRow.vue'
import IconButton from '@/components/ui/IconButton.vue'
import Segmented from '@/components/ui/Segmented.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import StreetView from '@/components/shared/StreetView.vue'
import { demoDestinations } from '@/modules/data/demo-route'

const props = withDefaults(
  defineProps<{
    tab?: string
    index?: number
  }>(),
  {
    tab: `order`,
    index: 3,
  },
)
defineEmits<{
  close: []
}>()
const activeTab = ref<string>(props.tab)
const destination = computed(() => demoDestinations[props.index] ?? demoDestinations[0])
</script>

<template>
  <NextScope>
    <div class="di">
      <div class="di__photo">
        <StreetView />
        <div class="di__shade"></div>
        <StatusBar dark />
        <div class="di__bar">
          <IconButton icon="close" label="Close" float @click="$emit(`close`)" />
          <span class="di__step">Destination Info</span>
          <IconButton icon="more" label="More" float />
        </div>
      </div>
      <section class="di__sheet">
        <p class="di__cap">Delivery · {{ destination.customer }}</p>
        <h1 class="di__title">{{ destination.street }}</h1>
        <p class="di__city">{{ destination.city }}</p>
        <div class="di__tabs">
          <Segmented
            v-model="activeTab"
            :options="[{ value: `order`, label: `Order` }, { value: `visit`, label: `Visit` }]"
          />
        </div>
        <div class="di__body">
          <template v-if="activeTab === `order`">
            <FormGroup>
              <FormRow icon="users" label="Customer" :value="destination.customer" />
              <FormRow icon="phone" label="Phone" value="+1 212 555 0143" />
            </FormGroup>
            <FormGroup>
              <FormRow icon="note" label="Order ID" :value="destination.orderId" />
              <FormRow icon="note" label="Receipt ID" :value="destination.receipt" />
              <FormRow icon="box" label="Pieces" :value="String(destination.pieces)" />
              <FormRow icon="clock" label="Service Time" value="5 min" />
            </FormGroup>
            <FormGroup title="Notes" footer="Notes are shared with dispatch and the next driver.">
              <FormRow v-if="destination.note" icon="note" :label="destination.note" chevron />
              <FormRow
                v-else
                icon="note"
                label="No notes yet"
                hint="Gate codes, where to leave parcels, contacts"
                chevron
              />
            </FormGroup>
          </template>
          <template v-else>
            <div class="tl">
              <div class="tl__row">
                <span>Arrival</span>
                <b class="tl__plan">{{ destination.eta }}</b>
                <b class="tl__now">{{ destination.eta }}</b>
              </div>
              <div class="tl__row">
                <span>Departure</span>
                <b class="tl__plan">10:00 AM</b>
                <b class="tl__now">10:00 AM</b>
              </div>
              <div class="tl__legend">
                <span>Planned</span>
                <span>Predicted<br />on plan</span>
              </div>
            </div>
            <FormGroup>
              <FormRow label="Service Time" value="5 min" />
              <FormRow label="Time Window" :value="destination.window" />
            </FormGroup>
          </template>
        </div>
      </section>
      <footer class="di__foot">
        <AppButton variant="secondary" icon="note" block>Add Note</AppButton>
        <AppButton icon="navigate" block>Navigate</AppButton>
      </footer>
    </div>
  </NextScope>
</template>

<style scoped>
.di {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.di__photo {
  flex: none;
  height: 250px;
  position: relative;
  overflow: hidden;
}
.di__photo :deep(.sv) {
  position: absolute;
  inset: 0;
}
.di__shade {
  background: linear-gradient(#0f172980 0%, #0f172900 45%);
  position: absolute;
  inset: 0;
}
.di__bar {
  justify-content: space-between;
  align-items: center;
  display: flex;
  position: absolute;
  top: 50px;
  left: 12px;
  right: 12px;
}
.di__step {
  color: #fff;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  background: #0f172973;
  border-radius: 999px;
  padding: 4px 12px;
  font-family: var(--ts-body-strong-family);
  font-size: var(--ts-body-strong-size);
  font-weight: var(--ts-body-strong-weight);
  line-height: var(--ts-body-strong-lh);
  letter-spacing: var(--ts-body-strong-ls);
  text-transform: var(--ts-body-strong-tt);
}
.di__sheet {
  min-height: 0;
  padding: 20px var(--sp-gutter) 0;
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  background: var(--c-bg);
  flex-direction: column;
  flex: 1;
  margin-top: -22px;
  display: flex;
  position: relative;
}
.di__cap {
  color: var(--c-text-3);
  margin: 0;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.di__title {
  margin: 2px 0 0;
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
.di__city {
  color: var(--c-text-2);
  margin: 0;
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.di__tabs {
  margin-top: 16px;
}
.di__body {
  gap: var(--sp-section);
  scrollbar-width: none;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  padding: 18px 0 120px;
  display: flex;
  overflow-y: auto;
}
.tl {
  padding: var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
}
.tl__row {
  font-size: var(--fs-body);
  font-variant-numeric: tabular-nums;
  grid-template-columns: 1fr auto auto;
  align-items: baseline;
  column-gap: 18px;
  padding: 6px 0;
  display: grid;
}
.tl__row b {
  color: var(--c-text-2);
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.tl__row b.tl__now {
  color: var(--c-text-1);
  font-family: var(--ts-headline-family);
  font-size: var(--ts-headline-size);
  font-weight: var(--ts-headline-weight);
  line-height: var(--ts-headline-lh);
  letter-spacing: var(--ts-headline-ls);
  text-transform: var(--ts-headline-tt);
}
.tl__legend {
  font-size: var(--fs-caption);
  color: var(--c-text-3);
  justify-content: flex-end;
  gap: 18px;
  margin-top: 6px;
  display: flex;
}
.di__foot {
  padding: 24px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 34%);
  gap: 10px;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.di__body > :deep(*) {
  flex-shrink: 0;
}
.tl__row > span {
  font-family: var(--ts-body-l-family);
  font-size: var(--ts-body-l-size);
  font-weight: var(--ts-body-l-weight);
  line-height: var(--ts-body-l-lh);
  letter-spacing: var(--ts-body-l-ls);
  text-transform: var(--ts-body-l-tt);
}
.tl__legend > span {
  font-family: var(--ts-caption-family);
  font-size: var(--ts-caption-size);
  font-weight: var(--ts-caption-weight);
  line-height: var(--ts-caption-lh);
  letter-spacing: var(--ts-caption-ls);
  text-transform: var(--ts-caption-tt);
}
</style>
