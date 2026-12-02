import { computed, inject, provide, reactive, type InjectionKey } from 'vue'
import { DELIVERY_TASKS, demoDestinations } from '@/modules/data/demo-route'

export const PLANNED_FINISH_TIME = `12:40 PM`

/** Adds `minutes` to a `h:mm AM/PM` clock time; returns the input unchanged when it does not parse. */
export function addMinutesToClockTime(clock: string, minutes: number) {
  const match = /(\d+):(\d+) ?(AM|PM)/.exec(clock)
  if (!match) return clock
  const total = ((Number(match[1]) % 12) + (match[3] === `PM` ? 12 : 0)) * 60 + Number(match[2]) + minutes,
    hours = Math.floor(total / 60) % 24
  return `${hours % 12 || 12}:${String(total % 60).padStart(2, `0`)} ${hours >= 12 ? `PM` : `AM`}`
}

export interface RouteFinishEstimate {
  time: string
  delta: string
  late: boolean
}

export function estimateRouteFinish(delayMinutes = 0): RouteFinishEstimate {
  return {
    time: addMinutesToClockTime(PLANNED_FINISH_TIME, delayMinutes),
    delta: delayMinutes > 0 ? `+${delayMinutes} min` : `on plan`,
    late: delayMinutes > 0,
  }
}

export type RouteConfirmId = 'finish' | 'reopen' | 'delete' | 'duplicate'

export interface RouteConfirmDialog {
  title: string
  text: string
  confirm: string
  cancel: string
  icon: string
  tone: 'danger' | 'primary'
}

export const ROUTE_CONFIRM_DIALOGS: Record<RouteConfirmId, RouteConfirmDialog> = {
  finish: {
    title: `End Route Now?`,
    text: `12 destinations stay Pending. You can reopen the route later.`,
    confirm: `End Route`,
    cancel: `Keep Driving`,
    icon: `flag`,
    tone: `danger`,
  },
  reopen: {
    title: `Resume Route Now?`,
    text: `The route opens again with 12 pending destinations. Customers get ETA updates again.`,
    confirm: `Resume Route`,
    cancel: `Cancel`,
    icon: `refresh`,
    tone: `primary`,
  },
  delete: {
    title: `Delete Route?`,
    text: `Route 0001 and its 15 destinations are removed for you and dispatch. This cannot be undone.`,
    confirm: `Delete Route`,
    cancel: `Keep`,
    icon: `trash`,
    tone: `danger`,
  },
  duplicate: {
    title: `Duplicate Route?`,
    text: `A copy with the same 15 destinations opens as a new planned route. This route stays in your history.`,
    confirm: `Duplicate`,
    cancel: `Cancel`,
    icon: `copy`,
    tone: `primary`,
  },
}

export type DestinationStatus = 'pending' | 'completed' | 'failed'

export type RouteScreen = 'today' | 'route' | 'navigate' | 'arrival' | 'assets' | 'summary'

export type RouteSheetKind = 'task' | 'fail' | 'route' | 'confirm'

/** The bottom sheet open over the route screens. */
export interface RouteSheet {
  kind: RouteSheetKind
  /** Task being completed (`kind: 'task'`). */
  taskId?: string
  /** Dialog being confirmed (`kind: 'confirm'`). */
  id?: RouteConfirmId
}

/** Toast shown by the driver session; `undo` offers the Undo button, `action` a custom button label. */
export interface SessionToast {
  text: string
  undo: boolean
  action?: string
  /** The toast follows a route reopen; its action ends the route again. */
  reopen?: boolean
}

/** State saved before completing / failing a destination, restored by Undo. */
export interface RouteUndoSnapshot {
  current: number
  statuses: DestinationStatus[]
  reasons: (string | null)[]
}

/** State of the driver's route flow (one entry per demo destination in `statuses` / `reasons`). */
export interface RouteFlowState {
  screen: RouteScreen
  started: boolean
  ended: boolean
  /** Index of the current destination in `demoDestinations`. */
  current: number
  statuses: DestinationStatus[]
  /** Failure reason per destination (`null` unless failed). */
  reasons: (string | null)[]
  /** Proof-of-delivery tasks done at the current destination, by task id. */
  done: Record<string, boolean>
  sheet: RouteSheet | null
  /** Full-screen page open over the flow (e.g. `report`). */
  page: string | null
  /** Minutes the route runs behind plan. */
  delay: number
  list: boolean
  menu: boolean
  muted: boolean
  /** Number of package labels scanned at the current destination. */
  scanned: number
  /** Delivery code chosen at the current destination. */
  code: string | null
  toast: SessionToast | null
  undo: RouteUndoSnapshot | null
  /** Board jump target the flow was last reset to. */
  jump: string
}

