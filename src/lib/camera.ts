interface PolicyDocument {
  permissionsPolicy?: { allowsFeature(feature: string): boolean }
  featurePolicy?: { allowsFeature(feature: string): boolean }
}

/**
 * Whether the app's own camera can open on this page: the browser has one, and the site's
 * Permissions-Policy header allows it (public/_headers says `camera=()` until photos are switched
 * on). If not, the player chooses a photo, or takes one with the device's camera app, instead.
 */
export function cameraAllowedHere(): boolean {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return false
  const policy =
    (document as PolicyDocument).permissionsPolicy ?? (document as PolicyDocument).featurePolicy
  return policy ? policy.allowsFeature('camera') : true
}
