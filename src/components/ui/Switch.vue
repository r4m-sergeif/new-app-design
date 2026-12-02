<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label?: string
    disabled?: boolean
  }>(),
  {
    disabled: false,
  },
)
const model = defineModel<boolean>({
  type: Boolean,
  default: false,
})
</script>

<template>
  <button
    class="switch"
    :class="{ 'switch--on': model }"
    type="button"
    role="switch"
    :aria-checked="model"
    :aria-label="label"
    :disabled="disabled"
    @click="model = !model"
  >
    <span class="switch__knob"></span>
  </button>
</template>

<style scoped>
.switch {
  cursor: pointer;
  background: var(--c-line);
  border: none;
  border-radius: 16px;
  flex: none;
  width: 51px;
  height: 31px;
  padding: 0;
  transition: background-color 0.22s;
  position: relative;
}
.switch--on {
  background: var(--c-success);
}
.switch__knob {
  background: var(--c-surface);
  border-radius: 50%;
  width: 27px;
  height: 27px;
  transition: transform 0.22s cubic-bezier(0.3, 1.3, 0.5, 1);
  position: absolute;
  top: 2px;
  left: 2px;
  box-shadow:
    var(--shadow-float);
}
.switch--on .switch__knob {
  transform: translate(20px);
}
.switch:active .switch__knob {
  width: 31px;
}
.switch--on:active .switch__knob {
  transform: translate(16px);
}
.switch:disabled {
  opacity: 0.4;
  cursor: default;
}
</style>