export function createRouteFlow({ assetActions, assetFlow }: Pick<AssetFlowSession, 'assetActions' | 'assetFlow'>) {
  const createInitialState = (): RouteFlowState => ({
      screen: `today`,
      started: false,
      ended: false,
      current: 0,
      statuses: demoDestinations.map<DestinationStatus>(() => `pending`),
      reasons: demoDestinations.map<string | null>(() => null),
      done: {},
      sheet: null,
      page: null,
      delay: 0,
      list: false,
      menu: false,
      muted: false,
      scanned: 0,
      code: null,
      toast: null,
      undo: null,
      jump: `today`,
    }),
    flow = reactive(createInitialState())
  /** Id of the destination the asset flow was last entered for. */
  let assetsOpenedFor = -1
  let toastTimer: ReturnType<typeof setTimeout>
  function showToast(text: string, undo = false) {
    clearTimeout(toastTimer)
    flow.toast = {
      text,
      undo,
    }
    toastTimer = setTimeout(() => (flow.toast = null), 5e3)
  }
  const currentDestination = computed(() => demoDestinations[flow.current]),
    counts = computed(() => ({
      completed: flow.statuses.filter((status) => status === `completed`).length,
      failed: flow.statuses.filter((status) => status === `failed`).length,
      pending: flow.statuses.filter((status) => status === `pending`).length,
      total: demoDestinations.length,
    })),
    requiredLeft = computed(() => DELIVERY_TASKS.filter((task) => task.required && !flow.done[task.id]).length),
    upcoming = computed(() =>
      demoDestinations
        .map((destination, index) => ({
          d: destination,
          i: index,
        }))
        .filter(({ i: index }) => flow.statuses[index] === `pending` && index !== flow.current),
    )
  /** Index of the first pending destination at or after `from`, wrapping around; -1 when none is left. */
  function findNextPending(from: number) {
    for (let index = from; index < demoDestinations.length; index++)
      if (flow.statuses[index] === `pending`) return index
    for (let index = 0; index < from; index++) if (flow.statuses[index] === `pending`) return index
    return -1
  }
  function takeUndoSnapshot(): RouteUndoSnapshot {
    return {
      current: flow.current,
      statuses: [...flow.statuses],
      reasons: [...flow.reasons],
    }
  }
  function resolveCurrent(status: DestinationStatus, reason: string | null) {
    const street = currentDestination.value.street
    flow.undo = takeUndoSnapshot()
    flow.statuses[flow.current] = status
    flow.reasons[flow.current] = reason
    flow.done = {}
    flow.scanned = 0
    flow.code = null
    flow.sheet = null
    const next = findNextPending(flow.current + 1)
    if (next === -1) {
      flow.screen = `summary`
      flow.toast = null
    } else {
      flow.current = next
      flow.screen = `route`
      showToast(status === `completed` ? `${street} completed` : `${street} marked as failed`, true)
    }
  }
  const actions = {
    openRoute() {
      flow.screen = `route`
    },
    back() {
      flow.sheet = null
      if (flow.screen === `assets`) flow.screen = `arrival`
      else if (flow.screen === `arrival`) flow.screen = `navigate`
      else if (flow.screen === `navigate`) flow.screen = `route`
      else if (flow.screen === `route`) flow.screen = `today`
      else if (flow.screen === `summary`) flow.screen = `route`
    },
    startRoute() {
      flow.started = true
      flow.ended = false
      flow.screen = `route`
      showToast(`Route started. Customers got their ETA`)
    },
    navigate() {
      flow.screen = `navigate`
    },
    arrive() {
      flow.done = {}
      flow.scanned = 0
      flow.code = null
      flow.screen = `arrival`
    },
    /** Opens the asset flow of the current destination at `target` (an asset flow jump target). */
    openAssets(target = `list`) {
      flow.sheet = null
      const isNewDestination = assetsOpenedFor !== currentDestination.value.id
      assetsOpenedFor = currentDestination.value.id
      assetActions.enter(
        {
          name: currentDestination.value.street,
          index: counts.value.completed + counts.value.failed + 1,
          total: demoDestinations.length,
        },
        () => (flow.screen = `arrival`),
      )
      if (isNewDestination || target !== `list`) assetActions.jump(target)
      else assetFlow.screen = `list`
      flow.screen = `assets`
    },
    openTask(taskId: string) {
      flow.sheet = {
        kind: `task`,
        taskId,
      }
    },
    finishTask(taskId: string) {
      flow.done = {
        ...flow.done,
        [taskId]: true,
      }
      flow.sheet = null
    },
    setCode(code: string) {
      flow.code = code
      actions.finishTask(`code`)
    },
    reopened() {
      flow.ended = false
      flow.started = true
      flow.current = findNextPending(0)
      flow.delay = 12
      flow.screen = `route`
      flow.toast = {
        text: `Route resumed`,
        undo: false,
        action: `Undo`,
        reopen: true,
      }
    },
    openFail() {
      flow.sheet = {
        kind: `fail`,
      }
    },
    closeSheet() {
      flow.sheet = null
    },
    toggleMute() {
      flow.muted = !flow.muted
      clearTimeout(toastTimer)
      flow.toast = {
        text: flow.muted ? `Voice guidance muted` : `Voice guidance on`,
        undo: false,
        action: flow.muted ? `Unmute` : undefined,
      }
      toastTimer = setTimeout(() => (flow.toast = null), 5e3)
    },
    toastAction() {
      if (flow.toast?.action === `Unmute`) {
        flow.muted = false
        flow.toast = null
      } else if (flow.toast?.reopen) {
        clearTimeout(toastTimer)
        flow.toast = null
        flow.ended = true
        flow.started = false
        flow.delay = 0
        flow.screen = `summary`
      } else actions.undo()
    },
    openMenu() {
      flow.menu = true
    },
    closeMenu() {
      flow.menu = false
    },
    openRouteActions() {
      flow.sheet = {
        kind: `route`,
      }
    },
    openPage(page: string) {
      flow.sheet = null
      flow.page = page
    },
    closePage() {
      flow.page = null
    },
    routeAction(action: string) {
      flow.sheet = null
      if (action === `details`) flow.page = `report`
      else if (action === `finish` || action === `reopen` || action === `duplicate` || action === `delete`)
        flow.sheet = {
          kind: `confirm`,
          id: action,
        }
      else if (action === `search`) showToast(`Search in Route`)
      else if (action === `refresh`) showToast(`Route is up to date`)
      else if (action === `export`) showToast(`Route exported as CSV`)
    },
    confirmYes() {
      const sheet = flow.sheet
      flow.sheet = null
      if (sheet?.kind === `confirm`) {
        if (sheet.id === `finish`) {
          flow.ended = true
          flow.started = false
          flow.screen = `summary`
          flow.toast = null
        } else if (sheet.id === `reopen`) {
          actions.reopened()
          clearTimeout(toastTimer)
          toastTimer = setTimeout(() => (flow.toast = null), 5e3)
        } else if (sheet.id === `delete`) {
          Object.assign(flow, createInitialState())
          showToast(`Route deleted`)
        } else showToast(`Copy saved to Planned Routes`)
      }
    },
    complete() {
      resolveCurrent(`completed`, null)
    },
    fail(reason: string) {
      resolveCurrent(`failed`, reason)
    },
    undo() {
      if (flow.undo) {
        flow.current = flow.undo.current
        flow.statuses = flow.undo.statuses
        flow.reasons = flow.undo.reasons
        flow.undo = null
        flow.toast = null
        flow.screen = `arrival`
      }
    },
    shareEta() {
      showToast(`ETA sent to ${currentDestination.value.customer}`)
    },
    call() {
      showToast(`Calling ${currentDestination.value.customer}`)
    },
    endRoute() {
      flow.ended = true
      flow.started = false
      flow.screen = `today`
      showToast(`Route ended`)
    },
    reset() {
      Object.assign(flow, createInitialState())
      assetsOpenedFor = -1
    },
    /**
     * Resets the flow and jumps to a board state: `today`, `overview`, `summary-early`, `summary`,
     * `next`, `navigate`, `tasks`, `fail` or `assets` (anything else opens the arrival screen).
     */
    jump(target: string) {
      Object.assign(flow, createInitialState())
      assetsOpenedFor = -1
      flow.jump = target
      if (target !== `today`) {
        if (target === `overview`) flow.screen = `route`
        else {
          flow.started = true
          if (target === `summary-early`) {
            flow.statuses = demoDestinations.map<DestinationStatus>((_, index) => (index < 3 ? `completed` : `pending`))
            flow.current = 3
            flow.ended = true
            flow.screen = `summary`
          } else if (target === `summary`) {
            flow.statuses = demoDestinations.map<DestinationStatus>((_, index) =>
              index === 6 ? `failed` : `completed`,
            )
            flow.reasons = demoDestinations.map((_, index) => (index === 6 ? `Recipient Not Home` : null))
            flow.current = demoDestinations.length - 1
            flow.screen = `summary`
          } else {
            flow.statuses = demoDestinations.map<DestinationStatus>((_, index) => (index < 3 ? `completed` : `pending`))
            flow.current = 3
            flow.screen = target === `next` ? `route` : target === `navigate` ? `navigate` : `arrival`
            if (target === `tasks` || target === `fail` || target === `assets`) flow.scanned = 2
            if (target === `fail`)
              flow.sheet = {
                kind: `fail`,
              }
            if (target === `assets`) actions.openAssets()
          }
        }
      }
    },
  }
  return {
    flow,
    currentDestination,
    counts,
    requiredLeft,
    upcoming,
    finish: computed(() => estimateRouteFinish(flow.started ? flow.delay : 0)),
    actions,
  }
}

