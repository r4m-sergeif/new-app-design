<script lang="ts">
interface PhoneTheme {
  id: string
  name: string
  order?: number
  tokens: Record<string, string>
}

const THEMES: PhoneTheme[] = Object.values(
  Object.assign({
    './current.theme.ts': currentThemeModule,
  }),
)
  .map((themeModule: { default: PhoneTheme }) => themeModule.default)
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name))

const activeTheme = computed(() => THEMES.find((theme) => theme.id === protoSettings.theme) ?? THEMES[0])

const resolvedTheme = computed(() => {
  const theme = activeTheme.value
  const tokens = {
    ...theme.tokens,
  }
  for (const [key, value] of Object.entries(protoSettings.tokens as Record<string, string>)) {
    if (THEME_TOKEN_KEYS.includes(key) && value) tokens[key] = value
  }
  return {
    ...theme,
    tokens: tokens,
  }
})

const themeCssVars = computed(() =>
  Object.fromEntries(Object.entries(resolvedTheme.value.tokens).map(([key, value]) => [`--${key}`, value])),
)
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { THEME_TOKEN_KEYS, currentThemeModule } from '@/modules/proto/synced-settings'
import { protoSettings } from '@/modules/proto/board-screens'
</script>

<template>
  <div class="phone" :style="themeCssVars">
    <div class="phone__screen">
      <slot />
      <div class="phone__island"></div>
      <div class="phone__home"></div>
    </div>
  </div>
</template>

<style scoped>
.phone {
  width: 390px;
  height: 844px;
  font-family: var(--font);
  color: var(--c-text-1);
  background: #111316;
  border-radius: 56px;
  flex: none;
  padding: 11px;
  box-shadow:
    0 0 0 2px #2b2d31,
    0 24px 60px #00000047;
}
.phone__screen {
  background: var(--c-bg);
  isolation: isolate;
  border-radius: 46px;
  width: 368px;
  height: 822px;
  position: relative;
  overflow: hidden;
}
.phone__island {
  z-index: 100;
  pointer-events: none;
  background: #000;
  border-radius: 18px;
  width: 112px;
  height: 32px;
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translate(-50%);
}
.phone__home {
  z-index: 100;
  background: var(--c-text-1);
  opacity: 0.8;
  pointer-events: none;
  border-radius: 3px;
  width: 124px;
  height: 5px;
  position: absolute;
  bottom: 7px;
  left: 50%;
  transform: translate(-50%);
}
</style>
