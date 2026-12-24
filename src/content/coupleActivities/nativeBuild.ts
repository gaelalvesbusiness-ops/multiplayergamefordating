/**
 * Content that must never be in the Android and iOS apps. `npm run build:native` builds in the
 * `native` mode, and vite.config.ts then replaces each of these files with LEFT_OUT_STUB, so none
 * of their text is in the app those stores review. The website keeps them, and the database still
 * decides whether they're switched on.
 *
 * Paths are from the project's root. tests/coupleActivitiesContent.test.ts checks that every
 * restricted pack is listed here. src/lib/nativeBuild.ts lists everything else native builds leave
 * out.
 */
export const LEFT_OUT_OF_NATIVE_BUILDS: readonly string[] = [
  'src/content/coupleActivities/packs/intimate.ts',
]

/** What replaces them: a pack with no activities. */
export const LEFT_OUT_STUB = 'src/content/coupleActivities/packs/leftOut.ts'

/** The build mode that leaves them out. */
export const NATIVE_BUILD_MODE = 'native'
