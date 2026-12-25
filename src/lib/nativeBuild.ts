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
 * **Drafts** awaiting the client's review (DRAFT_FILES: Modo Casal's draft packs and their draft
 * pictures) are kept only by the builds that show drafts (showsDrafts): the development server, the
 * camera test build (the TEST apps), and a website build asked for with MULTIFULGAME_SHOW_DRAFTS
 * set to `true` (the TEST and local previews). Every other build leaves them out, and the store
 * build always does.
 *
 * Paths are from the project's root. Imported by vite.config.ts and the tests too, so imports
 * here are relative, with their extension.
 */
import {
  DRAFT_PACK_FILES,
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

/** Drafts awaiting the client's review, and what takes their place where drafts aren't shown. */
export const DRAFT_FILES: Readonly<Record<string, string>> = {
  ...Object.fromEntries(DRAFT_PACK_FILES.map((file) => [file, LEFT_OUT_STUB])),
  'src/components/couples/draftIllustrationFiles.ts':
    'src/components/couples/draftIllustrationFiles.leftOut.ts',
}

/** Each file the store build leaves out, and the file that takes its place. */
export const REPLACED_IN_NATIVE_BUILDS: Readonly<Record<string, string>> = {
  ...LEFT_OUT_OF_EVERY_NATIVE_BUILD,
  // Drafts are never in a build that goes to a store.
  ...DRAFT_FILES,
  // View-once photos and the private camera: there's no automatic image moderation yet (it needs
  // a paid provider), which the stores expect of pictures players send each other, and the store
  // builds don't ask for the camera.
  'src/components/viewOncePhotos/index.tsx': 'src/components/viewOncePhotos/leftOut.tsx',
}

/** Each file the camera test build leaves out: only the restricted couples activities. */
export const REPLACED_IN_NATIVE_TEST_BUILDS: Readonly<Record<string, string>> =
  LEFT_OUT_OF_EVERY_NATIVE_BUILD

/** The environment variable that asks a website build to keep the drafts. */
export const SHOW_DRAFTS_VARIABLE = 'MULTIFULGAME_SHOW_DRAFTS'

/**
 * Whether a build keeps the drafts awaiting the client's review: the development server, the
 * camera test build, and a website build with MULTIFULGAME_SHOW_DRAFTS set to `true`. Never the
 * store build, whatever is set.
 */
export function showsDrafts(
  mode: string,
  command: 'serve' | 'build',
  variables: Readonly<Record<string, string | undefined>>,
): boolean {
  if (mode === NATIVE_BUILD_MODE) return false
  if (command === 'serve' || mode === NATIVE_TEST_BUILD_MODE) return true
  return variables[SHOW_DRAFTS_VARIABLE] === 'true'
}

/**
 * What a build in `mode` leaves out, or null for a website build that keeps everything: one that
 * shows drafts (`drafts`). The store build leaves the drafts out whatever `drafts` says.
 */
export function replacedInBuild(
  mode: string,
  drafts = false,
): Readonly<Record<string, string>> | null {
  if (mode === NATIVE_BUILD_MODE) return REPLACED_IN_NATIVE_BUILDS
  const replaced = {
    ...(mode === NATIVE_TEST_BUILD_MODE ? REPLACED_IN_NATIVE_TEST_BUILDS : {}),
    ...(drafts ? {} : DRAFT_FILES),
  }
  return Object.keys(replaced).length > 0 ? replaced : null
}

/**
 * Whether a build has the camera check screen (paths.cameraCheck), which tests the camera on a
 * device without sending anything: the development server and the camera test build only.
 * vite.config.ts compiles the answer in, so other builds don't contain the screen at all.
 */
export function hasCameraCheck(mode: string, command: 'serve' | 'build'): boolean {
  return command === 'serve' || mode === NATIVE_TEST_BUILD_MODE
}

/** The environment variable that asks a website build to offer test purchases. */
export const TEST_PURCHASES_VARIABLE = 'MULTIFULGAME_TEST_PURCHASES'

/**
 * Whether a build buys from the shop's test store, with no money, rather than from Google Play
 * or the App Store: the development server, the camera test build (the TEST apps), and a website
 * build asked for with MULTIFULGAME_TEST_PURCHASES set to `true` (the TEST previews). The store
 * build never does. Other website builds offer nothing to buy: purchases are made in the apps.
 * The test store still answers only the synthetic test accounts, and only while the shop's
 * function and the database both allow it (supabase/functions/_shared/shop).
 */
export function hasTestPurchases(
  mode: string,
  command: 'serve' | 'build',
  variables: Readonly<Record<string, string | undefined>>,
): boolean {
  if (mode === NATIVE_BUILD_MODE) return false
  if (command === 'serve' || mode === NATIVE_TEST_BUILD_MODE) return true
  return variables[TEST_PURCHASES_VARIABLE] === 'true'
}
