import { ref } from 'vue'

/**
 * The `google.maps` namespace. The project does not depend on `@types/google.maps`,
 * so the Maps JavaScript API surface is left untyped.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type GoogleMapsNamespace = any

declare global {
  interface Window {
    google?: { maps?: GoogleMapsNamespace }
    /** Called by the Maps script when the API key is rejected. */
    gm_authFailure?: () => void
    /** JSONP-style callback the Maps script calls once it has loaded. */
    __r4mGoogleMapsReady?: () => void
  }
  // eslint-disable-next-line no-var
  var google: { maps: GoogleMapsNamespace }
}

export const googleMapsApiKey = {
  key: ``,
  mapId: ``,
}.key.trim()

export const googleMapsMapId = {
  key: ``,
  mapId: ``,
}.mapId.trim()

export const googleMapsAvailable = ref(!!googleMapsApiKey)

export let googleMapsLoadPromise: Promise<GoogleMapsNamespace> | null = null

export function loadGoogleMaps(): Promise<GoogleMapsNamespace> {
  if (!googleMapsApiKey) return Promise.reject(Error(`GOOGLE_MAPS_KEY is not set in product/.env`))
  if (window.google?.maps?.Map) return Promise.resolve(google.maps)
  googleMapsLoadPromise ??= new Promise((resolve, reject) => {
    const callbackName = `__r4mGoogleMapsReady`
    const win = window
    win[callbackName] = () => resolve(google.maps)
    win.gm_authFailure = () => (googleMapsAvailable.value = false)
    const script = document.createElement(`script`)
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(googleMapsApiKey)}&v=weekly&language=en&region=US&callback=${callbackName}`
    script.async = true
    script.onerror = () => {
      googleMapsAvailable.value = false
      reject(Error(`Google Maps did not load`))
    }
    document.head.append(script)
  })
  return googleMapsLoadPromise
}
