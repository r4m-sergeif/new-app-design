<script setup lang="ts">
import { computed } from 'vue'
import { demoRoute } from '@/modules/data/demo-route'
import ModalSheet from '@/components/ui/ModalSheet.vue'
import ActionRow from '@/components/ui/ActionRow.vue'

interface RouteActionItem {
  id: string
  icon: string
  label: string
  hint?: string
  tone?: string
  chevron?: boolean
}

interface RouteActionGroup {
  label?: string
  danger?: boolean
  items: RouteActionItem[]
}

const props = withDefaults(
  defineProps<{
    state?: string
    pending?: number
  }>(),
  {
    state: `started`,
    pending: 12,
  },
)
defineEmits<{
  pick: [id: string]
  close: []
}>()
const groups = computed<RouteActionGroup[]>(() => {
  const detailsAction: RouteActionItem = {
    id: `details`,
    icon: `info`,
    label: `Route Details`,
    hint: `Timeline, distance, load, pay`,
    tone: `primary`,
    chevron: true,
  }
  const moreActions: RouteActionItem[] = [
    {
      id: `duplicate`,
      icon: `copy`,
      label: `Duplicate Route`,
      hint: `Closes this route and opens a copy`,
    },
    {
      id: `export`,
      icon: `export`,
      label: `Export Route`,
      hint: `CSV or PDF`,
      chevron: true,
    },
    {
      id: `plan`,
      icon: `plus`,
      label: `Plan New Route`,
      chevron: true,
    },
  ]
  return props.state === `ended`
    ? [
        {
          items: [
            {
              id: `reopen`,
              icon: `refresh`,
              label: `Reopen Route`,
              hint: `${props.pending} destinations still pending`,
              tone: `primary`,
            },
            {
              id: `search`,
              icon: `search`,
              label: `Search in Route`,
              tone: `primary`,
            },
          ],
        },
        {
          label: `More`,
          items: [
            {
              ...detailsAction,
              tone: undefined,
            },
            ...moreActions,
          ],
        },
      ]
    : props.state === `planned`
      ? [
          {
            items: [
              detailsAction,
              {
                id: `search`,
                icon: `search`,
                label: `Search in Route`,
                tone: `primary`,
              },
              {
                id: `edit`,
                icon: `edit`,
                label: `Edit Route`,
                hint: `Change destinations or order`,
                tone: `primary`,
                chevron: true,
              },
            ],
          },
          {
            label: `More`,
            items: moreActions,
          },
          {
            danger: true,
            items: [
              {
                id: `delete`,
                icon: `trash`,
                label: `Delete Route`,
                hint: `Asks before removing it`,
                tone: `danger`,
              },
            ],
          },
        ]
      : [
          {
            items: [
              detailsAction,
              {
                id: `search`,
                icon: `search`,
                label: `Search in Route`,
                hint: `Find by address or name`,
                tone: `primary`,
              },
              {
                id: `refresh`,
                icon: `refresh`,
                label: `Refresh Route`,
                hint: `Get the latest from dispatch`,
                tone: `primary`,
              },
              {
                id: `edit`,
                icon: `edit`,
                label: `Edit Route`,
                hint: `Change destinations or order`,
                tone: `primary`,
                chevron: true,
              },
            ],
          },
          {
            label: `More`,
            items: moreActions,
          },
          {
            danger: true,
            items: [
              {
                id: `finish`,
                icon: `flag`,
                label: `End Route`,
                hint: `${props.pending} destinations stay Pending`,
                tone: `danger`,
              },
            ],
          },
        ]
})
const subtitle = computed(() => (props.state === `ended` ? `${demoRoute.short} · ended early` : demoRoute.name))
</script>

<template>
  <ModalSheet title="Route Actions" :subtitle="subtitle" @close="$emit(`close`)">
    <template v-for="(group, groupIndex) in groups" :key="groupIndex">
      <p v-if="group.label" class="label">{{ group.label }}</p>
      <div class="group" :class="{ 'group--danger': group.danger }">
        <ActionRow
          v-for="action in group.items"
          :key="action.id"
          :icon="action.icon"
          :label="action.label"
          :hint="action.hint"
          :tone="action.tone"
          :chevron="action.chevron"
          @click="$emit(`pick`, action.id)"
        />
      </div>
    </template>
  </ModalSheet>
</template>

<style scoped>
.label {
  color: var(--c-text-3);
  margin: 4px 0 8px;
  font-family: var(--ts-caption-strong-family);
  font-size: var(--ts-caption-strong-size);
  font-weight: var(--ts-caption-strong-weight);
  line-height: var(--ts-caption-strong-lh);
  letter-spacing: var(--ts-caption-strong-ls);
  text-transform: var(--ts-caption-strong-tt);
}
.group {
  border: var(--card-border);
  border-radius: var(--r-card);
  background: var(--c-surface);
  box-shadow: var(--shadow-card);
  margin-bottom: 16px;
  overflow: hidden;
}
.group--danger {
  margin: 24px 0 14px;
}
</style>
