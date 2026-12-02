<script setup lang="ts">
import { computed } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import IconButton from '@/components/ui/IconButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDestinations, demoRoute } from '@/modules/data/demo-route'
import MetricRow from '@/components/ui/MetricRow.vue'
import { useDriverSession } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import DestinationRow from '@/components/next/route/DestinationRow.vue'
import SummaryLedger from '@/components/next/route/SummaryLedger.vue'

const { actions, counts, flow } = useDriverSession()
const endedEarly = computed(() => counts.value.completed + counts.value.failed < counts.value.total)
const pendingCount = computed(() => counts.value.pending)
const failedDestinations = computed(() =>
  demoDestinations
    .map((destination, index) => ({
      d: destination,
      i: index,
    }))
    .filter(({ i: index }) => flow.statuses[index] === `failed`),
)
</script>

<template>
  <SummaryLedger v-if="designVariants.status === `ledger`" />
  <div v-else class="summary">
    <StatusBar />
    <div class="summary__scroll">
      <div v-if="designVariants.status === `tile`" class="hx-top hx-top--flow">
        <div class="hx-mod hx-tile">
          <Icon name="check" :size="24" :stroke="3" />
        </div>
        <div class="hx-mod hx-card">
          <span class="hx-card__title">{{ endedEarly ? `Route Ended Early` : `All Destinations Visited` }}</span>
          <span class="hx-card__sub">{{ endedEarly ? `${counts.completed} completed · ${pendingCount} pending` : `Completed at 12:40 PM` }}</span>
        </div>
        <button class="hx-mod hx-btn" type="button" aria-label="Route actions" @click="actions.openRouteActions()">
          <Icon name="more" :size="22" :stroke="2.4" />
        </button>
      </div>
      <header v-else-if="designVariants.status === `plate`" class="sb">
        <IconButton class="summary__more" icon="more" label="Route actions" @click="actions.openRouteActions()" />
        <span class="sb__cap">{{ demoRoute.name }} · {{ endedEarly ? `9:52 AM` : `12:40 PM` }}</span>
        <h1 class="sb__title">Route<br />{{ endedEarly ? `Ended Early` : `Complete` }}</h1>
        <div class="sb__big">
          <b>{{ counts.completed }}</b>
          <span>of {{ counts.total }}<br />completed</span>
          <i v-if="counts.failed" class="sb__fail">{{ counts.failed }} failed</i>
          <i v-if="endedEarly" class="sb__pending">{{ pendingCount }} pending</i>
        </div>
      </header>
      <div v-else class="summary__hero">
        <IconButton class="summary__more" icon="more" label="Route actions" @click="actions.openRouteActions()" />
        <span class="summary__check">
          <Icon name="check" :size="32" :stroke="3" />
        </span>
        <h1 class="summary__title">{{ endedEarly ? `Route Ended Early` : `All Destinations Visited` }}</h1>
        <p class="summary__sub">{{ endedEarly ? `${counts.completed} completed · ${pendingCount} pending · ended at 9:52 AM` : demoRoute.name }}</p>
      </div>
      <section class="block">
        <div class="block__bar">
          <ProgressBar :completed="counts.completed" :failed="counts.failed" :total="counts.total" />
        </div>
        <MetricRow :items="endedEarly ? [{ label: `Completed`, value: String(counts.completed), tone: `success` }, { label: `Pending`, value: String(pendingCount), tone: `warning` }, { label: `Failed`, value: String(counts.failed), tone: counts.failed ? `danger` : undefined }] : [{ label: `Completed`, value: String(counts.completed), tone: `success` }, { label: `Failed`, value: String(counts.failed), tone: counts.failed ? `danger` : undefined }, { label: `On Time`, value: `93%` }]" />
        <MetricRow
          class="block__second"
          :items="[{ label: `Route Time`, value: endedEarly ? `54m` : `3h 12m` }, { label: `Distance`, value: endedEarly ? `4.1 mi` : `17.4 mi` }, endedEarly ? { label: `Ended`, value: `9:52 AM` } : { label: `At Depot`, value: `12:52 PM` }]"
        />
      </section>
      <section v-if="failedDestinations.length" class="block block--list">
        <h2 class="block__title">Failed Destinations</h2>
        <DestinationRow
          v-for="({ d: destination, i: destinationIndex }, index) in failedDestinations"
          :key="destination.id"
          :destination="destination"
          status="failed"
          :reason="flow.reasons[destinationIndex]"
          :last="index === failedDestinations.length - 1"
        />
      </section>
    </div>
    <footer class="summary__footer">
      <AppButton variant="secondary" block @click="actions.back()">View Route</AppButton>
      <AppButton icon="check" block @click="actions.endRoute()">Done</AppButton>
    </footer>
  </div>
