/* Map tiles of the prototype map, keyed "z/x/y". */
const files = import.meta.glob<string>('./*.webp', { eager: true, import: 'default' })
export const TILE_URLS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([file, url]) => [file.slice(2, -5).replace(/_/g, '/'), url]),
)
