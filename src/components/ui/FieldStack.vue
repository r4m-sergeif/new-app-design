<template>
  <div class="field-stack">
    <slot />
  </div>
</template>

<style scoped>
.field-stack {
  border: 1px solid var(--c-line-strong);
  border-radius: var(--r-control);
  background: var(--c-surface);
  flex-direction: column;
  display: flex;
  overflow: hidden;
}
.field-stack > :slotted(.field) {
  box-shadow: none;
  border: none;
  border-radius: 0;
}
.field-stack > .field + :slotted(.field) {
  box-shadow: inset 0 1px 0 var(--c-line);
}
.field-stack > :slotted(.field:focus-within) {
  box-shadow: inset 0 0 0 2px var(--c-primary);
}
</style>
