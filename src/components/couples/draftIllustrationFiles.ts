// The draft pictures of the draft packs' activities (ActivityPack.draft), awaiting the client's
// review: one folder per draft pack. A build that doesn't show drafts, the store build always
// included, replaces this file with draftIllustrationFiles.leftOut.ts (src/lib/nativeBuild.ts), so
// none of them is in it. Never an approved picture's folder: those are in
// activityIllustrationFiles.ts.
export const DRAFT_ILLUSTRATION_FILES: Readonly<Record<string, string>> = import.meta.glob<string>(
  '../../assets/couple-activities-drafts/kama_sutra/*.webp',
  { eager: true, query: '?url', import: 'default' },
)
