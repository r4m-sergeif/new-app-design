# Bundle → Vue sources

`legacy/r4m-next.html` is the production build the sources were lost for. These scripts rebuild
`src/components/*.vue`, `src/modules/*.ts`, `src/styles/*.css`, `src/assets/**` and `src/main.ts` from it.

- `analyze.cjs` — splits the bundle into top-level items, maps the minified Vue runtime helpers, finds the components.
- `template.cjs` — turns compiled render functions back into `<template>` markup (v-if/v-for/v-model/slots…).
- `css.cjs` — undoes scoped CSS (`[data-v-…]` → plain / `:deep()` / `:slotted()`) and splits it per component.
- `emit.cjs` — decides which file every item lives in and prints the files; imports follow the original module order,
  so Vite injects the styles in the same order as the old build (the cascade depends on it).
- `src/scope-ids.json` keeps every component's original `data-v-…` id (see `vite.config.ts`), so
  `src/options/css/screen-fixes.css` (a few rules still target a `data-v-…` id) and the typeface panel keep matching.

Run (dependencies are not part of the app; install them anywhere and point NODE_PATH there):

```bash
npm i --prefix /tmp/decompile-deps @babel/parser@7 @babel/traverse@7 @babel/generator@7 @babel/types@7 postcss@8 postcss-selector-parser@7 prettier@3
NODE_PATH=/tmp/decompile-deps/node_modules node --stack-size=8000 tools/decompile/index.cjs
```

It overwrites `src/components`, `src/modules`, `src/styles`, `src/assets` and `src/main.ts`. Once the generated code
is edited by hand, do not run it again.