</template>

<style scoped>
.summary {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.summary__scroll {
  min-height: 0;
  padding: 70px var(--sp-gutter) 130px;
  scrollbar-width: none;
  flex: 1;
  overflow-y: auto;
}
.summary__hero {
  text-align: center;
  flex-direction: column;
  align-items: center;
  padding: 34px 0 36px;
  display: flex;
  position: relative;
}
.summary__check {
  background: var(--c-success);
  color: #fff;
  width: 84px;
  height: 84px;
  box-shadow:
    0 0 0 12px var(--c-success-soft),
    0 0 0 26px color-mix(in srgb, var(--c-success-soft) 50%, transparent),
    var(--shadow-action);
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  margin-bottom: 26px;
  animation: 0.52s cubic-bezier(0.3, 1.5, 0.5, 1) summary-pop;
  display: flex;
}
.summary__title {
  margin: 0;
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
.summary__sub {
  color: var(--c-text-2);
  margin: 4px 0 0;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.block {
  padding: var(--sp-card);
  border: var(--card-border);
  box-shadow: var(--shadow-card);
  border-radius: var(--r-card);
  background: var(--c-surface);
}
.block + .block {
  margin-top: var(--sp-gap);
}
.block__bar {
  margin-bottom: 20px;
}
.block__second {
  border-top: 1px solid var(--c-line);
  margin-top: 20px;
  padding-top: 20px;
}
.block--list {
  padding: var(--sp-card) 0 4px;
}
.block__title {
  margin: 0 var(--sp-gutter) 6px;
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  font-weight: var(--fw-heavy);
}
.summary__footer {
  padding: 30px var(--sp-gutter) 34px;
  background: linear-gradient(transparent, var(--c-bg) 36%);
  gap: 10px;
  display: flex;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
@keyframes summary-pop {
  0% {
    opacity: 0;
    transform: scale(0.4);
  }
}
.sb {
  margin: -70px calc(var(--sp-gutter) * -1) var(--sp-section);
  padding: 64px var(--sp-gutter) 20px;
  border-bottom: 8px solid var(--c-success);
  background: var(--c-nav-bg);
  color: var(--c-nav-ink);
}
.sb__cap {
  font-size: var(--fs-caption);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--c-nav-ink-2);
  font-weight: 700;
  line-height: 16px;
}
.sb__title {
  text-transform: uppercase;
  margin: 8px 0 18px;
  font-size: 58px;
  font-weight: 800;
  font-stretch: 68%;
  line-height: 54px;
}
.sb__big {
  border-top: 1px solid #ffffff38;
  align-items: flex-end;
  gap: 12px;
  padding-top: 14px;
  display: flex;
}
.sb__big b {
  font-variant-numeric: tabular-nums;
  color: var(--c-action);
  font-size: 88px;
  font-weight: 800;
  font-stretch: 68%;
  line-height: 76px;
}
.sb__big span {
  font-size: var(--fs-title);
  text-transform: uppercase;
  padding-bottom: 4px;
  font-weight: 700;
  line-height: 22px;
}
.sb__fail {
  background: var(--c-danger);
  font-size: var(--fs-small);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border-radius: 3px;
  margin-left: auto;
  padding: 6px 10px;
  font-style: normal;
  font-weight: 800;
}
.summary__more {
  position: absolute;
  top: -14px;
  right: 0;
}
.sb {
  position: relative;
}
.sb .summary__more {
  top: 56px;
  right: var(--sp-gutter);
}
.sb__pending {
  background: var(--c-warning);
  color: var(--c-nav-bg);
  font-size: var(--fs-small);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border-radius: 3px;
  margin-left: auto;
  padding: 6px 10px;
  font-style: normal;
  font-weight: 800;
}
</style>
