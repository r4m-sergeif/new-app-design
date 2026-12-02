import type { Component } from 'vue'
import Daylight from '@/components/concepts/daylight/Daylight.vue'
import DloDriver from '@/components/concepts/daylight/DloDriver.vue'
import DloEdit from '@/components/concepts/daylight/DloEdit.vue'
import DloNav from '@/components/concepts/daylight/DloNav.vue'
import DloRoute from '@/components/concepts/daylight/DloRoute.vue'
import type { BoardGraph, BoardGraphNode } from '@/types/models'

export const DAYLIGHT_ROUTE_BOARD_ROW_START = 5.75

export const DAYLIGHT_ROUTE_BOARD_ROW_STEP = 1.15

/** Returns a node factory for `component` screens; `row` is counted from the first daylight route row. */
export const makeDaylightRouteNodeFactory =
  (component: Component) =>
  (id: string, screen: string, title: string, column: number, row: number): BoardGraphNode => ({
    id,
    title,
    view: {
      component,
      props: {
        screen,
      },
    },
    c: column,
    r: DAYLIGHT_ROUTE_BOARD_ROW_START + row * DAYLIGHT_ROUTE_BOARD_ROW_STEP,
  })

export const daylightRouteNode = makeDaylightRouteNodeFactory(DloRoute)

export const daylightDriverNode = makeDaylightRouteNodeFactory(DloDriver)

export const daylightNavNode = makeDaylightRouteNodeFactory(DloNav)

export const daylightEditNode = makeDaylightRouteNodeFactory(DloEdit)

export const daylightMainNode = makeDaylightRouteNodeFactory(Daylight)

