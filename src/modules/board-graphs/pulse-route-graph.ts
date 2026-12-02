import type { Component } from 'vue'
import { demoDestinations } from '@/modules/data/demo-route'
import Pulse from '@/components/concepts/pulse/Pulse.vue'
import PuoAssets from '@/components/concepts/pulse/PuoAssets.vue'
import PuoDay from '@/components/concepts/pulse/PuoDay.vue'
import PuoDriver from '@/components/concepts/pulse/PuoDriver.vue'
import PuoMap from '@/components/concepts/pulse/PuoMap.vue'
import PuoNav from '@/components/concepts/pulse/PuoNav.vue'
import PuoOver from '@/components/concepts/pulse/PuoOver.vue'
import PuoPlan from '@/components/concepts/pulse/PuoPlan.vue'
import type { BoardEdge, BoardGraph, BoardGraphNode, ScreenView, ViewProps } from '@/types/models'

export const PULSE_ROUTE_BOARD_ROWS = [2.3, 3.45, 4.6, 5.75, 6.9, 8.05, 9.2]

/** A pulse route node; `rowIndex` indexes `PULSE_ROUTE_BOARD_ROWS`. */
export const pulseRouteNode = (
  id: string,
  title: string,
  column: number,
  rowIndex: number,
  component: Component,
  props: ViewProps = {},
): BoardGraphNode => ({
  id,
  title,
  view: {
    component,
    props,
  },
  c: column,
  r: PULSE_ROUTE_BOARD_ROWS[rowIndex],
})

/** A node showing a `PuoOver` overlay (menu, sheet or dialog) over an underlay screen given in `props.under`. */
export const pulseOverlayNode = (id: string, title: string, column: number, rowIndex: number, props: ViewProps) =>
  pulseRouteNode(id, title, column, rowIndex, PuoOver, props)

export const pulseMainUnderlay = (screen: string): ScreenView => ({
  component: Pulse,
  props: {
    screen,
  },
})

export const pulsePlanUnderlay = (screen: string): ScreenView => ({
  component: PuoPlan,
  props: {
    screen,
  },
})

export const pulseNavUnderlay = (screen: string): ScreenView => ({
  component: PuoNav,
  props: {
    screen,
  },
})

export const pulseRouteEdge = (from: string, to: string, label: string): BoardEdge => ({
  from,
  to,
  label,
})

