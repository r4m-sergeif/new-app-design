/* Every design fix that used to be applied on top of the app (CSS overrides, DOM patches) is a switchable option.
   CSS options live in src/options/css/*.css under `html.opt-<id>`; the Icons options are read by the components.
   All options are on by default: that is the look the prototype had. */

export type OptionSource = 'Design check' | 'Screen fixes' | 'Board' | 'Icons'

export interface OptionDef {
  id: string
  source: OptionSource
  /** Short text for the switch. */
  label: string
  /** What the option changes and why (from the original fix notes). */
  description: string
  default: boolean
}

export const OPTION_SOURCES: OptionSource[] = ['Design check', 'Screen fixes', 'Board', 'Icons']

export const OPTIONS: OptionDef[] = [
  {
    id: 'dc-top-row-icon-button-circle',
    source: 'Design check',
    default: true,
    label: 'Top row: every icon button is a circle',
    description: 'Top row: every icon button is a circle (design-check rule 27)',
  },
  {
    id: 'dc-surfaces-radius-outline-no-shadow',
    source: 'Design check',
    default: true,
    label: 'Surfaces: one radius, one outline, no shadow on static surfaces',
    description: 'Surfaces (design-check rules 28-30): one radius, one outline, no shadow on static surfaces',
  },
  {
    id: 'dc-date-time-starts-component-vertical',
    source: 'Design check',
    default: true,
    label: 'Date and time "Starts" component: vertical',
    description: 'Date and time "Starts" component: vertical (design-check rule 32)',
  },
  {
    id: 'dc-dividers-between-parts-settings-group',
    source: 'Design check',
    default: true,
    label: 'Dividers between parts of a settings group touch both edges',
    description: 'Dividers between parts of a settings group touch both edges (design-check rule 9)',
  },
  {
    id: 'dc-spacing-titles-field-12-group',
    source: 'Design check',
    default: true,
    label: 'Spacing + titles: field 12, group 24, title to group 8, title to counter 8',
    description:
      'Spacing + titles (design-check rules 31, 33): field 12, group 24, title to group 8, title to counter 8',
  },
  {
    id: 'dc-segmented-control-container-fits-40px',
    source: 'Design check',
    default: true,
    label: 'Segmented control: container fits its 40px items',
    description: 'Segmented control: container fits its 40px items (design-check rule 34)',
  },
  {
    id: 'dc-ghost-button-quiet-actions-outlined',
    source: 'Design check',
    default: true,
    label: 'Ghost button: quiet actions are outlined buttons, not links',
    description: 'Ghost button: quiet actions are outlined buttons, not links (design-check rule 35)',
  },
  {
    id: 'dc-proximity-title-4px-above-subtitle',
    source: 'Design check',
    default: true,
    label: 'Proximity: title 4px above its subtitle, 12px before the list, no hint on the unoptimized list',
    description:
      'Proximity (design-check rules 36-37): title 4px above its subtitle, 12px before the list, no hint on the unoptimized list',
  },
  {
    id: 'dc-numbered-destination-list-no-rail',
    source: 'Design check',
    default: true,
    label: 'Numbered destination list: no rail, grey numbered circle 24px',
    description: 'Numbered destination list: no rail, grey numbered circle 24px (design-check rule 40)',
  },
  {
    id: 'dc-destination-assets-group-gap-24',
    source: 'Design check',
    default: true,
    label: "Destination Assets: group gap 24, field gap 12, no extra margin on a group's own title",
    description:
      "Destination Assets: group gap 24, field gap 12, no extra margin on a group's own title (design-check rules 31, 36)",
  },
  {
    id: 'dc-barcode-icon-button-never-drawn',
    source: 'Design check',
    default: true,
    label: 'Barcode is an icon button, never a drawn barcode',
    description: 'Barcode is an icon button, never a drawn barcode (design-check rule 42)',
  },
  {
    id: 'dc-side-menu-divider-runs-edge',
    source: 'Design check',
    default: true,
    label: 'Side menu divider runs edge to edge of the panel',
    description: 'Side menu divider runs edge to edge of the panel (design-check rule 9)',
  },
  {
    id: 'dc-utilization-stacked-metric-blocks-sit',
    source: 'Design check',
    default: true,
    label: 'Utilization: stacked metric blocks (Pieces, Weight, Cube) sit 8px apart',
    description: 'Utilization: stacked metric blocks (Pieces, Weight, Cube) sit 8px apart (design-check rule 31)',
  },
  {
    id: 'dc-action-icons-tile-colour-icon',
    source: 'Design check',
    default: true,
    label: 'Action icons: one tile colour and one icon colour for every action in a menu',
    description: 'Action icons: one tile colour and one icon colour for every action in a menu (design-check rule 45)',
  },
  {
    id: 'dc-more-button-vertical-dots',
    source: 'Design check',
    default: true,
    label: 'More button is vertical dots',
    description:
      'More button is vertical dots (design-check rule 46); Origin shares the time column of the rows (rule 47)',
  },
  {
    id: 'dc-visit-times-same-two-right',
    source: 'Design check',
    default: true,
    label: 'Visit times: the same two right-aligned columns in every row and in the legend',
    description:
      'Visit times: the same two right-aligned columns in every row and in the legend (design-check rule 49)',
  },
  {
    id: 'dc-scan-match-sheet-header-eyebrow',
    source: 'Design check',
    default: true,
    label: 'Scan match sheet header: eyebrow, title, subtitle on one left edge',
    description:
      'Scan match sheet header: eyebrow, title, subtitle on one left edge; no icon tile, no icons in the label or the value (design-check rules 50-51)',
  },
  {
    id: 'dc-map-toasts-sit-8px-above',
    source: 'Design check',
    default: true,
    label: 'Map toasts sit 8px above the bottom sheet, never over the middle of the map',
    description: 'Map toasts sit 8px above the bottom sheet, never over the middle of the map (design-check rule 53)',
  },
  {
    id: 'dc-dividers-between-rows-group-run',
    source: 'Design check',
    default: true,
    label: 'Dividers between rows of a group run edge to edge',
    description: 'Dividers between rows of a group run edge to edge (design-check rule 9)',
  },
  {
    id: 'dc-no-bottom-tab-bar-any',
    source: 'Design check',
    default: true,
    label: 'No bottom tab bar on any screen',
    description: 'No bottom tab bar on any screen (design-check rule 54)',
  },
  {
    id: 'dc-delivery-codes-large-vertically-centred',
    source: 'Design check',
    default: true,
    label: 'Delivery codes: large, vertically centred, right-aligned at the end of the row',
    description:
      'Delivery codes: large, vertically centred, right-aligned at the end of the row (design-check rule 55)',
  },
  {
    id: 'dc-route-cards-lists-lift-off',
    source: 'Design check',
    default: false,
    label: 'Route cards in the lists lift off the page with a large soft shadow',
    description:
      'Route cards in the lists lift off the page with a large soft shadow (design-check rule 30, exception)',
  },
  {
    id: 'dc-route-header-icon-row-12px',
    source: 'Design check',
    default: true,
    label:
      'Route header (classic view): icon row 12px above the title, title 4px above its subtitle, blocks 16px apart',
    description:
      'Route header (classic view): icon row 12px above the title, title 4px above its subtitle, blocks 16px apart (design-check rules 36, 57)',
  },
  {
    id: 'dc-top-row-side-gutter-equals',
    source: 'Design check',
    default: true,
    label: 'Top row side gutter equals the content gutter, 20px on both sides',
    description: 'Top row side gutter equals the content gutter, 20px on both sides (design-check rule 58)',
  },
  {
    id: 'dc-divider-inside-bottom-dock-runs',
    source: 'Design check',
    default: true,
    label: 'Divider inside a bottom dock runs across the whole sheet',
    description: 'Divider inside a bottom dock runs across the whole sheet (design-check rule 9)',
  },
  {
    id: 'dc-action-colour-primary-success-buttons',
    source: 'Design check',
    default: true,
    label: 'Action colour on primary/success buttons, the dock ETA, the done check and the scan frame badges',
    description: 'Action colour on primary/success buttons, the dock ETA, the done check and the scan frame badges.',
  },
  {
    id: 'dc-route-end-tappable-row-value',
    source: 'Design check',
    default: true,
    label:
      'Route End (New Route Settings): one tappable row with the value under the label and a chevron, the native select over it',
    description:
      'Route End (New Route Settings): one tappable row with the value under the label and a chevron, the native select over it.',
  },
  {
    id: 'dc-scan-frame-problem-state-badge',
    source: 'Design check',
    default: true,
    label: 'Scan frame, problem state: the badge is red',
    description: 'Scan frame, problem state: the badge is red.',
  },
  {
    id: 'dc-action-colour-arrived-badge-scan',
    source: 'Design check',
    default: true,
    label: 'Action colour on the Arrived badge and the scan line',
    description:
      'Action colour on the Arrived badge and the scan line; Control colour on switches, radios, checkboxes and progress cells.',
  },
  {
    id: 'fix-button-pairs-columns-stay-equal',
    source: 'Screen fixes',
    default: true,
    label: 'Button pairs: columns stay equal while both labels fit',
    description:
      'Button pairs: columns stay equal while both labels fit; a long label ("Can\'t Complete", "Resume Route", "Re-optimize", "Open Route") widens its own column instead of being cut with an ellipsis. Works for any type scale / preset. Fixes: navigation, n-map, n-mute, n-free, driver-pod, m-day, t-reopen, e-edit, e-mapinfo.',
  },
  {
    id: 'fix-two-text-links-under-main',
    source: 'Screen fixes',
    default: true,
    label:
      'Two text links under the main button ("Report Damage" / "Wrong Asset? Scan Again") were wrapped into two lines each',
    description:
      'Two text links under the main button ("Report Damage" / "Wrong Asset? Scan Again") were wrapped into two lines each. They stack, centred, one line each. Fixes: assets-match.',
  },
  {
    id: 'fix-move-after-clock-icon-front',
    source: 'Screen fixes',
    default: true,
    label:
      'Move After: the clock icon in front of each time took 17px from the street name, so "After 1700 York Ave" was cut',
    description:
      'Move After: the clock icon in front of each time took 17px from the street name, so "After 1700 York Ave" was cut. The time stays, the icon goes. Fixes: e-seq.',
  },
  {
    id: 'fix-side-menu-current-route-card',
    source: 'Screen fixes',
    default: true,
    label:
      'Side menu, current route card: the "In progress" pill squeezed the text into 93px ("Route / 0001", "3 of 15 / delivered")',
    description:
      'Side menu, current route card: the "In progress" pill squeezed the text into 93px ("Route / 0001", "3 of 15 / delivered"). The pill moves under the text, the icon stays centred on the card. Fixes: m-side.',
  },
  {
    id: 'fix-green-done-progress-cells-used',
    source: 'Screen fixes',
    default: true,
    label:
      'One green for "done": the progress cells used the Secondary Accent (lime) while the delivered stops beside them use Success',
    description:
      'One green for "done": the progress cells used the Secondary Accent (lime) while the delivered stops beside them use Success. Both read as "completed", so the cells follow Success. Switches and checkboxes keep the Secondary Accent. Fixes: driver-list, assets-list and every other screen with the progress strip.',
  },
  {
    id: 'fix-move-after-rows-8px-gaps',
    source: 'Screen fixes',
    default: true,
    label: 'Move After rows: 8px gaps instead of 12px, so the longest street names ("After 1865 Broadway") fit',
    description:
      'Move After rows: 8px gaps instead of 12px, so the longest street names ("After 1865 Broadway") fit. Fixes: e-seq.',
  },
  {
    id: 'fix-new-route-settings-8px-between',
    source: 'Screen fixes',
    default: true,
    label:
      'New Route Settings: 8px (was 24px) between the "Enable Optimization / Route End" group and the "Split into Multiple Routes" group',
    description:
      'New Route Settings: 8px (was 24px) between the "Enable Optimization / Route End" group and the "Split into Multiple Routes" group. Same component, so the same on Route Settings (e-settings) and the date / time pickers over it (e-date, e-time).',
  },
  {
    id: 'fix-description-under-group-alignment-rule',
    source: 'Screen fixes',
    default: true,
    label:
      'Description under a group (every screen): one alignment rule for group titles, cards and the description under them: the text starts at…',
    description:
      'Description under a group (every screen): one alignment rule for group titles, cards and the description under them: the text starts at the left edge of the control above it and ends at its right edge (before: indented 17px, or 59px when the first row has an icon). Fixes: Route Details, Split into Multiple Routes, Order Prices, Notes, Map Clustering and the other settings groups.',
  },
  {
    id: 'fix-destination-detail-sheets-scroll-area',
    source: 'Screen fixes',
    default: true,
    label: 'Destination Detail: the sheet\'s scroll area cut the last group ("Service Time") under the footer buttons',
    description:
      'Destination Detail: the sheet\'s scroll area cut the last group ("Service Time") under the footer buttons. Nothing is clipped now: the map is 38px shorter (196 -> 158), the sheet grows by the same amount and holds all of its content without scrolling; the pin is re-centred in the part of the map that stays visible. Fixes: destination-detail.',
  },
  {
    id: 'fix-destination-detail-radius-group',
    source: 'Screen fixes',
    default: true,
    label: 'Destination Detail: one radius for every group',
    description:
      'Destination Detail: one radius for every group. The Delivery / Pickup / Service control was --r-md (5px) while the field group, the Service Time card and the buttons are --r-lg (7px). The thumb is concentric (container radius - 2px padding).',
  },
  {
    id: 'fix-destination-card-horizontal-card-deck',
    source: 'Screen fixes',
    default: true,
    label:
      'Destination Card (and the screens that share the hero + card deck: nav-picker, destination-menu, t-card-2): the horizontal card deck is…',
    description:
      "Destination Card (and the screens that share the hero + card deck: nav-picker, destination-menu, t-card-2): the horizontal card deck is a scroll container exactly as tall as a card, so the card's shadow was cut at the top and bottom, and its scroll parent cut it once more. The deck gets room for the shadow (24px above, 40px below) and gives it back with negative margins, its scroll parent starts 40px higher with 40px of padding: the cards do not move.",
  },
  {
    id: 'fix-call-share-eta-row-share',
    source: 'Screen fixes',
    default: true,
    label: 'Call / Share ETA row: "Share ETA" needs 84.09px and had 84px, so the browser cut it to "Share E…"',
    description:
      'Call / Share ETA row: "Share ETA" needs 84.09px and had 84px, so the browser cut it to "Share E…". Buttons keep equal width until a label needs more; then that button grows by the missing pixel. Fixes: destination-card and its siblings.',
  },
  {
    id: 'fix-navigation-mute-route-buttons-group',
    source: 'Screen fixes',
    default: true,
    label:
      'Navigation (navigation, n-map, n-mute, n-free, n-exit): - the Mute / Route buttons group sits 24px higher, closer to the middle of the…',
    description:
      'Navigation (navigation, n-map, n-mute, n-free, n-exit): - the Mute / Route buttons group sits 24px higher, closer to the middle of the visible map; - speed counter: the gap between "0" and "mph" is half of what it was (11.4px between the glyphs -> ~5.4px); - the speed block sat 18px inside the bottom panel, which hid "mph": it is lifted 30px, so its bottom is 12px above the panel.',
  },
  {
    id: 'fix-map-button-stacks-no-dividers',
    source: 'Screen fixes',
    default: true,
    label:
      'Map button stacks (navigation Mute / Route, Destinations List map tools): no dividers between the icons, and the icons sit 4px closer…',
    description:
      'Map button stacks (navigation Mute / Route, Destinations List map tools): no dividers between the icons, and the icons sit 4px closer (-4px gap).',
  },
  {
    id: 'fix-arrived-9-55-am-badge',
    source: 'Screen fixes',
    default: true,
    label: '"Arrived 9:55 AM" badge on the photo: was 25% blue with light-blue text (about 2:1 on the photo)',
    description:
      '"Arrived 9:55 AM" badge on the photo: was 25% blue with light-blue text (about 2:1 on the photo). Now a dark glass chip with white text.',
  },
  {
    id: 'fix-footer-buttons-transparent-so-task',
    source: 'Screen fixes',
    default: true,
    label: 'Footer with the buttons: transparent, so the task list ran under the buttons',
    description:
      'Footer with the buttons: transparent, so the task list ran under the buttons. Same footer as on the Destinations list: surface fill, 1px line on top, 14 / 20 / 34 padding.',
  },
  {
    id: 'fix-disabled-buttons-white-text-pale',
    source: 'Screen fixes',
    default: true,
    label:
      'Disabled buttons ("4 Tasks Left", "Save Signature", "Continue", "Send Feedback"...): white text on a pale fill was unreadable',
    description:
      'Disabled buttons ("4 Tasks Left", "Save Signature", "Continue", "Send Feedback"...): white text on a pale fill was unreadable. The fill stays, the text takes the secondary text colour (about 7:1 on the pale fill).',
  },
  {
    id: 'fix-progress-strips-empty-cells-used',
    source: 'Screen fixes',
    default: true,
    label:
      'Progress strips (Required Tasks 0 of 4, route progress): the empty cells used --c-line, nearly the page colour',
    description:
      'Progress strips (Required Tasks 0 of 4, route progress): the empty cells used --c-line, nearly the page colour. Now a visible track that still reads as "empty" next to the green completed cells. Dark boards keep their own colours.',
  },
  {
    id: 'fix-destination-assets',
    source: 'Screen fixes',
    default: true,
    label: 'Destination Assets (assets-list)',
    description:
      'Destination Assets (assets-list). Spacing hierarchy, outside in: 20px above the search (unchanged) > 32px after the search (was 12) > 16px between the To Drop Off / To Pick Up / Done groups (was 24) > 4px from a group label to its card (was 8, and the baseline-aligned row added more). The row of icon, label and counter is centre-aligned: the icon was 4px above the text.',
  },
  {
    id: 'fix-counter-pill-22px-tall-but',
    source: 'Screen fixes',
    default: true,
    label:
      "The counter pill is 22px tall but its text has the 16px Overline line, so the digit sat at the top of the pill, 3px above the label's…",
    description:
      "The counter pill is 22px tall but its text has the 16px Overline line, so the digit sat at the top of the pill, 3px above the label's baseline. The line is centred in the pill (flex, not line-height: Typeface owns the Overline line-height), which puts the digit on the label's baseline: label and counter share the Overline style.",
  },
  {
    id: 'fix-pinned-footer-everywhere',
    source: 'Screen fixes',
    default: true,
    label: 'One pinned footer everywhere',
    description:
      'One pinned footer everywhere. These footers were a gradient fade (transparent at the top), so the scrolling list showed through behind the buttons. They now match the footer of the Destinations list: surface fill, 1px line on top, 14 / 20 / 34 padding. Fixes: t-info, t-info-visit (Destination Info), assets-list, assets-detail, destination-card + nav-picker + destination-menu + t-card-2, h-contact-form, destinations-list, the Edit Route screens (plan__footer--split), m-calendar, m-day, my-routes-empty, the settings screens, the route summary screens.',
  },
  {
    id: 'fix-destination-info-visit-details-planned',
    source: 'Screen fixes',
    default: true,
    label:
      'Destination Info, Visit Details: the Planned / Predicted time columns were 76px and 84px, so "10:00 AM" wrapped to "10:00 / AM"',
    description:
      'Destination Info, Visit Details: the Planned / Predicted time columns were 76px and 84px, so "10:00 AM" wrapped to "10:00 / AM". Columns: flexible label | 92px | 96px, the same in the rows and in the legend so everything stays aligned; the times never wrap. Fixes: t-info-visit.',
  },
  {
    id: 'fix-everything-that-floats-over-map',
    source: 'Screen fixes',
    default: true,
    label:
      'Everything that floats over a map (round buttons, button groups and zoom stacks, chips, banners, speed signs, address bar, suggestions)…',
    description:
      'Everything that floats over a map (round buttons, button groups and zoom stacks, chips, banners, speed signs, address bar, suggestions) uses the softer design-system Card shadow (--shadow-card), same as list groups. (Overlay was tried and read as too hard.)',
  },
  {
    id: 'fix-arrival-customer-card-had-own',
    source: 'Screen fixes',
    default: true,
    label: 'Arrival (hero): the customer card had its own hard-coded shadow, which Typeface read as Float',
    description:
      'Arrival (hero): the customer card had its own hard-coded shadow, which Typeface read as Float. It is a card.',
  },
  {
    id: 'fix-scan-asset-glass-buttons-title',
    source: 'Screen fixes',
    default: true,
    label:
      'Scan Asset (assets-scan and the other scanner screens): the glass buttons and title at the top were lost on a bright camera picture',
    description:
      'Scan Asset (assets-scan and the other scanner screens): the glass buttons and title at the top were lost on a bright camera picture. A short dark gradient from the top edge sits under the status bar and the header (0-98px) and fades out at 150px, well above the scanner frame (from 178px), so the frame and the label inside it are not darkened.',
  },
  {
    id: 'fix-my-routes-three-steps-card',
    source: 'Screen fixes',
    default: true,
    label:
      'My Routes (empty): the three steps card (At Destination / Set the start time / Plan the route) had no dividers between the steps',
    description:
      'My Routes (empty): the three steps card (At Destination / Set the start time / Plan the route) had no dividers between the steps. Full-width 1px dividers, edge to edge of the card (rule 9). The 16px card padding and 16px gap become 8px + 8px around each divider, so the steps keep their place and the card keeps its height (+2px of lines). Fixes: my-routes-empty.',
  },
  {
    id: 'fix-my-routes-illustration-sits-close',
    source: 'Screen fixes',
    default: true,
    label: 'My Routes (empty): the illustration sits close to the "No Routes Yet" title (14px -> 4px)',
    description: 'My Routes (empty): the illustration sits close to the "No Routes Yet" title (14px -> 4px).',
  },
  {
    id: 'fix-section-title-counter-pill-centred',
    source: 'Screen fixes',
    default: true,
    label:
      'Every section title with a counter (Destination Assets groups, Add Destination "Suggestions", ...): the pill is centred on the label and…',
    description:
      'Every section title with a counter (Destination Assets groups, Add Destination "Suggestions", ...): the pill is centred on the label and the digit is centred in the pill.',
  },
  {
    id: 'fix-status-badge-sheet-header-soft',
    source: 'Screen fixes',
    default: true,
    label:
      'Status badge in a sheet header ("Destination Added", ...): its soft green fill almost matched the sheet\'s own background, so it gets a…',
    description:
      'Status badge in a sheet header ("Destination Added", ...): its soft green fill almost matched the sheet\'s own background, so it gets a 1px outline in its own green (inside the box, the size does not change). Fixes: destination-added and every header that uses .head__badge.',
  },
  {
    id: 'fix-navigate-flat-no-levels',
    source: 'Screen fixes',
    default: true,
    label: 'Navigate With (navwith): flat, no levels',
    description:
      'Navigate With (navwith): flat, no levels. The app list, the "Remember my choice" card and the switch knob lose their shadows; the cards keep their 1px outline, so they still read as groups. Typeface sets shadows with !important (data-tf-sh), so the rule is !important too. Fixes: navwith.',
  },
  {
    id: 'fix-clear-button-input-text-fields',
    source: 'Screen fixes',
    default: true,
    label:
      'One clear (x) button for every input: the text fields ("Route Name") had a small grey disc with a white x, the search fields a larger…',
    description:
      'One clear (x) button for every input: the text fields ("Route Name") had a small grey disc with a white x, the search fields a larger pale disc with a dark x. Both now use the same disc, colour and icon. Edit it as the "Clear button (every input)" component. Fixes: every screen with a filled text field or a search field.',
  },
  {
    id: 'fix-destinations-list-top-panel-removed',
    source: 'Screen fixes',
    default: true,
    label: 'Destinations List: the top panel ("15 stops", "9:00 AM") is removed',
    description:
      'Destinations List: the top panel ("15 stops", "9:00 AM") is removed; the menu button stays top-left and the "more" button top-right, both as floating buttons (same look as the other floating buttons). Fixes: destinations-list.',
  },
  {
    id: 'fix-destination-details-destinations-list-white',
    source: 'Screen fixes',
    default: true,
    label: 'Destination Details and Destinations List: white ground',
    description:
      'Destination Details and Destinations List: white ground. The slide-up sheet and the screen behind it use the surface colour (white) instead of the pale page tint. Fixes: destination-detail, destinations-list.',
  },
  {
    id: 'fix-destinations-list-slide-up-casts',
    source: 'Screen fixes',
    default: true,
    label:
      'Destinations List: the slide-up casts the same shadow as the one on Destination Details (the sheet shadow token), not a 1px line',
    description:
      'Destinations List: the slide-up casts the same shadow as the one on Destination Details (the sheet shadow token), not a 1px line.',
  },
  {
    id: 'fix-destinations-list-stops-flat-list',
    source: 'Screen fixes',
    default: true,
    label: 'Destinations List: the stops are a flat list, not a card inside a group',
    description:
      'Destinations List: the stops are a flat list, not a card inside a group. No card, no shadow, no corners; dividers run the full width of the screen and the row content lines up with the title and the hint (the 20px container padding).',
  },
  {
    id: 'fix-destinations-list-enter-address-field',
    source: 'Screen fixes',
    default: true,
    label: 'Destinations List: "Enter Address" field sits 4px higher',
    description: 'Destinations List: "Enter Address" field sits 4px higher.',
  },
  {
    id: 'fix-dividers-run-edge-area-they',
    source: 'Screen fixes',
    default: true,
    label: 'Dividers run to the edge of the area they sit in (the card, the sheet), not stopped short by its padding',
    description:
      'Dividers run to the edge of the area they sit in (the card, the sheet), not stopped short by its padding. Each divider below grows by the padding of its container (negative margin) and gives it back as its own padding, so the content stays where it was. Fixes: destination-card (ETA / Time Window / contact card), block metrics, modal lists (left__row), sheet checklists (check-row, asset-row compact), Move After rows (mv__row). Every other divider was already edge to edge (verified on all 106 screens).',
  },
  {
    id: 'fix-back-buttons-chevron-24px-everywhere',
    source: 'Screen fixes',
    default: true,
    label: 'Back buttons: the chevron is 24px everywhere',
    description:
      'Back buttons: the chevron is 24px everywhere. It was 20px, which read as tiny. Covers the header back button ("‹ My Routes") and the icon-only back buttons (icon button / floating icon button with the back chevron). Fixes: all screens with a back button.',
  },
  {
    id: 'fix-my-routes-started-route-cards',
    source: 'Screen fixes',
    default: true,
    label:
      'My Routes — Started: the route card\'s "more" button looks like the Call button on Route Overview (white, outlined icon button) instead…',
    description:
      'My Routes — Started: the route card\'s "more" button looks like the Call button on Route Overview (white, outlined icon button) instead of a bare icon, and its three dots are vertical. Fixes: my-routes.',
  },
  {
    id: 'fix-route-overview-started-running-late',
    source: 'Screen fixes',
    default: true,
    label:
      'Route Overview — Started and Running Late: the next-stop card no longer shows the note line ("Leave with the doorman if no answer")',
    description:
      'Route Overview — Started and Running Late: the next-stop card no longer shows the note line ("Leave with the doorman if no answer"). Fixes: route-overview, route-overview-late.',
  },
  {
    id: 'fix-route-overview-started-left-right',
    source: 'Screen fixes',
    default: true,
    label: 'Route Overview — Started: one left/right margin',
    description:
      'Route Overview — Started: one left/right margin. The progress block, the stop rows and the route lines use the 20px screen margin, but the next-stop card (title, ETA, buttons) and the section title sat at 16px. Both now use 20px. Fixes: route-overview.',
  },
  {
    id: 'fix-disclosure-chevrons-never-smaller-than',
    source: 'Screen fixes',
    default: true,
    label: 'Disclosure chevrons ("›" that opens the next screen): never smaller than 20px',
    description:
      'Disclosure chevrons ("›" that opens the next screen): never smaller than 20px. They were 16px in list rows and 18px in cards, actions, places, assets and task rows. Matches by class and by glyph, so it also covers chevrons without a class. Fixes: every screen with a drill-in chevron (Destination Actions › Destination Info, Settings rows, …).',
  },
  {
    id: 'fix-end-route-part-under-orange',
    source: 'Screen fixes',
    default: true,
    label: 'End Route (confirm sheet): the part under the orange warning had one weight for everything',
    description:
      'End Route (confirm sheet): the part under the orange warning had one weight for everything. Now it reads in three levels: 1. "Predicted finish" is a summary line (muted label, large time on the right) closed by a full-width divider; 2. "Still on your route" is a small uppercase section title (overline style); 3. each destination is a row: time (muted) | street (headline) + customer (caption); "and N more" is a quiet footer under the street column. The type sizes come from the text styles (typeface/typeface.js, PROJECT_BINDS: meta -> Caption, "and N more" -> Caption/Strong). Fixes: end-route.',
  },
  {
    id: 'fix-destination-assets-half-space-between',
    source: 'Screen fixes',
    default: true,
    label: 'Destination Assets: half the space between progress bar, search and the category block',
    description: 'Destination Assets: half the space between progress bar, search and the category block',
  },
  {
    id: 'fix-four-quick-actions-destination-card',
    source: 'Screen fixes',
    default: true,
    label: 'the four quick actions on Destination Card are one set of small buttons, they keep their 16px gap',
    description: 'the four quick actions on Destination Card are one set of small buttons, they keep their 16px gap',
  },
  {
    id: 'fix-drop-off-sheet-leave-block',
    source: 'Screen fixes',
    default: true,
    label: 'Drop Off sheet: the "Leave at" block (padding 16) was 16px under the asset header',
    description: 'Drop Off sheet: the "Leave at" block (padding 16) was 16px under the asset header',
  },
  {
    id: 'fix-destination-assets-detail-report-damage',
    source: 'Screen fixes',
    default: true,
    label: 'Destination Assets detail: "Report Damage" was 12px under a card with a 16px padding',
    description: 'Destination Assets detail: "Report Damage" was 12px under a card with a 16px padding',
  },
  {
    id: 'fix-signature-signed-field-sat-12px',
    source: 'Screen fixes',
    default: true,
    label: 'Signature: the "Signed by" field sat 12px above the pad',
    description: 'Signature: the "Signed by" field sat 12px above the pad',
  },
  {
    id: 'fix-contact-form-share-feedback-form',
    source: 'Screen fixes',
    default: true,
    label: 'Contact form and Share Feedback: form gap = field gap',
    description:
      'Contact form and Share Feedback: form gap = field gap; the address box and the textarea use the field padding (12)',
  },
  {
    id: 'fix-date-time-pills-side-side',
    source: 'Screen fixes',
    default: true,
    label: 'Date / time pills side by side and the feedback chips: gap bigger than the 8px padding inside',
    description: 'Date / time pills side by side and the feedback chips: gap bigger than the 8px padding inside',
  },

  {
    id: 'fix-floating-banner-suggestions-over-map',
    source: 'Screen fixes',
    default: true,
    label: 'Floating banner and suggestions over a map: 20px from the edge (was 12) with 16px of padding inside',
    description: 'Floating banner and suggestions over a map: 20px from the edge (was 12) with 16px of padding inside',
  },
  {
    id: 'fix-side-menu-current-route-card-2',
    source: 'Screen fixes',
    default: true,
    label: 'Side menu: the current-route card and the plan card have a 12px padding',
    description:
      'Side menu: the current-route card and the plan card have a 12px padding; the menu rows around them add 6px, so 8px + 6px = 14px outside.',
  },
  {
    id: 'fix-not-this-destination-sheet-banner',
    source: 'Screen fixes',
    default: true,
    label: 'Not-for-this-destination sheet: the banner (16px side padding) had 16px under it',
    description: 'Not-for-this-destination sheet: the banner (16px side padding) had 16px under it',
  },
  {
    id: 'fix-end-route-orange-warning-had',
    source: 'Screen fixes',
    default: true,
    label: 'End Route: the orange warning (16px padding) had 16px under it before the predicted finish',
    description: 'End Route: the orange warning (16px padding) had 16px under it before the predicted finish',
  },
  {
    id: 'fix-settings-forms-fields-4px-further',
    source: 'Screen fixes',
    default: true,
    label:
      'Settings forms: the fields are 4px further apart now, the 120px bottom reserve for the footer button was more than it needs',
    description:
      'Settings forms: the fields are 4px further apart now, the 120px bottom reserve for the footer button was more than it needs',
  },
  {
    id: 'fix-my-routes-2-routes-title',
    source: 'Screen fixes',
    default: true,
    label: 'My Routes: the "2 ROUTES" title is 8px above its card',
    description:
      'My Routes: the "2 ROUTES" title is 8px above its card. The list gap is now 24px, so the title cancels 16px of it.',
  },
  {
    id: 'fix-destination-card-next-destination-gap',
    source: 'Screen fixes',
    default: true,
    label:
      'Destination Card / Next Destination: the gap before Call / Share ETA and before the note is 16px (the old value), not the 24px card gap',
    description:
      'Destination Card / Next Destination: the gap before Call / Share ETA and before the note is 16px (the old value), not the 24px card gap.',
  },
  {
    id: 'fix-destination-info-information-cards-sit',
    source: 'Screen fixes',
    default: true,
    label: 'Destination Info (Order, Visit Details): the information cards sit 16px apart',
    description:
      'Destination Info (Order, Visit Details): the information cards sit 16px apart; at 24px the card shadows read as a darker band between them.',
  },
  {
    id: 'fix-body-does-not-clip-overflow',
    source: 'Screen fixes',
    default: true,
    label:
      '...and the body does not clip: with overflow:auto its edges cut the card shadows (a hard edge at the sides and below)',
    description:
      '...and the body does not clip: with overflow:auto its edges cut the card shadows (a hard edge at the sides and below). The screen itself still clips the overflow.',
  },
  {
    id: 'fix-empty-state-icons-tile-neutral',
    source: 'Screen fixes',
    default: true,
    label:
      'Empty-state icons (My Routes — Month, Search empty, Locations): the tile was a neutral tint close to the sheet background',
    description:
      'Empty-state icons (My Routes — Month, Search empty, Locations): the tile was a neutral tint close to the sheet background. It now uses the accent tile of the steps on My Routes — Empty: soft primary fill, primary icon.',
  },
  {
    id: 'fix-warning-notes-need-contrast-against',
    source: 'Screen fixes',
    default: true,
    label:
      'Warning notes (Leave with the doorman…) need contrast against the screen background: a stronger tint (the outline is the Layout switch "Outline on notices")',
    description:
      'Warning notes (Leave with the doorman…) need contrast against the screen background: a stronger tint (the outline is the Layout switch "Outline on notices").',
  },
  {
    id: 'fix-pressed-colour-place-that-tints',
    source: 'Screen fixes',
    default: true,
    label:
      'Pressed colour: every place that tints a row while it is touched, plus the highlighted Start row on Destination List / Edit Route',
    description:
      'Pressed colour: every place that tints a row while it is touched, plus the highlighted Start row on Destination List / Edit Route.',
  },
  {
    id: 'fix-locked-rows-plain-white-like',
    source: 'Screen fixes',
    default: true,
    label:
      'Locked rows (Edit Route, Map Hint, Long Press menu, every screen on Edit Route): plain white like the others, the lock says the rest',
    description:
      'Locked rows (Edit Route, Map Hint, Long Press menu, every screen on Edit Route): plain white like the others, the lock says the rest.',
  },
  {
    id: 'fix-icon-ink-neutral-tiles-dark',
    source: 'Screen fixes',
    default: true,
    label: 'Icon ink in neutral tiles (Destination Actions, Route Actions, ...): dark grey',
    description: 'Icon ink in neutral tiles (Destination Actions, Route Actions, ...): dark grey.',
  },
  {
    id: 'fix-icon-tile-everywhere-40px-tile',
    source: 'Screen fixes',
    default: true,
    label:
      'One icon tile everywhere (Route Actions, Destination Actions, Delivery Codes, task and unload rows): 40px tile, Surface 2 fill, 12px…',
    description:
      'One icon tile everywhere (Route Actions, Destination Actions, Delivery Codes, task and unload rows): 40px tile, Surface 2 fill, 12px corners, 18px icon in the dark grey icon ink. No group colours on icons.',
  },
  {
    id: 'fix-pending-12-warning-orange-white',
    source: 'Screen fixes',
    default: true,
    label: '"Pending 12" (End Route, Route Ended, Route Details): the warning orange on white was about 3.5:1',
    description:
      '"Pending 12" (End Route, Route Ended, Route Details): the warning orange on white was about 3.5:1. The figure uses the warning colour darkened to about 5.5:1; the tint of the warning card stays.',
  },

  {
    id: 'fix-time-picker-no-scrollbars-wheels',
    source: 'Screen fixes',
    default: true,
    label: 'Time picker: no scrollbars on the wheels (Safari and Chrome draw them even with scrollbar-width)',
    description: 'Time picker: no scrollbars on the wheels (Safari and Chrome draw them even with scrollbar-width).',
  },
  {
    id: 'fix-camera-scanner-screens-nothing-green',
    source: 'Screen fixes',
    default: true,
    label: 'Camera and scanner screens: nothing green over the photo',
    description:
      'Camera and scanner screens: nothing green over the photo. Corners, scan line and the result badge are white (the badge keeps its fill, with a white ring); the caption under the title and the title sit on a gradient and are bigger and brighter.',
  },
  { id: 'board-ground', source: 'Board', default: true, label: 'Ground', description: 'Ground' },
  {
    id: 'fix-dividers-inside-groups-lists-half',
    source: 'Screen fixes',
    default: true,
    label: 'Dividers inside groups and lists are half as strong: the line colour at 50% instead of 100% (they were too bright next to the content)',
    description: 'Dividers inside groups and lists are half as strong: the line colour at 50% instead of 100% (they were too bright next to the content).',
  },
  {
    id: 'fix-my-routes-dividers-between-steps',
    source: 'Screen fixes',
    default: true,
    label: 'My Routes (empty): dividers between the steps are as soft as the other dividers',
    description: 'My Routes (empty): dividers between the steps are as soft as the other dividers; "Nothing is scheduled for this day" is 13px.',
  },
  {
    id: 'fix-soft-dividers-rest-group-parts',
    source: 'Screen fixes',
    default: true,
    label: 'Soft dividers, the rest: group parts ("end" rows on New Route Settings), suggestion places on Add Address, and the lines above footers',
    description: 'Soft dividers, the rest: group parts ("end" rows on New Route Settings), suggestion places on Add Address, and the lines above footers.',
  },
  {
    id: 'fix-soft-dividers-last-ones-found',
    source: 'Screen fixes',
    default: true,
    label: 'Soft dividers, last ones found by scanning every screen',
    description: 'Soft dividers, last ones found by scanning every screen.',
  },
  {
    id: 'fix-navigation-app-picker-keeps-outline',
    source: 'Screen fixes',
    default: true,
    label: 'Navigation App Picker keeps its outline: the app list and the "Remember my choice" group',
    description: 'Navigation App Picker keeps its outline: the app list and the "Remember my choice" group.',
  },
  {
    id: 'fix-add-address-mic-camera-buttons',
    source: 'Screen fixes',
    default: true,
    label: 'Add Address: the mic and camera buttons in the search field use the icon ink (dark grey), not Primary blue',
    description: 'Add Address: the mic and camera buttons in the search field use the icon ink (dark grey), not Primary blue; the matched part of a suggestion ("350 5th") has the colour and weight of the rest of the line, it was darker than "Avenue".',
  },
  {
    id: 'fix-danger-actions-keep-their-red',
    source: 'Screen fixes',
    default: true,
    label: 'Danger actions (End Route, Delete Route, Delete Destination) keep their red tile and red icon',
    description: 'Danger actions (End Route, Delete Route, Delete Destination) keep their red tile and red icon.',
  },
  {
    id: 'fix-pressed-colour-wins-over-token',
    source: 'Screen fixes',
    default: true,
    label: 'The pressed colour wins over a token that Typeface may have bound to the row\'s own background (data-tf-bg), so changing it always shows',
    description: 'The pressed colour wins over a token that Typeface may have bound to the row\'s own background (data-tf-bg), so changing it always shows.',
  },
  {
    id: 'fix-buttons-that-had-their-own',
    source: 'Screen fixes',
    default: true,
    label: 'Buttons that had their own fill keep it when outlines are off: the dark translucent icon buttons in the hero header (Destination Card:…',
    description: 'Buttons that had their own fill keep it when outlines are off: the dark translucent icon buttons in the hero header (Destination Card: back and map, like "Current destination"), and the green call button in the customer card.',
  },
  {
    id: 'fix-destination-list-edit-route-top',
    source: 'Screen fixes',
    default: true,
    label: 'Destination List / Edit Route, top part: menu, route menu, map tools and the Map tips ("i") button use the dark grey icon ink',
    description: 'Destination List / Edit Route, top part: menu, route menu, map tools and the Map tips ("i") button use the dark grey icon ink;',
  },
  {
    id: 'fix-neutral-icon-that-near-black',
    source: 'Screen fixes',
    default: true,
    label: 'Every neutral icon that was the near-black text colour is the dark grey icon ink: address bar mic / camera, header and sheet icon…',
    description: 'Every neutral icon that was the near-black text colour is the dark grey icon ink: address bar mic / camera, header and sheet icon buttons, floating map buttons, asset icons, steppers. (Icons on dark or photo bars keep white.)',
  },
  {
    id: 'fix-pure-black-anywhere-what-000',
    source: 'Screen fixes',
    default: true,
    label: 'No pure black anywhere: what was #000 / #111 is a very dark grey (#20242c)',
    description: 'No pure black anywhere: what was #000 / #111 is a very dark grey (#20242c). Status bar (time, signal, battery), the phone\'s island and home indicator, the Uber logo tile, select fields, scanner viewfinder, torch and sign. Translucent scrims over photos are shadows, not black, and stay.',
  },
  {
    id: 'fix-progress-bars-grey-unfinished-cells',
    source: 'Screen fixes',
    default: true,
    label: 'Progress bars: the grey of the unfinished cells is quieter (it was a strong blue-grey next to the green)',
    description: 'Progress bars: the grey of the unfinished cells is quieter (it was a strong blue-grey next to the green).',
  },
  {
    id: 'fix-scan-matched-wrong-asset-bottom',
    source: 'Screen fixes',
    default: true,
    label: 'Scan Matched / Wrong Asset: the bottom sheet covered the lower edge of the scan frame and its result badge (frame 150-270px, sheet from…',
    description: 'Scan Matched / Wrong Asset: the bottom sheet covered the lower edge of the scan frame and its result badge (frame 150-270px, sheet from 262px). The frame (with the badge) moves 28px up, so there is clear space above the sheet. The "Leave at" block keeps its outline.',
  },
  {
    id: 'fix-destination-assets-bare-icons-24px',
    source: 'Screen fixes',
    default: true,
    label: 'Destination Assets, bare icons: 24px icons need more room, the icon-to-text gap is 16px (was 12px)',
    description: 'Destination Assets, bare icons: 24px icons need more room, the icon-to-text gap is 16px (was 12px). The category icons (Done, To Pick Up, To Drop Off) keep their own size.',
  },
  {
    id: 'fix-destination-assets-done-check-icon',
    source: 'Screen fixes',
    default: true,
    label: 'Destination Assets, Done: no check icon in front of "Picked up" / "Dropped off" (the status is the text)',
    description: 'Destination Assets, Done: no check icon in front of "Picked up" / "Dropped off" (the status is the text).',
  },
  {
    id: 'fix-done-badge-asset-icon-white',
    source: 'Screen fixes',
    default: true,
    label: 'Done badge on an asset icon: white check on the green circle (it was dark on green)',
    description: 'Done badge on an asset icon: white check on the green circle (it was dark on green).',
  },
  {
    id: 'fix-visible-scrollbars-anywhere-inside-phone',
    source: 'Screen fixes',
    default: true,
    label: 'No visible scrollbars anywhere inside a phone screen (time and date wheels, sheets, lists) in any browser: WebKit/Blink pseudo-element,…',
    description: 'No visible scrollbars anywhere inside a phone screen (time and date wheels, sheets, lists) in any browser: WebKit/Blink pseudo-element, the standard property and the old Edge one, on every element, not just the wheel. Scrolling itself still works.',
  },
  {
    id: 'fix-move-after-move-sequence-number',
    source: 'Screen fixes',
    default: true,
    label: 'Move After / Move to Sequence Number keeps the outline of its block',
    description: 'Move After / Move to Sequence Number keeps the outline of its block.',
  },
  {
    id: 'fix-my-routes-step-titles-15px',
    source: 'Screen fixes',
    default: true,
    label: 'My Routes (empty): step titles ("Add destinations", "Set the start time", "Plan the route") are 15px / 700 as shipped',
    description: 'My Routes (empty): step titles ("Add destinations", "Set the start time", "Plan the route") are 15px / 700 as shipped. With preset one the Body Strong style is 600 and the caption under them 700, so the title was lighter than its own description.',
  },
  {
    id: 'fix-you-tab-guest-avatar-42px',
    source: 'Screen fixes',
    default: true,
    label: 'You tab (m-tab-you): the guest avatar is 42px (was 56) so "Guest" and "Sign in to sync routes..." start exactly under the "You" headline…',
    description: 'You tab (m-tab-you): the guest avatar is 42px (was 56) so "Guest" and "Sign in to sync routes..." start exactly under the "You" headline (left edge 76px: 20px gutter + 42px avatar + 14px gap). Fixes: m-tab-you.',
  },
  {
    id: 'fix-search-route-stop-tiles-were',
    source: 'Screen fixes',
    default: true,
    label: 'Search in Route (t-search, t-search-res, t-search-empty): the stop tiles were 28px with a smaller icon',
    description: 'Search in Route (t-search, t-search-res, t-search-empty): the stop tiles were 28px with a smaller icon; same as the Edit Route More actions now: 40px tile, 12px corners, 18px icon (24px in bare icon mode, like every other tile). Fixes: t-search, t-search-res.',
  },
  {
    id: 'fix-time-picker-wheels-never-show',
    source: 'Screen fixes',
    default: true,
    label: 'Time picker (Start time, e-time): the wheels never show scrollbars, wherever the screen is drawn (board, zoomed view, any wrapper), not…',
    description: 'Time picker (Start time, e-time): the wheels never show scrollbars, wherever the screen is drawn (board, zoomed view, any wrapper), not only inside .phone / .r4m-next.',
  },
  {
    id: 'fix-visible-scrollbars-any-screen-anywhere',
    source: 'Screen fixes',
    default: true,
    label: 'No visible scrollbars on any screen, anywhere in the page (all browsers)',
    description: 'No visible scrollbars on any screen, anywhere in the page (all browsers). Scrolling itself still works.',
  },
  {
    id: 'fix-leading-icon-tile-list-row',
    source: 'Screen fixes',
    default: true,
    label: 'One leading icon tile for every list row (rule: Edit Route More actions): 40px tile, 12px corners, 18px icon, 14px between the tile and…',
    description: 'One leading icon tile for every list row (rule: Edit Route More actions): 40px tile, 12px corners, 18px icon, 14px between the tile and the text. Covers rows (Settings, Default Route Settings, Service Time, Route End, Info, menus), steps, address pins, task / unload rows and search hits. Bare icon mode keeps its own 24px icon without a tile. Radius needs !important: Typeface sets it per element (data-tf-r).',
  },
  {
    id: 'fix-route-overview-destinations-distance-duration',
    source: 'Screen fixes',
    default: true,
    label: 'Route Overview (planned): Destinations / Distance / Duration in the same bordered card as Completed / Failed / Pending on End Route',
    description: 'Route Overview (planned): Destinations / Distance / Duration in the same bordered card as Completed / Failed / Pending on End Route.',
  },
  {
    id: 'fix-app-draws-own-overlay-scrollbar',
    source: 'Screen fixes',
    default: true,
    label: 'The app draws its own overlay scrollbar thumbs (.ovs, injected by script on every scroller, incl',
    description: 'The app draws its own overlay scrollbar thumbs (.ovs, injected by script on every scroller, incl. time pickers): never show them.',
  },
  {
    id: 'board-board-titles-no-screen-counter',
    source: 'Board',
    default: true,
    label: 'Board titles: no screen counter, navy ink',
    description: 'Board titles: no screen counter, navy ink',
  },
  { id: 'board-screen-names', source: 'Board', default: true, label: 'Screen names', description: 'Screen names' },
  { id: 'board-flow-arrows', source: 'Board', default: true, label: 'Flow arrows', description: 'Flow arrows' },

  {
    id: 'board-design-system-block-same-ink',
    source: 'Board',
    default: true,
    label: 'Design system block (left of the divider): same ink as the board titles',
    description: 'Design system block (left of the divider): same ink as the board titles',
  },
  {
    id: 'board-dividers-between-sections-removed',
    source: 'Board',
    default: true,
    label: 'Dividers between sections (horizontal between boards, vertical beside the design system): removed',
    description:
      'Dividers between sections (horizontal between boards, vertical beside the design system): removed. White space and the big titles already separate the sections.',
  },
  {
    id: 'board-phone-no-frame-all-screen',
    source: 'Board',
    default: true,
    label: 'Phone: no frame at all, the screen itself is the object (rounded 46px, soft shadow)',
    description:
      'Phone: no frame at all, the screen itself is the object (rounded 46px, soft shadow). The box keeps its old footprint (390x844) through the 11px margin, so the layout, the screen position and the flow arrows do not move.',
  },
  {
    id: 'board-solo-view-same-light-ground',
    source: 'Board',
    default: true,
    label: 'Solo view (a click on a screen): same light ground and navy ink as the board, instead of the dark stage',
    description:
      'Solo view (a click on a screen): same light ground and navy ink as the board, instead of the dark stage.',
  },
  {
    id: 'board-route-arrows-around-screens',
    source: 'Board',
    default: true,
    label: 'Flow arrows go around the screens instead of through them',
    description:
      "Every arrow is drawn from the right edge of the source to the left edge of the target as one curve. When the target is further along the row, to the left or in another row, that curve runs through the screens in between; such arrows are re-routed through the free space (the corridor under the source's row, then the gutter left of the target). Neighbouring arrows stay as drawn.",
  },
  {
    id: 'board-arrow-labels-avoid-overlap',
    source: 'Board',
    default: true,
    label: 'Flow arrow labels never sit on a screen or on another label',
    description:
      'Each label keeps its place on the middle of its arrow when that is free; otherwise it slides along its own arrow to the nearest free point (above or below the line when a gap is shared).',
  },
  {
    id: 'board-hide-native-scrollbars',
    source: 'Board',
    default: true,
    label: 'Hide native scrollbars (the phone screens draw their own overlay scrollbars)',
    description:
      'Native scrollbars are hidden everywhere (html and every element): the phone screens show their own overlay scrollbars (.ovs), the board pans by drag.',
  },
  {
    id: 'icons-map-tools-sound-settings-pin',
    source: 'Icons',
    default: true,
    label: 'Map tool stack shows Sound, Settings and Pin instead of Full screen, Re-center and My location',
    description:
      'Destination List, Edit Route and its menus: the three map tool buttons show Sound, Settings and Pin (filled MDI glyphs, 24px grid) instead of Frame (full screen), Route sign (re-center) and Crosshair (my location).',
  },
  {
    id: 'icons-filled-home-route',
    source: 'Icons',
    default: true,
    label: 'Home and Route icons use one filled glyph each everywhere',
    description:
      'Start row, origin, home field, search start, settings rows …: the outline home and route glyphs are drawn as filled glyphs (20px grid), in the colour the icon already has.',
  },
  {
    id: 'icons-help-question-mark',
    source: 'Icons',
    default: true,
    label: 'Side menu Help uses the question-mark help glyph',
    description:
      'Side menu: Help uses the same question-mark glyph as every other help icon (design-system help icon, 20px grid, filled).',
  },
  {
    id: 'back-chevron-ink-aligned',
    source: 'Icons',
    default: true,
    label: "Back chevron ink starts at the title's left edge",
    description:
      'Screen header back button (‹ My Routes): the drawn chevron (not its 24px box) starts at the same x as the title below it. Measured from the glyph geometry, so it works for every icon set.',
  },
]