export type AssetIntent = 'drop' | 'pickup'

export interface AssetSpec {
  label: string
  value: string
}

/** A trailer or container handled at a yard destination. */
export interface StopAsset {
  id: string
  name: string
  /** Code printed on the asset plate, e.g. `R4M-TRL-426`. */
  code: string
  kind: string
  type: string
  features: string
  intent: AssetIntent
  /** Where to drop it off / pick it up. */
  place: string
  /** Time the asset arrived at the yard. */
  since?: string
  serial: string
  seal: string
  specs: AssetSpec[]
}

/** UI copy for one asset intent. */
export interface AssetIntentCopy {
  label: string
  section: string
  verb: string
  icon: string
  confirm: string
  scan: string
  where: string
}

export const STOP_ASSETS: StopAsset[] = [
  {
    id: `trl-426`,
    name: `Trailer 426`,
    code: `R4M-TRL-426`,
    kind: `trailer`,
    type: `53 ft dry van`,
    features: `Swing doors · air-ride`,
    intent: `drop`,
    place: `Door 12`,
    since: `7:12 AM`,
    serial: `TR-53-0426`,
    seal: `4418207`,
    specs: [
      {
        label: `Length`,
        value: `53 ft`,
      },
      {
        label: `Tare Weight`,
        value: `14,800 lb`,
      },
      {
        label: `Payload`,
        value: `45,000 lb`,
      },
    ],
  },
  {
    id: `cnt-118`,
    name: `Container 118`,
    code: `R4M-CNT-118`,
    kind: `container`,
    type: `20 ft dry container`,
    features: `Double doors · steel`,
    intent: `pickup`,
    place: `Yard C-07`,
    serial: `CN-20-0118`,
    seal: `4418311`,
    specs: [
      {
        label: `Length`,
        value: `20 ft`,
      },
      {
        label: `Tare Weight`,
        value: `4,850 lb`,
      },
      {
        label: `Payload`,
        value: `61,200 lb`,
      },
    ],
  },
  {
    id: `cnt-245`,
    name: `Container 245`,
    code: `R4M-CNT-245`,
    kind: `container`,
    type: `20 ft dry container`,
    features: `Double doors · steel`,
    intent: `pickup`,
    place: `Yard C-02`,
    serial: `CN-20-0245`,
    seal: `4417960`,
    specs: [
      {
        label: `Length`,
        value: `20 ft`,
      },
      {
        label: `Tare Weight`,
        value: `4,850 lb`,
      },
      {
        label: `Payload`,
        value: `61,200 lb`,
      },
    ],
  },
]

