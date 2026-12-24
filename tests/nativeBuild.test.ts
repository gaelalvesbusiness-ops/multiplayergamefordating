// The native builds (Milestone 3 Step 5 corrections): the store apps stay as they were, never
// asking for the camera and without the view-once photos, and the separate CAMERA TEST apps,
// for phones only, have both. Each kind of build is set up in its own files.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { parseEnv } from 'node:util'
import { test } from 'node:test'
import viteConfig from '../vite.config.ts'
import {
  hasCameraCheck,
  NATIVE_BUILD_MODE,
  NATIVE_TEST_BUILD_MODE,
  REPLACED_IN_NATIVE_BUILDS,
  REPLACED_IN_NATIVE_TEST_BUILDS,
  replacedInBuild,
} from '../src/lib/nativeBuild.ts'

const ROOT = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(ROOT, path), 'utf8')

const PHOTOS = 'src/components/viewOncePhotos/index.tsx'
const INTIMATE = 'src/content/coupleActivities/packs/intimate.ts'
const WEB_ONLY_CARDS = 'src/content/seductionCards/packs/webOnly.ts'

test('the store build leaves out the photos and the restricted and web-only packs, the camera test build only the packs', () => {
  assert.equal(NATIVE_BUILD_MODE, 'native')
  assert.equal(NATIVE_TEST_BUILD_MODE, 'native-test')
  assert.deepEqual(
    Object.keys(REPLACED_IN_NATIVE_BUILDS).sort(),
    [INTIMATE, PHOTOS, WEB_ONLY_CARDS].sort(),
  )
  assert.equal(REPLACED_IN_NATIVE_BUILDS[PHOTOS], 'src/components/viewOncePhotos/leftOut.tsx')
  assert.deepEqual(
    Object.keys(REPLACED_IN_NATIVE_TEST_BUILDS).sort(),
    [INTIMATE, WEB_ONLY_CARDS].sort(),
  )
  assert.equal(
    REPLACED_IN_NATIVE_BUILDS[WEB_ONLY_CARDS],
    'src/content/seductionCards/packs/leftOut.ts',
  )
  assert.equal(replacedInBuild('native'), REPLACED_IN_NATIVE_BUILDS)
  assert.equal(replacedInBuild('native-test'), REPLACED_IN_NATIVE_TEST_BUILDS)
  // The website's builds keep everything: the database decides what's switched on.
  for (const mode of ['production', 'development', 'testproject']) {
    assert.equal(replacedInBuild(mode), null, mode)
  }
})

function exportedNames(file: string): string[] {
  const names = [...read(file).matchAll(/export (?:const|function|class) (\w+)/g)].map(
    ([, name]) => name ?? '',
  )
  for (const [, list] of read(file).matchAll(/export \{([^}]+)\}/g)) {
    names.push(
      ...(list ?? '').split(',').map(
        (name) =>
          name
            .trim()
            .split(/\s+as\s+/)
            .pop() ?? '',
      ),
    )
  }
  return names.filter(Boolean).sort()
}

test('each file left out has a stand-in, with the same exports', () => {
  for (const [file, stub] of Object.entries(REPLACED_IN_NATIVE_BUILDS)) {
    assert.ok(existsSync(join(ROOT, file)), file)
    assert.ok(existsSync(join(ROOT, stub)), stub)
  }
  assert.deepEqual(exportedNames(PHOTOS), exportedNames(REPLACED_IN_NATIVE_BUILDS[PHOTOS] ?? ''))
})