export const daylightRouteGraph: BoardGraph = {
  nodes: [
    daylightRouteNode(`dlo-empty`, `empty`, `My Routes · Empty Day`, 0, 0),
    daylightRouteNode(`dlo-newroute`, `newroute`, `New Route Settings`, 1, 0),
    daylightRouteNode(`dlo-when`, `when`, `Start Date and Time`, 2, 0),
    daylightRouteNode(`dlo-add`, `add`, `Add Address`, 3, 0),
    daylightRouteNode(`dlo-dest`, `dest`, `Destination Added · Details`, 4, 0),
    daylightMainNode(`dlo-late`, `late`, `Route in Progress · Running Late`, 5, 0),
    daylightRouteNode(`dlo-routes`, `routes`, `My Routes · Day`, 0, 1),
    daylightRouteNode(`dlo-stopmenu`, `stopmenu`, `Destination Actions`, 1, 1),
    daylightRouteNode(`dlo-navwith`, `navwith`, `Navigate With`, 2, 1),
    daylightRouteNode(`dlo-routemenu`, `routemenu`, `Route Actions`, 3, 1),
    daylightRouteNode(`dlo-end`, `end`, `End Route Early?`, 4, 1),
    daylightRouteNode(`dlo-ended`, `ended`, `Route Ended Early`, 5, 1),
    daylightRouteNode(`dlo-dup`, `dup`, `Duplicate Route?`, 6, 1),
    daylightDriverNode(`dlo-pod`, `pod`, `At the Destination · Details`, 0, 2),
    daylightDriverNode(`dlo-signame`, `signame`, `Signature · Who Signed`, 1, 2),
    daylightDriverNode(`dlo-alist`, `alist`, `Assets at the Destination`, 0, 3),
    daylightDriverNode(`dlo-adetail`, `adetail`, `Asset Detail · Trailer`, 1, 3),
    daylightNavNode(`dlo-nav`, `nav`, `Navigation · Live`, 0, 4),
    daylightNavNode(`dlo-navfree`, `free`, `Navigation · Free Pan, Muted`, 1, 4),
    daylightNavNode(`dlo-navover`, `over`, `Navigation · Route Overview`, 2, 4),
    daylightNavNode(`dlo-navexit`, `exit`, `Exit Navigation?`, 3, 4),
    daylightEditNode(`dlo-edit`, `edit`, `Edit Route`, 0, 5),
    daylightEditNode(`dlo-editmenu`, `menu`, `Edit Route · Menu`, 1, 5),
    daylightEditNode(`dlo-import`, `import`, `Import Addresses`, 2, 5),
    daylightEditNode(`dlo-reopt`, `reopt`, `Re-optimize · Planning`, 3, 5),
    daylightEditNode(`dlo-delroute`, `delroute`, `Delete Route?`, 4, 5),
    daylightRouteNode(`dlo-settings`, `settings`, `Route Settings`, 5, 5),
    daylightEditNode(`dlo-voice`, `voice`, `Voice Address Input`, 0, 6),
    daylightEditNode(`dlo-scan`, `scan`, `Scan Address`, 1, 6),
    daylightEditNode(`dlo-scanmode`, `scanmode`, `Scan Address · Mode`, 2, 6),
    daylightEditNode(`dlo-stopedit`, `stopedit`, `Destination Menu · Edit`, 3, 6),
    daylightEditNode(`dlo-move`, `move`, `Move Destination After`, 4, 6),
    daylightEditNode(`dlo-deldest`, `deldest`, `Delete Destination?`, 5, 6),
  ],
  edges: [
    {
      from: `dlo-empty`,
      to: `dlo-newroute`,
      label: `Plan New Route`,
    },
    {
      from: `dlo-newroute`,
      to: `dlo-add`,
      label: `Create Route`,
    },
    {
      from: `dlo-add`,
      to: `d-plan`,
      label: `Type address`,
    },
    {
      from: `dlo-add`,
      to: `dlo-dest`,
      label: `Pick address`,
    },
    {
      from: `dlo-dest`,
      to: `dlo-add`,
      label: `Add Destination`,
    },
    {
      from: `dlo-dest`,
      to: `d-plan-list`,
      label: `Route`,
    },
    {
      from: `dlo-routes`,
      to: `c-route`,
      label: `Continue Route`,
    },
    {
      from: `dlo-routes`,
      to: `dlo-newroute`,
      label: `New route`,
    },
    {
      from: `c-menu`,
      to: `dlo-routes`,
      label: `Routes`,
    },
    {
      from: `c-stop`,
      to: `dlo-stopmenu`,
      label: `More`,
    },
    {
      from: `c-stop`,
      to: `dlo-navwith`,
      label: `Navigate`,
    },
    {
      from: `dlo-navwith`,
      to: `dlo-nav`,
      label: `Start Navigation`,
    },
    {
      from: `c-route`,
      to: `dlo-routemenu`,
      label: `Route actions`,
    },
    {
      from: `c-today`,
      to: `dlo-routemenu`,
      label: `Route actions`,
    },
    {
      from: `c-route`,
      to: `dlo-late`,
      label: `Running late`,
    },
    {
      from: `dlo-routemenu`,
      to: `dlo-dup`,
      label: `Duplicate Route`,
    },
    {
      from: `dlo-dup`,
      to: `dla-copy`,
      label: `Duplicate`,
    },
    {
      from: `dlo-routemenu`,
      to: `dlo-delroute`,
      label: `Delete Route`,
    },
    {
      from: `dlo-routemenu`,
      to: `dla-report`,
      label: `Route Details`,
    },
    {
      from: `dlo-routemenu`,
      to: `dla-search`,
      label: `Search in Route`,
    },
    {
      from: `dlo-ended`,
      to: `dla-ended`,
      label: `Route actions`,
    },
    {
      from: `dlo-routemenu`,
      to: `dlo-end`,
      label: `Finish Route`,
    },
    {
      from: `dlo-routemenu`,
      to: `dlo-edit`,
      label: `Edit Route`,
    },
    {
      from: `dlo-end`,
      to: `dlo-ended`,
      label: `End Route`,
    },
    {
      from: `c-arrive`,
      to: `dlo-pod`,
      label: `Details`,
    },
    {
      from: `dlo-pod`,
      to: `d-code`,
      label: `Delivery Code`,
    },
    {
      from: `c-stop`,
      to: `dla-stop-info-now`,
      label: `Destination info`,
    },
    {
      from: `dlo-stopmenu`,
      to: `dla-stop-info-now`,
      label: `Destination Info`,
    },
    {
      from: `d-signature`,
      to: `dlo-signame`,
      label: `Save`,
    },
    {
      from: `dlo-pod`,
      to: `dlo-alist`,
      label: `Assets`,
    },
    {
      from: `dlo-alist`,
      to: `dlo-adetail`,
      label: `Open asset`,
    },
    {
      from: `dlo-adetail`,
      to: `d-ascan`,
      label: `Scan to Drop Off`,
    },
    {
      from: `dlo-nav`,
      to: `dlo-navfree`,
      label: `Pan map`,
    },
    {
      from: `dlo-nav`,
      to: `dlo-navover`,
      label: `Overview`,
    },
    {
      from: `dlo-nav`,
      to: `dlo-navexit`,
      label: `Close`,
    },
    {
      from: `dlo-nav`,
      to: `c-arrive`,
      label: `Arrived`,
    },
    {
      from: `dlo-edit`,
      to: `dlo-editmenu`,
      label: `More`,
    },
    {
      from: `dlo-editmenu`,
      to: `dlo-import`,
      label: `Import Addresses`,
    },
    {
      from: `dlo-editmenu`,
      to: `dlo-reopt`,
      label: `Re-optimize`,
    },
    {
      from: `dlo-editmenu`,
      to: `dlo-delroute`,
      label: `Delete Route`,
    },
    {
      from: `dlo-editmenu`,
      to: `dlo-settings`,
      label: `Route Settings`,
    },
    {
      from: `dlo-settings`,
      to: `dlo-when`,
      label: `Start`,
    },
    {
      from: `dlo-edit`,
      to: `dlo-voice`,
      label: `Mic`,
    },
    {
      from: `dlo-edit`,
      to: `dlo-scan`,
      label: `Camera`,
    },
    {
      from: `dlo-scan`,
      to: `dlo-scanmode`,
      label: `Options`,
    },
    {
      from: `dlo-edit`,
      to: `dlo-stopedit`,
      label: `Destination menu`,
    },
    {
      from: `dlo-stopedit`,
      to: `dlo-move`,
      label: `Move After`,
    },
    {
      from: `dlo-stopedit`,
      to: `dlo-deldest`,
      label: `Delete Destination`,
    },
    {
      from: `dlo-stopedit`,
      to: `dlo-dest`,
      label: `Edit Destination`,
    },
  ],
}
