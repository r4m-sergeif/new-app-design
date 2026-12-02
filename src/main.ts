import { createApp } from 'vue'
import App from '@/components/App.vue'
import { installOverlayScrollbars } from '@/modules/ui/overlay-scrollbars'
import '@/styles/base.css'
import '@/options/css/design-check.css'
import '@/options/css/board.css'
import '@/options/css/screen-fixes.css'
import '@/overlays/typeface/layout-switches.css'
import { startOverlays } from '@/overlays'
import { installOptions } from '@/options'

installOptions()
// before the mount: the saved theme's CSS must be in place before anything computes a style (a style computed
// earlier would animate to the theme through the components' transitions)
startOverlays()
createApp(App).mount('#app')
installOverlayScrollbars()
