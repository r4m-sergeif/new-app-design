<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

const props = defineProps<{
  placeholder?: string
}>()
const query = defineModel<string>({
  default: ``,
})
</script>

<template>
  <label class="search">
    <Icon name="search" :size="18" class="search__icon" />
    <input
      class="search__input"
      type="search"
      :placeholder="placeholder"
      v-model="query"
    />
    <button v-if="query" class="search__clear" type="button" aria-label="Clear" @click="query = ``">
      <Icon name="close" :size="14" :stroke="2.6" />
    </button>
  </label>
</template>

<style scoped>
.search {
  border: var(--card-border);
  height: 50px;
  box-shadow: var(--shadow-card);
  border-radius: var(--r-control);
  background: var(--c-surface);
  color: var(--c-text-3);
  align-items: center;
  gap: 10px;
  padding: 0 8px 0 16px;
  transition:
    border-color 0.12s,
    box-shadow 0.12s;
  display: flex;
}
.search:focus-within {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 3px var(--c-primary-soft);
}
.search__input {
  min-width: 0;
  height: 100%;
  font-family: var(--font);
  font-size: var(--fs-small);
  color: var(--c-text-1);
  background: 0 0;
  border: none;
  outline: none;
  flex: 1;
  padding: 0;
}
.search__input::placeholder {
  color: var(--c-text-3);
}
.search__input::-webkit-search-cancel-button {
  display: none;
}
.search__clear {
  background: var(--c-surface-2);
  width: 28px;
  height: 28px;
  color: var(--c-text-2);
  cursor: pointer;
  border: none;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  padding: 0;
  display: inline-flex;
}
</style>