export const UNLISTED_ASSET: StopAsset = {
  id: `trl-512`,
  name: `Trailer 512`,
  code: `R4M-TRL-512`,
  kind: `trailer`,
  type: `53 ft reefer trailer`,
  features: `Reefer unit · air-ride`,
  intent: `drop`,
  place: `Yard B-04`,
  serial: `TR-53-0512`,
  seal: `4419054`,
  specs: [
    {
      label: `Length`,
      value: `53 ft`,
    },
    {
      label: `Tare Weight`,
      value: `16,400 lb`,
    },
    {
      label: `Payload`,
      value: `43,500 lb`,
    },
  ],
}

export const ASSET_INTENT_COPY: Record<AssetIntent, AssetIntentCopy> = {
  drop: {
    label: `Drop Off`,
    section: `To Drop Off`,
    verb: `Dropped off`,
    icon: `drop`,
    confirm: `Confirm Drop Off`,
    scan: `Scan to Drop Off`,
    where: `Leave at`,
  },
  pickup: {
    label: `Pick Up`,
    section: `To Pick Up`,
    verb: `Picked up`,
    icon: `pickup`,
    confirm: `Confirm Pickup`,
    scan: `Scan to Pick Up`,
    where: `Pick up from`,
  },
}

export const findAssetByCode = (code: string) => {
  const normalized = code.trim().toUpperCase()
  return [...STOP_ASSETS, UNLISTED_ASSET].find(
    (asset) => asset.code === normalized || asset.code.endsWith(`-${normalized}`),
  )
}

