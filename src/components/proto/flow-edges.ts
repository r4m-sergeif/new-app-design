/* Layout of the flow arrows on the board: geometry only, computed from the screen boxes (no DOM).
   - routeAroundScreens: the default arrow is one curve from the right edge of the source to the left edge of the target.
     That is right for neighbours in a row; arrows that would cross other screens are re-routed through the free space
     (down into the corridor under the source's row, along it, up/down the gutter left of the target, in from the left).
   - placeLabels: each label keeps its place when it is free, otherwise it slides along its own arrow to the nearest free point.
   Both are board options (see src/options/registry.ts). */

export interface Box {
  l: number
  t: number
  r: number
  b: number
}

export interface EdgeLayout {
  key: string
  label: string
  from: Box
  to: Box
  /** svg path */
  d: string
  /** points along the path, used for crossing tests and for sliding the label */
  samples: Path
  /** label centre */
  labelX: number
  labelY: number
}

/** A polyline with cumulative lengths, enough to ask for "the point at length L". */
export class Path {
  private readonly lengths: number[] = [0]
  constructor(readonly points: [number, number][]) {
    for (let i = 1; i < points.length; i++)
      this.lengths.push(
        this.lengths[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
      )
  }
  get length(): number {
    return this.lengths[this.lengths.length - 1]
  }
  pointAt(length: number): { x: number; y: number } {
    const target = Math.max(0, Math.min(length, this.length))
    let i = 1
    while (i < this.lengths.length - 1 && this.lengths[i] < target) i++
    const span = this.lengths[i] - this.lengths[i - 1] || 1
    const k = (target - this.lengths[i - 1]) / span
    const [x0, y0] = this.points[i - 1]
    const [x1, y1] = this.points[i]
    return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k }
  }
}

export function bezierPath(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
): Path {
  const points: [number, number][] = []
  const steps = 240
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const u = 1 - t
    points.push([
      u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
      u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
    ])
  }
  return new Path(points)
}

/* Board geometry (board px) */
const NODE_W = 390
const PHONE_TOP = 76
const MID_Y = 498
const ROW_H = 1260
const COL_W = 640

function crossesOtherScreens(path: Path, from: Box, to: Box, boxes: Box[]): boolean {
  for (let i = 0; i <= 90; i++) {
    const pt = path.pointAt((path.length * i) / 90)
    for (const n of boxes) {
      if (n !== from && n !== to && pt.x > n.l + 4 && pt.x < n.r - 4 && pt.y > n.t + PHONE_TOP && pt.y < n.b - 4)
        return true
    }
  }
  return false
}

