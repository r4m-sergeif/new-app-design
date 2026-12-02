// Turns dist-single/ (vite build --mode single) into one page: dist-single/r4m-next.html.
// The build already inlined the images and fonts as data: URIs; this puts the one JS and the one CSS file into the HTML.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = new URL('../dist-single/', import.meta.url).pathname
let html = readFileSync(join(dir, 'index.html'), 'utf8')
const read = (href) => readFileSync(join(dir, href.replace(/^\//, '')), 'utf8')

html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, href) => `<style>${read(href)}</style>`)
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, src) =>
  // a "</script" inside the code would end the element early
  `<script type="module">${read(src).replace(/<\/(script)/gi, '<\\/$1')}</script>`,
)
if (/(src|href)="\/assets\//.test(html)) throw new Error('a file in assets/ is still referenced, not inlined')
writeFileSync(join(dir, 'r4m-next.html'), html)
console.log(`dist-single/r4m-next.html  ${(Buffer.byteLength(html) / 1048576).toFixed(1)} MB`)