export type AssetScreen = 'list' | 'detail' | 'scanner'

export type AssetScanState = 'scanning' | 'manual' | 'matched' | 'problem'

export interface AssetChecks {
  seal: boolean
  damage: boolean
}

export interface AssetDoneEntry {
  /** Time the asset was handled. */
  at: string
}

/** State of the asset (yard) flow at the current destination. */
export interface AssetFlowState {
  screen: AssetScreen
  /** Screen to return to when the scanner closes. */
  from: AssetScreen
  /** Id of the asset shown on the detail screen. */
  selected: string
  scan: AssetScanState
  /** Id of the last scanned asset. */
  scanned: string | null
  /** Code the scanner viewfinder is aimed at. */
  aim: string
  /** Flashlight on. */
  light: boolean
  checks: AssetChecks
  /** Handled assets by asset id. */
  done: Record<string, AssetDoneEntry>
  toast: SessionToast | null
  /** Id of the last handled asset (for Undo). */
  undo: string | null
}

/** The destination the asset flow runs at (shown in its header). */
export interface StopContext {
  name: string
  index: number
  total: number
}

export function createAssetFlow() {
  const stop = reactive<StopContext>({
      name: `Riverside DC`,
      index: 4,
      total: 9,
    }),
    createInitialState = (): AssetFlowState => ({
      screen: `list`,
      from: `list`,
      selected: STOP_ASSETS[0].id,
      scan: `scanning`,
      scanned: null,
      aim: STOP_ASSETS[0].code,
      light: false,
      checks: {
        seal: true,
        damage: true,
      },
      done: {
        'cnt-245': {
          at: `9:32 AM`,
        },
      },
      toast: null,
      undo: null,
    }),
    assetFlow = reactive(createInitialState()),
    findAssetById = (id: string) => [...STOP_ASSETS, UNLISTED_ASSET].find((asset) => asset.id === id),
    selectedAsset = computed(() => findAssetById(assetFlow.selected) ?? STOP_ASSETS[0]),
    scannedAsset = computed(() => findAssetById(assetFlow.scanned)),
    pendingAssets = computed(() => STOP_ASSETS.filter((asset) => !assetFlow.done[asset.id])),
    doneAssets = computed(() => STOP_ASSETS.filter((asset) => assetFlow.done[asset.id])),
    assetGroups = computed(() =>
      ([`drop`, `pickup`] as const).map((intent) => ({
        intent,
        items: pendingAssets.value.filter((asset) => asset.intent === intent),
      })),
    )
  /** Called by `exit()`; set by the route flow when it opens the asset flow. */
  let onExit: (() => void) | null = null
  let toastTimer: ReturnType<typeof setTimeout>
  function showToast(text: string, undo = false) {
    clearTimeout(toastTimer)
    assetFlow.toast = {
      text,
      undo,
    }
    toastTimer = setTimeout(() => (assetFlow.toast = null), 5e3)
  }
  /** Code the scanner aims at by default: the first pending asset, else the unlisted one. */
  function defaultAimCode() {
    return pendingAssets.value[0]?.code ?? UNLISTED_ASSET.code
  }
  const assetActions = {
    enter(context: StopContext, exitHandler: () => void) {
      Object.assign(stop, context)
      onExit = exitHandler
      assetFlow.toast = null
    },
    exit() {
      assetFlow.toast = null
      if (onExit) onExit()
      else assetActions.reset()
    },
    open(assetId: string) {
      assetFlow.selected = assetId
      assetFlow.screen = `detail`
    },
    back() {
      assetFlow.screen = `list`
    },
    openScanner(asset?: StopAsset) {
      assetFlow.from = assetFlow.screen
      assetFlow.aim = asset && !assetFlow.done[asset.id] ? asset.code : defaultAimCode()
      assetFlow.scan = `scanning`
      assetFlow.scanned = null
      assetFlow.screen = `scanner`
    },
    closeScanner() {
      assetFlow.scan = `scanning`
      assetFlow.screen = assetFlow.from
    },
    toggleLight() {
      assetFlow.light = !assetFlow.light
    },
    manual() {
      assetFlow.scan = `manual`
    },
    /** Handles a scanned or typed code; returns false when it matches no known asset. */
    scan(code: string) {
      const asset = findAssetByCode(code)
      if (!asset) return false
      assetFlow.scanned = asset.id
      assetFlow.checks = {
        seal: true,
        damage: true,
      }
      const isExpected = STOP_ASSETS.some((stopAsset) => stopAsset.id === asset.id) && !assetFlow.done[asset.id]
      assetFlow.scan = isExpected ? `matched` : `problem`
      return true
    },
    rescan() {
      assetFlow.scanned = null
      assetFlow.aim = defaultAimCode()
      assetFlow.scan = `scanning`
    },
    toggleCheck(check: keyof AssetChecks) {
      assetFlow.checks[check] = !assetFlow.checks[check]
    },
    confirm() {
      const asset = scannedAsset.value
      if (!asset) return
      assetFlow.done = {
        ...assetFlow.done,
        [asset.id]: {
          at: `9:41 AM`,
        },
      }
      assetFlow.undo = asset.id
      assetFlow.scanned = null
      assetFlow.scan = `scanning`
      assetFlow.screen = `list`
      const copy = ASSET_INTENT_COPY[asset.intent]
      showToast(
        `${asset.name} ${copy.verb.toLowerCase()} ${asset.intent === `drop` ? `at` : `from`} ${asset.place}`,
        true,
      )
    },
    undo() {
      if (!assetFlow.undo) return
      const { [assetFlow.undo]: undoneEntry, ...remaining } = assetFlow.done
      assetFlow.done = remaining
      assetFlow.undo = null
      assetFlow.toast = null
    },
    report(asset?: StopAsset) {
      showToast(`Problem with ${asset?.name ?? `the asset`} sent to dispatch`)
      if (assetFlow.screen === `scanner`) assetActions.rescan()
    },
    reset() {
      Object.assign(assetFlow, createInitialState())
    },
    /** Resets the flow and jumps to `list`, `detail`, `matched`, `problem` (anything else opens the scanner). */
    jump(target: string) {
      Object.assign(assetFlow, createInitialState())
      if (target !== `list`) {
        if (target === `detail`) assetFlow.screen = `detail`
        else {
          assetFlow.screen = `scanner`
          if (target === `matched`) assetActions.scan(STOP_ASSETS[0].code)
          if (target === `problem`) assetActions.scan(UNLISTED_ASSET.code)
        }
      }
    },
  }
  return {
    STOP: stop,
    assetFlow,
    selectedAsset,
    scannedAsset,
    pendingAssets,
    doneAssets,
    assetGroups,
    assetActions,
    assetJump: computed(() =>
      assetFlow.screen === `scanner`
        ? assetFlow.scan === `matched` || assetFlow.scan === `problem`
          ? assetFlow.scan
          : `scanner`
        : assetFlow.screen,
    ),
  }
}

export type AssetFlowSession = ReturnType<typeof createAssetFlow>

export type RouteFlowSession = ReturnType<typeof createRouteFlow>

export function createDriverSession() {
  const assetSession = createAssetFlow()
  return {
    ...assetSession,
    ...createRouteFlow(assetSession),
  }
}

/** Everything the driver app screens share: the route flow and the asset flow. */
export type DriverSession = ReturnType<typeof createDriverSession>

export const DRIVER_SESSION_KEY: InjectionKey<DriverSession> = Symbol(`session`)

export const provideDriverSession = (session: DriverSession) => provide(DRIVER_SESSION_KEY, session)

export const useDriverSession = () => inject(DRIVER_SESSION_KEY)

export const useOptionalDriverSession = () => inject(DRIVER_SESSION_KEY, null)