/** Polyline with rounded corners: the svg path and the points it passes. */
function roundedPolyline(points: number[][], radius: number): { d: string; path: Path } {
  let d = `M${points[0][0]},${points[0][1]}`
  const sampled: [number, number][] = [[points[0][0], points[0][1]]]
  for (let i = 1; i < points.length - 1; i++) {
    const [a, c, b] = [points[i - 1], points[i], points[i + 1]]
    const l1 = Math.hypot(c[0] - a[0], c[1] - a[1])
    const l2 = Math.hypot(b[0] - c[0], b[1] - c[1])
    const r = Math.min(radius, l1 / 2, l2 / 2)
    const p1 = [c[0] - ((c[0] - a[0]) / l1) * r, c[1] - ((c[1] - a[1]) / l1) * r]
    const p2 = [c[0] + ((b[0] - c[0]) / l2) * r, c[1] + ((b[1] - c[1]) / l2) * r]
    d += ` L${p1[0].toFixed(1)},${p1[1].toFixed(1)} Q${c[0]},${c[1]} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
    sampled.push([p1[0], p1[1]])
    for (let k = 1; k <= 8; k++) {
      const t = k / 8
      const u = 1 - t
      sampled.push([u * u * p1[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * c[1] + t * t * p2[1]])
    }
  }
  const end = points[points.length - 1]
  sampled.push([end[0], end[1]])
  return { d: d + ` L${end[0]},${end[1]}`, path: new Path(sampled) }
}

export function routeAroundScreens(edges: EdgeLayout[], boxes: Box[]): EdgeLayout[] {
  const lanes: Record<string, number> = {}
  const outIndex: Record<string, number> = {}
  const inIndex: Record<string, number> = {}
  return edges.map((edge) => {
    const { from: a, to: b } = edge
    const columns = Math.round((b.l - a.l) / COL_W)
    const rows = Math.round((b.t - a.t) / ROW_H)
    if (columns > 0 && !crossesOtherScreens(edge.samples, a, b, boxes)) return edge // neighbours and clean forward arrows stay
    const targetKey = `${b.l},${b.t}`
    const sourceKey = `${a.l},${a.t}`
    const targetIndex = (inIndex[targetKey] = (inIndex[targetKey] || 0) + 1) - 1
    const gutterX = b.l - 70 - (targetIndex % 6) * 22
    const targetY = b.t + MID_Y
    let points: number[][]
    let label: [number, number]
    if (rows >= 0) {
      // same row or below: down into the corridor under the source's row
      const lane = (lanes[a.t] = (lanes[a.t] || 0) + 1) - 1
      const out = (outIndex[sourceKey] = (outIndex[sourceKey] || 0) + 1) - 1
      const startX = a.l + NODE_W / 2 + ((out % 5) - 2) * 18
      const corridorY = a.b + 40 + (lane % 10) * 26
      points = [
        [startX, a.b - 8],
        [startX, corridorY],
        [gutterX, corridorY],
        [gutterX, targetY],
        [b.l - 2, targetY],
      ]
      label = [(startX + gutterX) / 2, corridorY] // middle of the corridor run
    } else {
      // target above: out through the left gutter and up
      const out = (outIndex[sourceKey] = (outIndex[sourceKey] || 0) + 1) - 1
      const startY = a.t + MID_Y + 36 + out * 18
      points = [
        [a.l + 2, startY],
        [gutterX, startY],
        [gutterX, targetY],
        [b.l - 2, targetY],
      ]
      label = [gutterX - 100, (startY + targetY) / 2] // beside the vertical run
    }
    const routed = roundedPolyline(points, 14)
    return { ...edge, d: routed.d, samples: routed.path, labelX: label[0], labelY: label[1] }
  })
}

export function placeLabels(edges: EdgeLayout[], boxes: Box[], measure: (text: string) => number): EdgeLayout[] {
  const blocks = boxes.map((n) => ({ l: n.l - 6, r: n.r + 6, t: n.t - 6, b: n.b + 6 }))
  const placed: Box[] = []
  const hit = (a: Box, b: Box) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b
  const rectAt = (x: number, y: number, w: number): Box => ({ l: x - w / 2 - 8, r: x + w / 2 + 8, t: y - 26, b: y + 6 })
  const free = (rect: Box) => !blocks.some((n) => hit(rect, n)) && !placed.some((n) => hit(rect, n))
  const SHIFTS = [0, -36, 36, -72, 72] // along the arrow first; when a gap is shared, stack above / below the line
  return edges.map((edge) => {
    const width = measure(edge.label)
    let best = { x: edge.labelX, y: edge.labelY }
    if (!free(rectAt(best.x, best.y, width))) {
      const length = edge.samples.length
      search: for (const dy of SHIFTS)
        for (let k = 0; k <= 48; k++)
          for (const side of [-1, 1]) {
            if (k === 0 && side === 1) continue
            const pt = edge.samples.pointAt(length * (0.5 + side * k * 0.01))
            if (free(rectAt(pt.x, pt.y + dy, width))) {
              best = { x: pt.x, y: pt.y + dy }
              break search
            }
          }
    }
    placed.push(rectAt(best.x, best.y, width))
    return { ...edge, labelX: best.x, labelY: best.y }
  })
}
