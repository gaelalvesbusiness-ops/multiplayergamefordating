/**
 * What the Android and iOS apps are built without. There are two native builds:
 *
 * - **The store build**, `npm run build:native` (the `native` mode): what goes to Google Play and
 *   the App Store. It leaves out everything in REPLACED_IN_NATIVE_BUILDS, so the stores review an
 *   app that holds none of it.
 * - **The camera test build**, `npm run build:camera-test-web` (the `native-test` mode): only for
 *   testing on phones, never for a store (android/camera-test and the ios-camera-test workflow in
 *   codemagic.yaml). It keeps view-once photos and the private camera, so they can be tested on
 *   real devices, and still leaves out the restricted couples activities.
 *
 * vite.config.ts replaces each file listed for the build with its stand-in. The website keeps
 * everything, and the database still decides whether each feature is switched on.
 *
 * Paths are from the project's root. Imported by vite.config.ts and the tests too, so imports
 * here are relative, with their extension.
 */
import {
  LEFT_OUT_OF_NATIVE_BUILDS,
  LEFT_OUT_STUB,
  NATIVE_BUILD_MODE,
} from '../content/coupleActivities/nativeBuild.ts'

export { NATIVE_BUILD_MODE }

/** The camera test build's mode. Never used for a build that goes to a store. */
export const NATIVE_TEST_BUILD_MODE = 'native-test'

/** Left out of every native build, the camera test build included. */
const LEFT_OUT_OF_EVERY_NATIVE_BUILD: Readonly<Record<string, string>> = {
  // Restricted couples activities: their text isn't in the native apps at all.
  ...Object.fromEntries(LEFT_OUT_OF_NATIVE_BUILDS.map((file) => [file, LEFT_OUT_STUB])),
  // Cartas da Sedução's cards for the website only. The pack is empty today; whatever is ever
  // added to it is never in the Android and iOS apps.
  'src/content/seductionCards/packs/webOnly.ts': 'src/content/seductionCards/packs/leftOut.ts',
}

/** Each file the store build leaves out, and the file that takes its place. */
export const REPLACED_IN_NATIVE_BUILDS: Readonly<Record<string, string>> = {
  ...LEFT_OUT_OF_EVERY_NATIVE_BUILD,
  // View-once photos and the private camera: there's no automatic image moderation yet (it needs
  // a paid provider), which the stores expect of pictures players send each other, and the store
  // builds don't ask for the camera.
  'src/components/viewOncePhotos/index.tsx': 'src/components/viewOncePhotos/leftOut.tsx',
}

/** Each file the camera test build leaves out: only the restricted couples activities. */
export const REPLACED_IN_NATIVE_TEST_BUILDS: Readonly<Record<string, string>> =
  LEFT_OUT_OF_EVERY_NATIVE_BUILD

/** What a build in `mode` leaves out, or null for the website's builds, which keep everything. */
export function replacedInBuild(mode: string): Readonly<Record<string, string>> | null {
  if (mode === NATIVE_BUILD_MODE) return REPLACED_IN_NATIVE_BUILDS
  if (mode === NATIVE_TEST_BUILD_MODE) return REPLACED_IN_NATIVE_TEST_BUILDS
  return null
}

/**
 * Whether a build has the camera check screen (paths.cameraCheck), which tests the camera on a
 * device without sending anything: the development server and the camera test build only.
 * vite.config.ts compiles the answer in, so other builds don't contain the screen at all.
 */
export function hasCameraCheck(mode: string, command: 'serve' | 'build'): boolean {
  return command === 'serve' || mode === NATIVE_TEST_BUILD_MODE
}