export const pulseRouteGraph: BoardGraph = {
  nodes: [
    pulseRouteNode(`puo-day-empty`, `Day · No Route`, 0, 0, PuoDay, {
      screen: `empty`,
    }),
    pulseRouteNode(`puo-new-route`, `New Route`, 1, 0, PuoPlan, {
      screen: `new`,
    }),
    pulseRouteNode(`puo-add`, `Add Destination`, 2, 0, PuoPlan, {
      screen: `add`,
    }),
    pulseRouteNode(`puo-added`, `Destination Added`, 3, 0, PuoPlan, {
      screen: `added`,
    }),
    pulseRouteNode(`puo-plan-list`, `Review and Plan`, 4, 0, PuoPlan, {
      screen: `list`,
    }),
    pulseRouteNode(`puo-map-planned`, `Map · Route Planned`, 5, 0, PuoMap, {
      screen: `planned`,
    }),
    pulseRouteNode(`puo-days`, `Day · Route in Progress`, 0, 1, PuoDay, {
      screen: `days`,
    }),
    pulseRouteNode(`puo-map-live`, `Map · Route in Progress`, 1, 1, PuoMap, {
      screen: `live`,
    }),
    pulseRouteNode(`puo-stop-map`, `Destination on the Map`, 2, 1, PuoMap, {
      screen: `stop`,
    }),
    pulseOverlayNode(`puo-nav-with`, `Navigate With`, 3, 1, {
      kind: `menu`,
      under: pulseMainUnderlay(`stop`),
      title: `Navigate with`,
      sub: `To 200 E 61st St · ETA 09:55`,
      groups: [
        {
          items: [
            {
              icon: `navigate`,
              label: `Route4Me Navigation`,
              hint: `Keeps the day timeline live`,
              value: `09:55`,
              tone: `go`,
              chevron: true,
            },
            {
              icon: `map`,
              label: `Google Maps`,
              chevron: true,
            },
            {
              icon: `navigate`,
              label: `Waze`,
              chevron: true,
            },
            {
              icon: `map`,
              label: `HERE WeGo`,
              chevron: true,
            },
            {
              icon: `locate`,
              label: `Uber`,
              chevron: true,
            },
            {
              icon: `truck`,
              label: `CoPilot GPS`,
              chevron: true,
            },
          ],
        },
      ],
      remember: true,
    }),
    pulseOverlayNode(`puo-actions`, `Route Actions`, 4, 1, {
      kind: `menu`,
      under: {
        component: PuoMap,
        props: {
          screen: `live`,
        },
      },
      title: `Route 0001`,
      sub: `3 of 15 done · back at 12:40`,
      groups: [
        {
          items: [
            {
              icon: `search`,
              label: `Search in route`,
            },
            {
              icon: `refresh`,
              label: `Refresh route`,
              hint: `Get dispatch changes`,
              value: `09:48`,
            },
            {
              icon: `edit`,
              label: `Edit route`,
              chevron: true,
            },
          ],
        },
        {
          cap: `More`,
          items: [
            {
              icon: `copy`,
              label: `Duplicate route`,
            },
            {
              icon: `export`,
              label: `Export route`,
            },
            {
              icon: `route`,
              label: `Plan new route`,
            },
          ],
        },
        {
          items: [
            {
              icon: `flag`,
              label: `Finish route`,
              hint: `12 destinations left`,
              tone: `bad`,
            },
          ],
        },
      ],
    }),
    pulseOverlayNode(`puo-stop-actions`, `Destination Actions`, 5, 1, {
      kind: `menu`,
      under: pulseMainUnderlay(`stop`),
      title: `200 E 61st St`,
      sub: `Sam Okafor · window 10–11 AM`,
      groups: [
        {
          items: [
            {
              icon: `navigate`,
              label: `Navigate`,
              value: `09:55`,
              tone: `go`,
            },
            {
              icon: `flag`,
              label: `Arrived`,
              hint: `Mark it now if not detected`,
            },
          ],
        },
        {
          items: [
            {
              icon: `info`,
              label: `Destination info`,
              hint: `Order, receipt, visit times`,
              chevron: true,
            },
            {
              icon: `share`,
              label: `Share ETA`,
              hint: `Texts Sam Okafor`,
              value: `09:55`,
            },
            {
              icon: `note`,
              label: `Notes`,
              hint: `Leave with the doorman if no answer`,
            },
            {
              icon: `scan`,
              label: `Scan label code`,
              value: `0 of 3`,
            },
          ],
        },
      ],
    }),
    pulseOverlayNode(`puo-end`, `End Route Early`, 6, 1, {
      kind: `confirm`,
      under: pulseMainUnderlay(`route`),
      icon: `flag`,
      danger: true,
      title: `End route early?`,
      text: `Route 0001 closes now. Its 12 remaining destinations stay Pending and you can no longer complete them on this route.`,
      facts: [
        {
          k: `Completed`,
          v: `3`,
          tone: `ok`,
        },
        {
          k: `Failed`,
          v: `0`,
        },
        {
          k: `Pending`,
          v: `12`,
          tone: `warn`,
        },
      ],
      cancel: `Keep driving`,
      confirm: `End route`,
    }),
    pulseRouteNode(`puo-ended`, `Route Ended`, 7, 1, PuoDay, {
      screen: `ended`,
    }),
    pulseRouteNode(`puo-stops`, `Destinations by Time`, 0, 2, PuoDriver, {
      screen: `stops`,
    }),
    pulseRouteNode(`puo-pod`, `Proof of Delivery`, 1, 2, PuoDriver, {
      screen: `pod`,
    }),
    pulseRouteNode(`puo-sign`, `Signature`, 2, 2, PuoDriver, {
      screen: `sign`,
    }),
    pulseOverlayNode(`puo-code`, `Delivery Code`, 3, 2, {
      kind: `radio`,
      under: {
        component: PuoDriver,
        props: {
          screen: `pod`,
        },
      },
      time: `9:57`,
      title: `Delivery code`,
      sub: `200 E 61st St · where the package was left`,
      options: [
        {
          icon: `door`,
          label: `Front door`,
          hint: `Delivered to the front door`,
          value: `FDR`,
        },
        {
          icon: `door`,
          label: `Back door`,
          hint: `Delivered to the back door`,
          value: `BDR`,
        },
        {
          icon: `door`,
          label: `Side door`,
          hint: `Delivered to the side door`,
          value: `SDR`,
        },
        {
          icon: `lock`,
          label: `Lockbox`,
          hint: `Delivered to the lockbox`,
          value: `LBX`,
        },
        {
          icon: `clock`,
          label: `8:30 release`,
          hint: `Early release at 8:30 AM`,
          value: `EAR`,
        },
        {
          icon: `note`,
          label: `Other`,
          hint: `Describe it in a driver note`,
          value: `OTH`,
        },
      ],
      confirm: `Set delivery code`,
    }),
    pulseRouteNode(`puo-photo`, `Proof Photo`, 4, 2, PuoDriver, {
      screen: `photo`,
    }),
    pulseRouteNode(`puo-scan`, `Scan Package Labels`, 5, 2, PuoDriver, {
      screen: `scan`,
    }),
    pulseRouteNode(`puo-fail`, `Can't Deliver`, 6, 2, PuoDriver, {
      screen: `fail`,
    }),
    pulseOverlayNode(`puo-scan-miss`, `Finish With Missing Label`, 7, 2, {
      kind: `radio`,
      under: {
        component: PuoDriver,
        props: {
          screen: `scan`,
        },
      },
      time: `9:56`,
      title: `Finish with 1 missing?`,
      sub: `R4M-${demoDestinations[3].orderId}-3 is not scanned`,
      options: [
        {
          icon: `scan`,
          label: `Label damaged`,
          hint: `The barcode cannot be read`,
        },
        {
          icon: `truck`,
          label: `Not on the vehicle`,
          hint: `The package was not loaded`,
        },
        {
          icon: `box-x`,
          label: `Wrong package`,
          hint: `Another order is in its place`,
        },
        {
          icon: `note`,
          label: `Other`,
          hint: `Describe it in a driver note`,
        },
      ],
      confirm: `Finish scan · 2 of 3`,
    }),
    pulseRouteNode(`puo-assets`, `Assets · Yard`, 0, 3, PuoAssets, {
      screen: `list`,
    }),
    pulseRouteNode(`puo-asset`, `Asset Detail`, 1, 3, PuoAssets, {
      screen: `asset`,
    }),
    pulseRouteNode(`puo-ascan`, `Scan Asset`, 2, 3, PuoAssets, {
      screen: `scan`,
    }),
    pulseRouteNode(`puo-amatch`, `Asset Matched`, 3, 3, PuoAssets, {
      screen: `match`,
    }),
    pulseRouteNode(`puo-awrong`, `Wrong Asset`, 4, 3, PuoAssets, {
      screen: `wrong`,
    }),
    pulseRouteNode(`puo-nav-live`, `Driving · Live Map`, 0, 4, PuoNav, {
      screen: `live`,
    }),
    pulseRouteNode(`puo-nav-muted`, `Driving · Muted`, 1, 4, PuoNav, {
      screen: `muted`,
    }),
    pulseRouteNode(`puo-nav-pan`, `Driving · Free Pan`, 2, 4, PuoNav, {
      screen: `pan`,
    }),
    pulseRouteNode(`puo-nav-overview`, `Driving · Route Overview`, 3, 4, PuoNav, {
      screen: `overview`,
    }),
    pulseOverlayNode(`puo-nav-exit`, `Exit Navigation`, 4, 4, {
      kind: `confirm`,
      under: pulseNavUnderlay(`live`),
      time: `9:51`,
      icon: `navigate`,
      title: `Exit navigation?`,
      text: `You can resume guidance from the destination at any time. Your ETA keeps updating.`,
      cancel: `Continue`,
      confirm: `Exit`,
    }),
    pulseRouteNode(`puo-edit`, `Edit Route`, 0, 5, PuoPlan, {
      screen: `edit`,
    }),
    pulseOverlayNode(`puo-edit-menu`, `Edit Route · Menu`, 1, 5, {
      kind: `menu`,
      under: pulsePlanUnderlay(`edit`),
      time: `9:52`,
      title: `Edit route`,
      sub: `Route 0001 · 15 destinations`,
      groups: [
        {
          items: [
            {
              icon: `route`,
              label: `Re-optimize route`,
              hint: `Find the fastest order again`,
              value: `−9 min`,
              tone: `go`,
            },
            {
              icon: `sliders`,
              label: `Route settings`,
              hint: `Name, start time, route end`,
              chevron: true,
            },
            {
              icon: `refresh`,
              label: `Refresh route`,
            },
            {
              icon: `search`,
              label: `Search in route`,
            },
          ],
        },
        {
          cap: `Addresses`,
          items: [
            {
              icon: `drop`,
              label: `Import addresses`,
              chevron: true,
            },
            {
              icon: `export`,
              label: `Export route`,
            },
            {
              icon: `plus`,
              label: `Plan new route`,
            },
          ],
        },
        {
          items: [
            {
              icon: `trash`,
              label: `Delete route`,
              tone: `bad`,
            },
          ],
        },
      ],
    }),
    pulseOverlayNode(`puo-import`, `Import Addresses`, 2, 5, {
      kind: `menu`,
      under: pulsePlanUnderlay(`edit`),
      time: `9:52`,
      title: `Import addresses`,
      sub: `Add many destinations at once`,
      groups: [
        {
          items: [
            {
              icon: `export`,
              label: `Upload CSV or XLS file`,
              hint: `From this phone`,
              chevron: true,
            },
            {
              icon: `layers`,
              label: `Import from Google Drive`,
              chevron: true,
            },
            {
              icon: `box`,
              label: `Import from Dropbox`,
              chevron: true,
            },
          ],
        },
      ],
      foot: `Download route template`,
    }),
    pulseOverlayNode(`puo-reopt`, `Re-optimizing`, 3, 5, {
      kind: `progress`,
      under: pulsePlanUnderlay(`edit`),
      time: `9:52`,
      title: `Please wait`,
      sub: `Planning route`,
    }),
    pulseOverlayNode(`puo-del-route`, `Delete Route`, 4, 5, {
      kind: `confirm`,
      under: pulsePlanUnderlay(`edit`),
      time: `9:52`,
      icon: `trash`,
      danger: true,
      title: `Delete this route?`,
      text: `Route 0001 and its 15 destinations are removed for you and dispatch. This cannot be undone.`,
      cancel: `Keep`,
      confirm: `Delete route`,
    }),
    pulseOverlayNode(`puo-date`, `Start Date`, 5, 5, {
      kind: `date`,
      title: `Thursday, November 12`,
      sub: `Start date`,
      under: pulsePlanUnderlay(`new`),
      time: `7:32`,
    }),
    pulseOverlayNode(`puo-time`, `Start Time`, 6, 5, {
      kind: `time`,
      title: `Route start time`,
      sub: `Thu, Nov 12`,
      under: pulsePlanUnderlay(`new`),
      time: `7:32`,
    }),
    pulseRouteNode(`puo-edit-map`, `Edit Route · Map Hint`, 7, 5, PuoMap, {
      screen: `hint`,
    }),
    pulseOverlayNode(`puo-voice`, `Voice Address`, 0, 6, {
      kind: `voice`,
      title: `Speak an address`,
      sub: `Adds a destination to Route 0001`,
      under: pulsePlanUnderlay(`add`),
      time: `7:35`,
    }),
    pulseRouteNode(`puo-addr-scan`, `Scan Address`, 1, 6, PuoPlan, {
      screen: `scan`,
    }),
    pulseOverlayNode(`puo-scan-mode`, `Scan Address · Mode`, 2, 6, {
      kind: `radio`,
      under: pulsePlanUnderlay(`scan`),
      time: `9:52`,
      title: `Scanning mode`,
      sub: `Address scanner`,
      options: [
        {
          icon: `camera`,
          label: `Manual`,
          hint: `Tap capture once it is found`,
        },
        {
          icon: `scan`,
          label: `Automatic`,
          hint: `Captures by itself once found`,
        },
      ],
    }),
    pulseOverlayNode(`puo-dest-menu`, `Destination Menu`, 3, 6, {
      kind: `menu`,
      under: pulsePlanUnderlay(`edit`),
      time: `9:52`,
      title: `1275 1st Ave`,
      sub: `Lena Brooks · arrive 10:08`,
      groups: [
        {
          items: [
            {
              icon: `edit`,
              label: `Edit destination`,
              hint: `Address, type, time, notes`,
              chevron: true,
            },
          ],
        },
        {
          cap: `Move in the day`,
          items: [
            {
              icon: `home`,
              label: `Make start`,
            },
            {
              icon: `chevron-left`,
              label: `Make first`,
              hint: `Right after 200 E 61st St`,
              value: `+4 min`,
            },
            {
              icon: `flag`,
              label: `Make last`,
              hint: `Arrive 12:34`,
              value: `+11 min`,
            },
            {
              icon: `clock`,
              label: `Move to another place…`,
              chevron: true,
            },
          ],
        },
        {
          items: [
            {
              icon: `trash`,
              label: `Delete destination`,
              tone: `bad`,
            },
          ],
        },
      ],
    }),
    pulseOverlayNode(`puo-slot`, `Move to Another Place`, 4, 6, {
      kind: `slot`,
      under: pulsePlanUnderlay(`edit`),
      time: `9:52`,
      title: `Move 1275 1st Ave`,
      sub: `Now after 200 E 61st St · arrive 10:08`,
      selected: 2,
      slots: [
        {
          label: `Before 200 E 61st St`,
          eta: `10:00`,
        },
        {
          label: `After 200 E 61st St`,
          eta: `10:08`,
          here: true,
        },
        {
          label: `After 1430 2nd Ave`,
          eta: `10:26`,
        },
        {
          label: `After 301 E 79th St`,
          eta: `10:39`,
        },
        {
          label: `After 1700 York Ave`,
          eta: `10:53`,
        },
        {
          label: `After 55 E 96th St`,
          eta: `11:07`,
        },
        {
          label: `After 20 W 95th St`,
          eta: `11:22`,
        },
        {
          label: `After 250 W 85th St`,
          eta: `11:36`,
        },
        {
          label: `After 101 W 72nd St`,
          eta: `11:50`,
        },
        {
          label: `After 1865 Broadway`,
          eta: `12:05`,
          late: `+5 min`,
        },
        {
          label: `After 350 W 57th St`,
          eta: `12:19`,
          late: `+19 min`,
        },
        {
          label: `After 500 8th Ave`,
          eta: `12:34`,
          late: `+34 min`,
        },
      ],
      text: `Other destinations shift to make room. Optimization keeps this place locked.`,
      confirm: `Move · back at 12:43`,
    }),
    pulseOverlayNode(`puo-del-dest`, `Delete Destination`, 5, 6, {
      kind: `confirm`,
      under: pulsePlanUnderlay(`edit`),
      time: `9:52`,
      icon: `trash`,
      danger: true,
      title: `Delete this destination?`,
      text: `1275 1st Ave is removed from Route 0001. The order of the other destinations stays the same.`,
      facts: [
        {
          k: `Back at`,
          v: `12:38`,
          tone: `ok`,
        },
        {
          k: `Saves`,
          v: `8 min`,
          tone: `ok`,
        },
        {
          k: `Destinations`,
          v: `14`,
        },
      ],
      cancel: `Keep`,
      confirm: `Delete`,
    }),
    pulseOverlayNode(`puo-start-menu`, `Start Point Menu`, 6, 6, {
      kind: `menu`,
      under: pulsePlanUnderlay(`edit`),
      time: `9:52`,
      title: `Start point`,
      sub: `20 W 34th St · left 09:02`,
      groups: [
        {
          items: [
            {
              icon: `edit`,
              label: `Edit start point`,
              chevron: true,
            },
            {
              icon: `locate`,
              label: `Use my location`,
            },
          ],
        },
      ],
    }),
  ],
  edges: [
    pulseRouteEdge(`puo-day-empty`, `puo-new-route`, `Plan new route`),
    pulseRouteEdge(`puo-new-route`, `puo-add`, `Confirm`),
    pulseRouteEdge(`puo-add`, `puo-added`, `Select address`),
    pulseRouteEdge(`puo-added`, `puo-add`, `Add next`),
    pulseRouteEdge(`puo-added`, `puo-plan-list`, `Go to route`),
    pulseRouteEdge(`puo-plan-list`, `puo-map-planned`, `Hold to plan`),
    pulseRouteEdge(`puo-map-planned`, `c-route`, `Start route`),
    pulseRouteEdge(`puo-days`, `c-route`, `Resume route`),
    pulseRouteEdge(`c-route`, `puo-map-live`, `Map`),
    pulseRouteEdge(`puo-map-live`, `puo-actions`, `⋯`),
    pulseRouteEdge(`puo-map-live`, `puo-stops`, `List`),
    pulseRouteEdge(`c-stop`, `puo-stop-map`, `Map`),
    pulseRouteEdge(`c-stop`, `puo-nav-with`, `Navigate`),
    pulseRouteEdge(`c-stop`, `puo-stop-actions`, `⋯`),
    pulseRouteEdge(`puo-nav-with`, `c-nav`, `Route4Me`),
    pulseRouteEdge(`puo-actions`, `puo-end`, `Finish route`),
    pulseRouteEdge(`puo-end`, `puo-ended`, `End route`),
    pulseRouteEdge(`puo-actions`, `puo-edit`, `Edit route`),
    pulseRouteEdge(`puo-stops`, `puo-pod`, `Arrived`),
    pulseRouteEdge(`c-arrive`, `puo-pod`, `Order details`),
    pulseRouteEdge(`puo-pod`, `puo-sign`, `Sign`),
    pulseRouteEdge(`puo-pod`, `puo-code`, `Delivery code`),
    pulseRouteEdge(`puo-pod`, `puo-photo`, `Photo`),
    pulseRouteEdge(`puo-pod`, `puo-fail`, `Can't deliver`),
    pulseRouteEdge(`puo-nav-live`, `puo-scan`, `Arrived`),
    pulseRouteEdge(`puo-scan`, `c-arrive`, `Last label scanned`),
    pulseRouteEdge(`puo-scan`, `puo-scan-miss`, `Finish with 1 missing`),
    pulseRouteEdge(`puo-stop-actions`, `pua-info`, `Destination info`),
    pulseRouteEdge(`puo-ended`, `puo-assets`, `At the depot yard`),
    pulseRouteEdge(`puo-assets`, `puo-asset`, `Open asset`),
    pulseRouteEdge(`puo-asset`, `puo-ascan`, `Scan to drop off`),
    pulseRouteEdge(`puo-ascan`, `puo-amatch`, `Expected asset`),
    pulseRouteEdge(`puo-ascan`, `puo-awrong`, `Unknown asset`),
    pulseRouteEdge(`c-nav`, `puo-nav-live`, `Map loaded`),
    pulseRouteEdge(`puo-nav-live`, `puo-nav-muted`, `Sound off`),
    pulseRouteEdge(`puo-nav-muted`, `puo-nav-pan`, `Pan map`),
    pulseRouteEdge(`puo-nav-pan`, `puo-nav-overview`, `Route overview`),
    pulseRouteEdge(`puo-nav-live`, `puo-nav-exit`, `Close`),
    pulseRouteEdge(`puo-edit`, `puo-edit-menu`, `⋯`),
    pulseRouteEdge(`puo-edit-menu`, `puo-import`, `Import addresses`),
    pulseRouteEdge(`puo-edit-menu`, `puo-reopt`, `Re-optimize`),
    pulseRouteEdge(`puo-edit-menu`, `puo-del-route`, `Delete route`),
    pulseRouteEdge(`puo-edit-menu`, `puo-new-route`, `Route settings`),
    pulseRouteEdge(`puo-new-route`, `puo-date`, `Start date`),
    pulseRouteEdge(`puo-new-route`, `puo-time`, `Start time`),
    pulseRouteEdge(`puo-edit`, `puo-time`, `Start time`),
    pulseRouteEdge(`puo-edit`, `puo-edit-map`, `Map`),
    pulseRouteEdge(`puo-edit`, `puo-voice`, `Mic`),
    pulseRouteEdge(`puo-edit`, `puo-addr-scan`, `Camera`),
    pulseRouteEdge(`puo-addr-scan`, `puo-scan-mode`, `Mode`),
    pulseRouteEdge(`puo-edit`, `puo-dest-menu`, `Destination ⋯`),
    pulseRouteEdge(`puo-dest-menu`, `puo-slot`, `Move to another place`),
    pulseRouteEdge(`puo-dest-menu`, `puo-del-dest`, `Delete`),
    pulseRouteEdge(`puo-edit`, `puo-start-menu`, `Start ⋯`),
  ],
}
