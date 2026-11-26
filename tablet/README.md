# Tablet landscape layer

Standalone layer on top of `r4m-next.html` (same idea as `typeface/`): the bundle is not edited,
the only changes in the HTML are two lines that load `tablet/tablet.css` and `tablet/tablet.js`.
There are no sources of the Vue project in this folder, so the layer works on the rendered DOM.

## How to turn it on
Top-left corner: **phone / tablet** switcher. Tablet shows every screen as a tablet in landscape:
the phone screen becomes the left panel, the map fills the rest. The gear next to the switcher
(or the `\` key) opens the settings. Switching back to phone restores the original board.

## Settings (`tablet.js`, `SCHEMA`)
| Group | Settings |
|---|---|
| Mobile panel | Floating / Sidebar, Width 320–600, Inset, Inset under status bar, Radius, Edge (line / shadow / none), resize handle on/off |
| Device | Reference 1283×861, Galaxy Tab S9, Android 10″, iPad 11″, iPad mini, iPad Pro 13″, Custom; System bars iOS / Android / None; Bezel |
| Map | Tile source, Route padding |

* **Width**: drag the right edge of the panel on the mockup, or use the slider. It is one value.
* **Floating**: a window over the map (insets, radius, shadow). **Sidebar**: full height, docked to the left edge.
* State is in `localStorage` (`r4m-next.tablet.v1`). Unknown keys and wrong types are dropped. **Reset** restores `DEFAULTS`.
* **Copy JSON** copies the config. To make it the new default, paste it into `DEFAULTS` in `tablet.js`.
  If you change the meaning of an existing default, rename the key, otherwise the old saved value stays.
* New setting: add a default in `DEFAULTS` and a control in `SCHEMA` (`when(cfg)` hides it, `disabled(cfg)` returns a reason).

## Styles
Fonts, colors, radii and shadows are the screens' own tokens (`--c-*`, `--fs-*`, `--r-*`, `--shadow-*`). The layer only sets layout,
through `--tb-*` variables on `:root`.

## Map
The route and pins are the app's own SVG. The ground is rebuilt once from keyless tiles (Esri Light Gray by default; CARTO now
requires an API key, so it is not used) into one canvas shared by all frames. No keys are stored in the code.
Needs internet on first load; offline the original small mosaic is used.

## How screens are adapted
The phone screen is the panel; its map zone is removed and the content moves up (no status zone, no map header).
* **Map + sheet** (Plan, Edit route, route overview, Destination detail): the sheet becomes the panel body under the top row.
* **Map overlays** (Add contact, Navigation, Route overview of navigation, Destination map dark): header and card stay at the top;
  in Floating mode the panel is a card sized to its content and the map stays visible around it.
* **Map controls** (`.tools`, `.nx-group`, `.nx-speed`, `.nx-attrib`, `.lc__pin`) move onto the map: see `MAP_OVERLAYS` in `tablet.js`.
* **Forms, lists, settings, photo/hero screens**: unchanged inside the panel (they have no map zone).
* The map fills the whole frame under and next to the panel; the route is fitted into the part no panel covers.
  If a tile source is blocked, the next one is tried; fully offline, the original small mosaic is shown.

## Known limits
* Modal sheets (Route Actions, End Route, Move After) keep the phone composition: dimmed base screen + sheet at the bottom of the panel.
* No second (details / task) panel, no system keyboard yet.
* The board's **Fit** button is computed by the app for phone columns; use **−** to zoom out in tablet mode.
* If the page is opened straight in Solo and the Board was never opened in this browser, the route is not cached yet:
  open Board once.
