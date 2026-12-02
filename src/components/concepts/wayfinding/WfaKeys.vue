<script setup lang="ts">
withDefaults(
  defineProps<{
    action?: string
    email?: boolean
  }>(),
  {
    action: `Go`,
    email: false,
  },
)
const keyRows = [`qwertyuiop`, `asdfghjkl`, `zxcvbnm`]
</script>

<template>
  <div class="wk">
    <div v-for="row in keyRows" :key="row" class="wk__row">
      <span v-for="key in row" :key="key">{{ key }}</span>
    </div>
    <div class="wk__row">
      <span class="w">123</span>
      <template v-if="email">
        <span class="m">@</span>
        <span class="sp">space</span>
        <span class="m">.</span>
      </template>
      <span v-else class="sp">space</span>
      <span class="w go">{{ action }}</span>
    </div>
  </div>
</template>

<style scoped>
.wk {
  background: var(--w-paper-3);
  flex-direction: column;
  gap: 12px;
  margin-top: auto;
  padding: 12px 4px 40px;
  display: flex;
}
.wk__row {
  justify-content: center;
  gap: 6px;
  display: flex;
}
.wk__row span {
  background: var(--w-paper);
  height: 44px;
  color: var(--w-ink);
  border-radius: 6px;
  flex: 0 0 30px;
  justify-content: center;
  align-items: center;
  font-size: 20px;
  display: inline-flex;
  box-shadow: 0 1px #1e2b4833;
}
.wk__row span.w {
  flex-basis: 84px;
  font-size: 15px;
}
.wk__row span.m {
  flex-basis: 40px;
}
.wk__row span.sp {
  max-width: 170px;
  color: var(--w-ink-2);
  flex: auto;
  font-size: 15px;
}
.wk__row span.go {
  background: var(--w-go);
  color: var(--w-go-ink);
  font-weight: 700;
}
</style>
