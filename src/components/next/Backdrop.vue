<script setup lang="ts">
import AddAddress from '@/components/next/plan/AddAddress.vue'
import NewRouteSettings from '@/components/next/plan/NewRouteSettings.vue'
import PlanDestinationsList from '@/components/next/plan/PlanDestinationsList.vue'
import AddressScanner from '@/components/next/plan/AddressScanner.vue'
import SettingsPage from '@/components/next/menu/SettingsPage.vue'
import DriverApp from '@/components/next/DriverApp.vue'

defineProps<{
  bg?: string
}>()
</script>

<template>
  <DriverApp v-if="bg === `today`" jump="today" state="started" />
  <DriverApp v-else-if="bg === `route`" jump="next" />
  <DriverApp v-else-if="bg === `navigate`" jump="navigate" />
  <DriverApp v-else-if="bg === `summary`" jump="summary-early" />
  <PlanDestinationsList v-else-if="bg === `plan`" />
  <PlanDestinationsList v-else-if="bg === `edit`" mode="edit" />
  <AddAddress v-else-if="bg === `address`" />
  <NewRouteSettings v-else-if="bg === `route-settings`" />
  <NewRouteSettings v-else-if="bg === `edit-settings`" mode="edit" />
  <SettingsPage v-else-if="bg === `settings`" page="main" />
  <SettingsPage v-else-if="bg === `settings-default`" page="default" />
  <SettingsPage v-else-if="bg === `settings-nav`" page="nav" />
  <AddressScanner v-else-if="bg === `scanner`" />
</template>
