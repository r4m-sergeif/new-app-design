<script setup lang="ts">
import { computed } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import StatusBar from '@/components/ui/StatusBar.vue'
import { demoDestinations, demoRoute } from '@/modules/data/demo-route'
import { useDriverSession } from '@/modules/stores/driver-session'
import ProgressBar from '@/components/ui/ProgressBar.vue'
import DestinationRow from '@/components/next/route/DestinationRow.vue'

const { actions, counts, flow } = useDriverSession()
const endedEarly = computed(() => counts.value.completed + counts.value.failed < counts.value.total)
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
  <div class="sm">
    <StatusBar />
    <div class="sm__scroll">
      <header class="sm__head">
        <button class="sm__more" type="button" aria-label="Route actions" @click="actions.openRouteActions()">
          <Icon name="more" :size="22" :stroke="2.4" />
        </button>
        <h1 class="sm__title">{{ endedEarly ? `Route ended early` : `All destinations visited` }}</h1>
        <p class="sm__sub">{{ demoRoute.name }}, {{ endedEarly ? `ended 9:52 AM` : `finished 12:40 PM` }}</p>
      </header>
      <section class="score">
        <div class="score__big">
          <b>{{ counts.completed }}</b>
          <span>of {{ counts.total }} destinations<br />completed</span>
          <span v-if="endedEarly" class="score__pending"><b>{{ counts.pending }}</b> pending</span>
        </div>
        <ProgressBar :completed="counts.completed" :failed="counts.failed" :total="counts.total" />
        <p class="score__line">{{ endedEarly ? `54 min on the road, 4.1 mi` : `3 h 12 min on the road, 17.4 mi` }}</p>
      </section>
      <template v-if="failedDestinations.length">
        <p class="sm__cap">Needs follow-up</p>
        <div class="sm__list">
          <DestinationRow
            v-for="({ d: destination, i: destinationIndex }, index) in failedDestinations"
            :key="destination.id"
            :destination="destination"
            status="failed"
            :reason="flow.reasons[destinationIndex]"
            :last="index === failedDestinations.length - 1"
          />
        </div>
      </template>
      <p class="sm__sync"><Icon name="check-circle" :size="18" />Proof of delivery synced to dispatch</p>
    </div>
    <footer class="dock">
      <AppButton variant="secondary" icon="map" block @click="actions.back()">Route</AppButton>
      <AppButton icon="check" block @click="actions.endRoute()">Done</AppButton>
    </footer>
  </div>
</template>

<style scoped>
.sm {
  background: var(--c-bg);
  flex-direction: column;
  display: flex;
  position: absolute;
  inset: 0;
}
.sm__scroll {
  min-height: 0;
  padding: 58px var(--sp-gutter) 20px;
  scrollbar-width: none;
  flex: 1;
  overflow-y: auto;
}
.sm__head {
  padding: 8px 56px 18px 0;
  position: relative;
}
.sm__more {
  border-radius: var(--r-control);
  width: 48px;
  height: 48px;
  color: var(--c-text-1);
  cursor: pointer;
  background: 0 0;
  border: none;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: flex;
  position: absolute;
  top: 0;
  right: -6px;
}
.score__pending {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin-left: auto;
}
.score__big .score__pending b {
  font-size: var(--fs-title);
  line-height: var(--lh-title);
  letter-spacing: 0;
  color: var(--c-warning);
}
.sm__title {
  letter-spacing: -0.025em;
  margin: 0 0 4px;
  font-size: 32px;
  font-weight: 700;
  line-height: 38px;
}
.sm__sub {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 0;
}
.score {
  padding: 16px var(--sp-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  flex-direction: column;
  gap: 12px;
  display: flex;
}
.score__big {
  align-items: center;
  gap: 12px;
  display: flex;
}
.score__big b {
  letter-spacing: -0.04em;
  font-size: 56px;
  font-weight: 700;
  line-height: 60px;
}
.score__big span {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  font-weight: 600;
}
.score__line {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-text-2);
  margin: 0;
}
.sm__cap {
  font-size: var(--fs-small);
  color: var(--c-text-2);
  margin: 22px 0 8px;
  font-weight: 600;
  line-height: 20px;
}
.sm__list {
  box-shadow: var(--shadow-card);
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  overflow: hidden;
}
.sm__sync {
  font-size: var(--fs-small);
  line-height: var(--lh-small);
  color: var(--c-success);
  align-items: center;
  gap: 8px;
  margin: 18px 0 0;
  font-weight: 600;
  display: flex;
}
.dock {
  padding: 12px var(--sp-gutter) 34px;
  border-top: 1px solid var(--c-line);
  background: var(--c-surface);
  flex: none;
  gap: 10px;
  display: flex;
}
</style>
