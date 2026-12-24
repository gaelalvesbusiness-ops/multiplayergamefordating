// The couples activities' pictures this build has: one folder per open pack, named in
// ILLUSTRATED_PACKS (src/content/coupleActivities/illustrations.ts). Empty today: no picture has
// been made or approved. A restricted pack's folder must never be added here: its pictures would
// then be in the Android and iOS apps, which leave the pack itself out.
export const ACTIVITY_ILLUSTRATION_FILES: Readonly<Record<string, string>> =
  import.meta.glob<string>('../../assets/couple-activities/essentials/*.webp', {
    eager: true,
    query: '?url',
    import: 'default',
  })
