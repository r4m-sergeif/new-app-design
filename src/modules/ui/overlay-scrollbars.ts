export const OVERLAY_SCROLLBAR_CSS = `
*{scrollbar-width:thin;scrollbar-color:rgba(0,0,0,.18) transparent}
.phone__screen *{scrollbar-width:none}
.phone__screen *::-webkit-scrollbar{display:none}
.ovs{position:absolute;z-index:500;width:6px;min-height:24px;border-radius:3px;background:rgba(0,0,0,.12);cursor:default;transition:background-color 120ms ease}
.ovs:hover{background:rgba(0,0,0,.2)}
.ovs--light{background:rgba(255,255,255,.24)}
.ovs--light:hover{background:rgba(255,255,255,.36)}
`

/** Thumb element of each scroll container that currently has an overlay scrollbar. */
export const overlayScrollbarThumbs = new Map<Element, HTMLElement>()

/** Nodes whose phone screens need their overlay scrollbars refreshed on the next flush. */
export const pendingScrollbarRefreshTargets = new Set<Node>()

export let scrollbarRefreshTimer = 0

/** Whether the first non-transparent background behind `element` is dark (to pick a light thumb). */
export function hasDarkBackground(element: Element) {
  for (let node: Element | null = element; node; node = node.parentElement) {
    const match = getComputedStyle(node).backgroundColor.match(/rgba?\(([^)]+)\)/)
    if (!match) continue
    const [red, green, blue, alpha = 1] = match[1]
      .split(/[ ,/]+/)
      .filter(Boolean)
      .map(Number)
    if (!(alpha < 0.5)) return 0.2126 * red + 0.7152 * green + 0.0722 * blue < 110
  }
  return false
}

/** Places `thumb` over the right edge of `scroller`, in the (possibly scaled) coordinate space of `screen`. */
export function positionOverlayScrollbarThumb(scroller: Element, thumb: HTMLElement, screen: HTMLElement) {
  const maxScroll = scroller.scrollHeight - scroller.clientHeight
  if (!scroller.isConnected || maxScroll <= 1) {
    thumb.style.display = `none`
    return
  }
  const screenRect = screen.getBoundingClientRect(),
    scale = screenRect.width / (screen.offsetWidth || 1) || 1,
    scrollerRect = scroller.getBoundingClientRect(),
    track = scroller.clientHeight - 16,
    thumbHeight = Math.max(24, (track * scroller.clientHeight) / scroller.scrollHeight),
    top = (scrollerRect.top - screenRect.top) / scale + 8 + ((track - thumbHeight) * scroller.scrollTop) / maxScroll,
    left = (scrollerRect.left - screenRect.left) / scale + scroller.clientWidth - 8
  thumb.style.display = ``
  thumb.style.top = `${top}px`
  thumb.style.left = `${left}px`
  thumb.style.height = `${thumbHeight}px`
}

/** Creates (or reuses) the draggable overlay thumb of `scroller` inside `screen` and positions it. */
export function attachOverlayScrollbar(scroller: Element, screen: HTMLElement) {
  let thumb = overlayScrollbarThumbs.get(scroller)
  if (!(thumb && thumb.isConnected)) {
    thumb = document.createElement(`div`)
    thumb.className = `ovs`
    thumb.addEventListener(`pointerdown`, (downEvent) => {
      downEvent.stopPropagation()
      downEvent.preventDefault()
      const startY = downEvent.clientY,
        startScrollTop = scroller.scrollTop,
        scale = screen.getBoundingClientRect().width / (screen.offsetWidth || 1) || 1,
        onMove = (moveEvent: PointerEvent) => {
          scroller.scrollTop =
            startScrollTop + ((moveEvent.clientY - startY) / scale / scroller.clientHeight) * scroller.scrollHeight
        },
        onUp = () => {
          window.removeEventListener(`pointermove`, onMove)
          window.removeEventListener(`pointerup`, onUp)
        }
      window.addEventListener(`pointermove`, onMove)
      window.addEventListener(`pointerup`, onUp)
    })
    screen.appendChild(thumb)
    overlayScrollbarThumbs.set(scroller, thumb)
  }
  thumb.classList.toggle(`ovs--light`, hasDarkBackground(scroller))
  positionOverlayScrollbarThumb(scroller, thumb, screen)
}

export function refreshPhoneScreenScrollbars(screen: HTMLElement) {
  for (const element of screen.querySelectorAll(`*`)) {
    if (element.classList.contains(`ovs`)) continue
    const overflowY = getComputedStyle(element).overflowY
    if (
      (overflowY === `auto` || overflowY === `scroll`) &&
      element.scrollHeight > element.clientHeight + 1 &&
      element.clientHeight > 40
    )
      attachOverlayScrollbar(element, screen)
  }
  for (const [scroller, thumb] of overlayScrollbarThumbs)
    if (scroller.isConnected) {
      if (thumb.parentElement === screen) positionOverlayScrollbarThumb(scroller, thumb, screen)
    } else {
      thumb.remove()
      overlayScrollbarThumbs.delete(scroller)
    }
}

export function flushOverlayScrollbarRefresh() {
  scrollbarRefreshTimer = 0
  const screens = new Set<HTMLElement>()
  for (const target of pendingScrollbarRefreshTargets) {
    const screen = target instanceof HTMLElement ? target.closest<HTMLElement>(`.phone__screen`) : null
    if (screen) screens.add(screen)
    else if (target === document.body)
      document.querySelectorAll<HTMLElement>(`.phone__screen`).forEach((phoneScreen) => screens.add(phoneScreen))
  }
  pendingScrollbarRefreshTargets.clear()
  screens.forEach(refreshPhoneScreenScrollbars)
}

/** Queues a refresh of the overlay scrollbars around `target` (debounced by 250 ms). */
export function scheduleOverlayScrollbarRefresh(target: Node) {
  pendingScrollbarRefreshTargets.add(target)
  scrollbarRefreshTimer ||= window.setTimeout(flushOverlayScrollbarRefresh, 250)
}

export function installOverlayScrollbars() {
  const style = document.createElement(`style`)
  style.textContent = OVERLAY_SCROLLBAR_CSS
  document.head.appendChild(style)
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      const target = mutation.target
      const isThumbMutation =
        target instanceof HTMLElement &&
        (target.classList.contains(`ovs`) ||
          ([...mutation.addedNodes].every((node) => node instanceof HTMLElement && node.classList.contains(`ovs`)) &&
            mutation.addedNodes.length))
      if (!isThumbMutation)
        scheduleOverlayScrollbarRefresh(target.nodeType === 1 ? target : (target.parentElement ?? document.body))
    }
  }).observe(document.body, {
    childList: true,
    subtree: true,
  })
  document.addEventListener(
    `scroll`,
    (event) => {
      const target = event.target,
        thumb = target instanceof HTMLElement ? overlayScrollbarThumbs.get(target) : undefined,
        screen = thumb?.parentElement
      if (thumb && screen) positionOverlayScrollbarThumb(target as HTMLElement, thumb, screen)
    },
    true,
  )
  window.addEventListener(`resize`, () => scheduleOverlayScrollbarRefresh(document.body))
  scheduleOverlayScrollbarRefresh(document.body)
}
