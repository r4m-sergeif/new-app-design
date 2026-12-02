<script setup lang="ts">
import { computed, type Component } from 'vue'
import NextScope from '@/components/ui/NextScope.vue'
import Toast from '@/components/ui/Toast.vue'
import DestinationInfo from '@/components/next/stop/DestinationInfo.vue'
import MenuDrawer from '@/components/next/menu/MenuDrawer.vue'
import NavOverview from '@/components/next/navigate/NavOverview.vue'
import RouteReport from '@/components/next/route/RouteReport.vue'
import ConfirmPanel from '@/components/ui/ConfirmPanel.vue'
import RouteActionsSheet from '@/components/next/route/RouteActionsSheet.vue'
import { ROUTE_CONFIRM_DIALOGS, createDriverSession, provideDriverSession } from '@/modules/stores/driver-session'
import ArrivalScreen from '@/components/next/stop/ArrivalScreen.vue'
import AssetsScreen from '@/components/next/assets/AssetsScreen.vue'
import NavigateScreen from '@/components/next/navigate/NavigateScreen.vue'
import RouteScreen from '@/components/next/route/RouteScreen.vue'
import SummaryScreen from '@/components/next/route/SummaryScreen.vue'
import TodayScreen from '@/components/next/route/TodayScreen.vue'
import { protoSettings } from '@/modules/proto/board-screens'

const props = defineProps<{
  jump?: string
  assets?: string
  task?: string
  state?: string
  late?: boolean
  sheet?: string
  page?: string
  muted?: boolean
  reopened?: boolean
}>()
const session = createDriverSession()
provideDriverSession(session)
const { flow, actions, counts } = session
if (props.jump) actions.jump(props.jump)
if (props.state === `ended`) {
  flow.ended = true
  flow.started = false
}
if (props.state === `started`) {
  flow.started = true
  flow.statuses = flow.statuses.map((_, index) => (index < 3 ? `completed` : `pending`))
  flow.current = 3
}
if (props.assets) actions.openAssets(props.assets)
if (props.task) actions.openTask(props.task)
if (props.late) flow.delay = 12
if (props.sheet === `route`) actions.openRouteActions()
if (props.sheet === `reopen`)
  flow.sheet = {
    kind: `confirm`,
    id: `reopen`,
  }
if (props.page) flow.page = props.page
if (props.sheet === `list`) flow.list = true
if (props.muted) flow.muted = true
if (props.reopened) actions.reopened()
const routeState = computed(() => (flow.ended ? `ended` : flow.started ? `started` : `planned`))
const confirmDialog = computed(() => (flow.sheet?.kind === `confirm` ? ROUTE_CONFIRM_DIALOGS[flow.sheet.id] : null))
const SCREENS: Record<string, Component> = {
  today: TodayScreen,
  route: RouteScreen,
  navigate: NavigateScreen,
  arrival: ArrivalScreen,
  assets: AssetsScreen,
  summary: SummaryScreen,
}
const currentScreen = computed(() => SCREENS[flow.screen])
</script>

<template>
  <NextScope>
    <Transition name="screen" mode="out-in">
      <component :is="currentScreen" :key="`${flow.screen}-${flow.current}`" />
    </Transition>
    <RouteActionsSheet
      v-if="flow.sheet?.kind === `route`"
      :state="routeState"
      :pending="counts.pending"
      @pick="actions.routeAction"
      @close="actions.closeSheet()"
    />
    <ConfirmPanel v-if="confirmDialog" v-bind="confirmDialog" @confirm="actions.confirmYes()" @cancel="actions.closeSheet()" />
    <RouteReport v-if="flow.page === `report`" class="page" :state="routeState" @back="actions.closePage()" />
    <NavOverview v-if="flow.page === `overview`" class="page" :muted="flow.muted" @resume="actions.closePage()" />
    <MenuDrawer v-if="flow.menu" class="page" bare @close="actions.closeMenu()" />
    <DestinationInfo v-if="flow.page === `info`" class="page" :index="flow.current" @close="actions.closePage()" />
    <div
      v-if="flow.toast"
      class="toast-wrap"
      :class="{ 'toast-wrap--high': flow.screen === `route`, 'toast-wrap--next': protoSettings.design === `next` }"
    >
      <Toast
        :text="flow.toast.text"
        :action="flow.toast.action ?? (flow.toast.undo ? `Undo` : undefined)"
        @action="actions.toastAction()"
      />
    </div>
  </NextScope>
</template>

<style scoped>
.toast-wrap {
  z-index: 70;
  position: absolute;
  bottom: 120px;
  left: 24px;
  right: 24px;
}
.toast-wrap--next {
  left: 20px;
  right: 20px;
}
.toast-wrap--next :deep(.toast) {
  padding-left: 20px;
}
.page {
  z-index: 65;
}
.toast-wrap--high {
  bottom: 512px;
}
.screen-enter-active,
.screen-leave-active {
  transition:
    opacity 0.16s,
    transform 0.16s;
}
.screen-enter-from {
  opacity: 0;
  transform: translate(12px);
}
.screen-leave-to {
  opacity: 0;
  transform: translate(-12px);
}
</style>
