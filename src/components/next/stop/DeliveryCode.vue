<script setup lang="ts">
import { ref } from 'vue'
import Icon from '@/components/ui/Icon.vue'
import AppButton from '@/components/ui/AppButton.vue'
import FormGroup from '@/components/ui/FormGroup.vue'
import FormRow from '@/components/ui/FormRow.vue'
import { DELIVERY_CODE_OPTIONS, demoDestinations } from '@/modules/data/demo-route'
import type { DeliveryCodeOption } from '@/modules/data/demo-route'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import { useOptionalDriverSession } from '@/modules/stores/driver-session'

interface DeliveryCodeChoice extends DeliveryCodeOption {
  icon: string
}

const emit = defineEmits<{
  close: []
  set: [code: string]
}>()
const session = useOptionalDriverSession()
const destination = session?.currentDestination.value ?? demoDestinations[3]
const codeIcons: Record<string, string> = {
  FDR: `home`,
  BDR: `door-open`,
  SDR: `door`,
  LBX: `lock`,
  EAR: `clock`,
  OTH: `note`,
}
const codeOptions: DeliveryCodeChoice[] = DELIVERY_CODE_OPTIONS.map((option) => ({
  ...option,
  icon: codeIcons[option.code],
}))
const selectedCode = ref<string | null>(session?.flow.code ?? null)
function submit() {
  if (selectedCode.value) emit(`set`, selectedCode.value)
}
</script>

<template>
  <ModalSheet title="Set Delivery Code" :subtitle="`${destination.street} · ${destination.customer}`" @close="emit(`close`)">
    <template #footer>
      <AppButton block :disabled="!selectedCode" @click="submit">Set Delivery Code</AppButton>
    </template>
    <template #default>
      <p class="hint">Where did you leave the package?</p>
      <FormGroup>
        <FormRow
          v-for="option in codeOptions"
          :key="option.code"
          :icon="option.icon"
          :label="option.label"
          :hint="option.hint"
          :value="option.code"
          class="code"
          role="radio"
          :aria-checked="selectedCode === option.code"
          @click="selectedCode = option.code"
        >
          <span class="code__check">
            <Icon v-if="selectedCode === option.code" name="check" :size="20" :stroke="2.6" />
          </span>
        </FormRow>
      </FormGroup>
    </template>
  </ModalSheet>
</template>

<style scoped>
.hint {
  color: var(--c-text-2);
  margin: 0 0 14px;
  font-family: var(--ts-body-family);
  font-size: var(--ts-body-size);
  font-weight: var(--ts-body-weight);
  line-height: var(--ts-body-lh);
  letter-spacing: var(--ts-body-ls);
  text-transform: var(--ts-body-tt);
}
.code {
  cursor: pointer;
}
.code__check {
  width: 22px;
  color: var(--c-primary);
  justify-content: center;
  display: inline-flex;
}
.code :deep(.row__value) {
  color: var(--c-text-3);
  font-family: var(--ts-mono-l-family);
  font-size: var(--ts-mono-l-size);
  font-weight: var(--ts-mono-l-weight);
  line-height: var(--ts-mono-l-lh);
  letter-spacing: var(--ts-mono-l-ls);
  text-transform: var(--ts-mono-l-tt);
}
</style>