function sourceFiles(folder: string): string[] {
  return readdirSync(join(ROOT, folder)).flatMap((name) => {
    const path = `${folder}/${name}`
    if (statSync(join(ROOT, path)).isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(name) ? [path] : []
  })
}

test('the rest of the app reaches the photos only through the file the store build replaces', () => {
  const reaching: string[] = []
  for (const file of sourceFiles('src')) {
    if (file.startsWith('src/components/viewOncePhotos/')) continue
    for (const [, from] of read(file).matchAll(/from '([^']*viewOncePhotos[^']*)'/g)) {
      if (!/viewOncePhotos$/.test(from ?? '')) reaching.push(`${file}: ${from}`)
    }
  }
  // The camera check is compiled out of every build but the camera test build (__CAMERA_CHECK__).
  assert.deepEqual(reaching, [
    'src/pages/CameraCheckPage.tsx: @/components/viewOncePhotos/PhotoCapture',
    'src/pages/CameraCheckPage.tsx: @/components/viewOncePhotos/PrivateCamera',
  ])
  assert.match(read('src/routes/router.tsx'), /const cameraCheckRoutes = __CAMERA_CHECK__\n/)
})

function config(mode: string, command: 'serve' | 'build') {
  const made = typeof viteConfig === 'function' ? viteConfig({ mode, command }) : viteConfig
  assert.ok(!(made instanceof Promise))
  return made
}

/** Runs `check` with VITE_SUPABASE_URL set to `url`, which comes before the .env files. */
function withDatabaseUrl(url: string, check: () => void) {
  const before = process.env.VITE_SUPABASE_URL
  process.env.VITE_SUPABASE_URL = url
  try {
    check()
  } finally {
    if (before === undefined) delete process.env.VITE_SUPABASE_URL
    else process.env.VITE_SUPABASE_URL = before
  }
}

test('the camera check is only in the development server and the camera test build', () => {
  assert.equal(hasCameraCheck('development', 'serve'), true)
  assert.equal(hasCameraCheck('testproject', 'serve'), true)
  assert.equal(hasCameraCheck('native-test', 'build'), true)
  for (const mode of ['production', 'native', 'testproject', 'development']) {
    assert.equal(hasCameraCheck(mode, 'build'), false, mode)
  }
  withDatabaseUrl('https://camera-test-only.supabase.co', () => {
    assert.equal(config('production', 'build').define?.__CAMERA_CHECK__, 'false')
    assert.equal(config('native', 'build').define?.__CAMERA_CHECK__, 'false')
    assert.equal(config('native-test', 'build').define?.__CAMERA_CHECK__, 'true')
    assert.equal(config('development', 'serve').define?.__CAMERA_CHECK__, 'true')
  })
})

test("the camera test build refuses the real app's Supabase project, or none", () => {
  withDatabaseUrl('', () => {
    assert.throws(() => config('native-test', 'build'), /needs the test project/)
  })
  const real = existsSync(join(ROOT, '.env.local'))
    ? parseEnv(read('.env.local')).VITE_SUPABASE_URL
    : undefined
  if (real) {
    withDatabaseUrl(real, () => {
      assert.throws(() => config('native-test', 'build'), /same Supabase project as \.env\.local/)
      // The other builds aren't affected.
      assert.doesNotThrow(() => config('native', 'build'))
    })
  }
})

test('the Android app as it goes to Google Play never asks for the camera', () => {
  const manifest = read('android/app/src/main/AndroidManifest.xml')
  assert.doesNotMatch(manifest, /android\.permission\.CAMERA/)
  assert.doesNotMatch(manifest, /android\.hardware\.camera/)
  assert.deepEqual(
    [...manifest.matchAll(/<uses-permission android:name="([^"]+)"/g)].map(([, name]) => name),
    ['android.permission.INTERNET'],
  )
  const gradle = read('android/app/build.gradle')
  assert.doesNotMatch(gradle, /camera/i)
  assert.match(gradle, /applicationId "com\.multiplayergamefordating\.app"/)
  assert.match(read('package.json'), /"build:native-web": "tsc -b && vite build --mode native"/)
})

test('the Android CAMERA TEST app: its own ID and name, the camera, a debug build only', () => {
  const script = read('android/camera-test/camera-test.init.gradle')
  assert.match(script, /applicationIdSuffix = '\.cameratest'/)
  assert.match(script, /it\.contains\('release'\) \|\| it\.contains\('bundle'\)/)
  assert.match(script, /withBuildType\('release'\)\) \{ it\.enable = false \}/)
  // Its own build folder, so the store app's files in android/app/build are never replaced.
  assert.match(script, /layout\.buildDirectory\.set\(new File\(out, 'gradle\/app'\)\)/)
  assert.match(script, /def out = new File\(cameraTest, 'build'\)/)
  assert.match(script, /manifest\.srcFile\(new File\(cameraTest, 'AndroidManifest\.xml'\)\)/)

  const manifest = read('android/camera-test/AndroidManifest.xml')
  assert.deepEqual(
    [...manifest.matchAll(/<uses-permission android:name="([^"]+)"/g)].map(([, name]) => name),
    ['android.permission.CAMERA'],
  )
  assert.match(manifest, /android\.hardware\.camera" android:required="false"/)
  assert.match(read('android/camera-test/res/values/strings.xml'), />CAMERA TEST</)
  assert.match(
    read('package.json'),
    /"build:camera-test-web": "tsc -b && vite build --mode native-test --outDir android\/camera-test\/build\/assets\/public"/,
  )
  // Built files and the test project's settings stay out of Git.
  assert.match(read('android/.gitignore'), /^build\/$/m)
  assert.match(read('.gitignore'), /^\.env\.\*$/m)
})

test('the iOS app in the repository never asks for the camera', () => {
  assert.doesNotMatch(read('ios/App/App/Info.plist'), /NSCameraUsageDescription/)
  const project = read('ios/App/App.xcodeproj/project.pbxproj')
  assert.equal(
    [...project.matchAll(/PRODUCT_BUNDLE_IDENTIFIER = com\.multiplayergamefordating\.app;/g)]
      .length,
    2,
  )
  assert.doesNotMatch(project, /cameratest/)
})

function workflow(name: string): string {
  const file = read('codemagic.yaml')
  const start = file.indexOf(`\n  ${name}:\n`)
  assert.ok(start >= 0, name)
  const next = file.slice(start + 1).search(/\n {2}[a-z-]+:\n/)
  return next < 0 ? file.slice(start) : file.slice(start, start + 1 + next)
}

test('Codemagic: the TestFlight app is built as before, the CAMERA TEST app apart from it', () => {
  const store = workflow('ios-testflight')
  assert.match(store, /npm run build:native-web\n/)
  assert.match(store, /distribution_type: app_store/)
  assert.match(store, /bundle_identifier: com\.multiplayergamefordating\.app\n/)
  assert.doesNotMatch(store, /native-test|NSCameraUsageDescription|cameratest|supabase_camera_test/)

  const cameraTest = workflow('ios-camera-test')
  assert.match(cameraTest, /npx vite build --mode native-test\n/)
  assert.match(cameraTest, /distribution_type: development/)
  assert.match(cameraTest, /bundle_identifier: com\.multiplayergamefordating\.app\.cameratest\n/)
  assert.match(cameraTest, /plutil -insert NSCameraUsageDescription/)
  // The test project's settings only, and never uploaded.
  assert.match(cameraTest, /groups:\n\s+# [^\n]*\n(?:\s+#[^\n]*\n)*\s+- supabase_camera_test\n/)
  assert.doesNotMatch(cameraTest, /- supabase\n|- app_store\n/)
  assert.doesNotMatch(cameraTest, /^\s+publishing:/m)
  assert.doesNotMatch(cameraTest, /submit_to_/)
})
