<script setup lang="ts">
import { ref } from 'vue'
import { designVariants } from '@/modules/theme/design-systems'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormGroup from '@/components/ui/FormGroup.vue'
import FormRow from '@/components/ui/FormRow.vue'
import { FAILURE_REASONS } from '@/modules/data/demo-route'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import { useDriverSession } from '@/modules/stores/driver-session'
import Radio from '@/components/ui/Radio.vue'

const { actions, currentDestination } = useDriverSession()
const reason = ref<string | null>(null)
const photoTaken = ref(false)
</script>

<template>
  <ModalSheet title="Can't Complete" :subtitle="`${currentDestination.street} · ${currentDestination.customer}`" @close="actions.closeSheet()">
    <template #footer>
      <AppButton variant="danger" block :disabled="!reason || !photoTaken" @click="reason && actions.fail(reason)">Mark as Failed</AppButton>
    </template>
    <template #default>
      <template v-if="designVariants.choice === `chips`">
        <p class="label">Reason</p>
        <div class="pills" role="radiogroup">
          <button
            v-for="failureReason in FAILURE_REASONS"
            :key="failureReason"
            class="pills__item"
            :class="{ 'pills__item--on': reason === failureReason }"
            type="button"
            role="radio"
            :aria-checked="reason === failureReason"
            @click="reason = failureReason"
          >{{ failureReason }}</button>
        </div>
      </template>
      <FormGroup v-else title="Reason" class="reasons">
        <FormRow
          v-for="failureReason in FAILURE_REASONS"
          :key="failureReason"
          :label="failureReason"
          class="reasons__row"
          role="radio"
          :aria-checked="reason === failureReason"
          @click="reason = failureReason"
        >
          <Radio :checked="reason === failureReason" />
        </FormRow>
      </FormGroup>
      <template v-if="reason">
        <p class="label">Proof of Attempt</p>
        <button class="proof" :class="{ 'proof--done': photoTaken }" type="button" @click="photoTaken = true">
          <span class="proof__icon">
            <Icon :name="photoTaken ? `check` : `camera`" :size="20" />
          </span>
          <span class="proof__text">
            <span class="proof__title">{{ photoTaken ? `1 photo attached` : `Take a Photo of the Door` }}</span>
            <span class="proof__sub">Required for {{ reason }}</span>
          </span>
        </button>
      </template>
    </template>
  </ModalSheet>
</template>

<style scoped>
.pills {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
  margin-bottom: 20px;
  display: grid;
}
.pills__item {
  white-space: nowrap;
  border: 1px solid var(--c-line-strong);
  background: var(--c-surface);
  height: 44px;
  font-size: var(--fs-small);
  font-weight: var(--fw-strong);
  color: var(--c-text-1);
  cursor: pointer;
  border-radius: 999px;
  justify-content: center;
  align-items: center;
  padding: 0 10px;
  display: inline-flex;
}
.pills__item--on {
  border-color: var(--c-nav-bg);
  background: var(--c-nav-bg);
  color: #fff;
}
.label {
  font-size: var(--fs-caption);
  line-height: var(--lh-caption);
  font-weight: var(--fw-strong);
  color: var(--c-text-3);
  margin: 4px 0 8px;
}
.reasons {
  margin-bottom: 18px;
}
.reasons__row {
  cursor: pointer;
}
.proof {
  border: 1px dashed var(--c-line-strong);
  border-radius: var(--r-card);
  background: var(--c-surface);
  text-align: left;
  cursor: pointer;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px;
  display: flex;
}
.proof__icon {
  border-radius: var(--r-control);
  background: var(--c-danger-soft);
  width: 40px;
  height: 40px;
  color: var(--c-danger);
  justify-content: center;
  align-items: center;
  display: flex;
}
.proof__text {
  flex-direction: column;
  display: flex;
}
.proof__title {
  font-size: var(--fs-body);
  font-weight: var(--fw-strong);
}
.proof__sub {
  font-size: var(--fs-small);
  color: var(--c-text-3);
}
.proof--done {
  border-style: solid;
  border-color: var(--c-line);
}
.proof--done .proof__icon {
  background: var(--c-success-soft);
  color: var(--c-success);
}
</style>
