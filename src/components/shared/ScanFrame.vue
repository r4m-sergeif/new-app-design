<script setup lang="ts">
import Icon from '@/components/ui/Icon.vue'

withDefaults(
  defineProps<{
    state?: string
    width?: number
    height?: number
  }>(),
  {
    state: `scanning`,
    width: 260,
    height: 170,
  },
)
</script>

<template>
  <div class="frame" :class="`frame--${state}`" :style="{ width: `${width}px`, height: `${height}px` }">
    <span v-for="corner in [`tl`, `tr`, `bl`, `br`]" :key="corner" class="frame__corner" :class="`frame__corner--${corner}`"></span>
    <span v-if="state === `scanning`" class="frame__laser"></span>
    <Transition name="badge">
      <span v-if="!(state === `scanning`)" :key="state" class="frame__badge">
        <Icon v-if="state === `matched`" name="check" :size="34" :stroke="3.2" />
        <span v-else class="frame__bang">!</span>
      </span>
    </Transition>
  </div>
</template>

<style scoped>
.frame {
  --frame: #fff;
  justify-content: center;
  align-items: center;
  transition:
    width 0.26s cubic-bezier(0.2, 0.8, 0.2, 1),
    height 0.26s cubic-bezier(0.2, 0.8, 0.2, 1);
  display: flex;
  position: relative;
}
.frame--matched {
  --frame: #9bd32a;
}
.frame--problem {
  --frame: #ff7a6b;
}
.frame__corner {
  border: 0 solid var(--frame);
  width: 34px;
  height: 34px;
  transition: border-color 0.2s;
  position: absolute;
}
.frame__corner--tl {
  border-top-width: 4px;
  border-left-width: 4px;
  border-top-left-radius: 18px;
  top: 0;
  left: 0;
}
.frame__corner--tr {
  border-top-width: 4px;
  border-right-width: 4px;
  border-top-right-radius: 18px;
  top: 0;
  right: 0;
}
.frame__corner--bl {
  border-bottom-width: 4px;
  border-left-width: 4px;
  border-bottom-left-radius: 18px;
  bottom: 0;
  left: 0;
}
.frame__corner--br {
  border-bottom-width: 4px;
  border-right-width: 4px;
  border-bottom-right-radius: 18px;
  bottom: 0;
  right: 0;
}
.frame__laser {
  background: #9bd32a;
  border-radius: 1px;
  height: 2px;
  animation: 1.8s ease-in-out infinite alternate laser;
  position: absolute;
  top: 50%;
  left: 14px;
  right: 14px;
  box-shadow:
    0 0 12px 2px #9bd32a8c,
    0 0 2px #fff;
}
.frame__badge {
  background: var(--c-success);
  color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 72px;
  height: 72px;
  display: inline-flex;
  position: absolute;
  box-shadow:
    0 0 0 10px #5fa30038,
    0 10px 30px #00000059;
}
.frame--problem .frame__badge {
  color: var(--c-danger);
  background: #fff;
  box-shadow:
    0 0 0 10px #d64f4f47,
    0 10px 30px #00000059;
}
.frame__bang {
  font-family: var(--ts-display-family);
  font-size: var(--ts-display-size);
  font-weight: var(--ts-display-weight);
  line-height: var(--ts-display-lh);
  letter-spacing: var(--ts-display-ls);
  text-transform: var(--ts-display-tt);
}
@keyframes laser {
  0% {
    transform: translateY(-58px);
  }
  to {
    transform: translateY(58px);
  }
}
.badge-enter-active {
  transition:
    transform 0.36s cubic-bezier(0.3, 1.6, 0.5, 1),
    opacity 0.16s;
}
.badge-enter-from {
  opacity: 0;
  transform: scale(0.3);
}
</style>
