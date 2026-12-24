import type { ActivityPack } from '../types.ts'

/**
 * What a native build gets instead of a restricted pack (nativeBuild.ts): no activities and no
 * text. The app then neither offers the pack nor tells the database it can show it, so the
 * database never draws from it for this device.
 */
export default {
  id: 'left_out',
  restricted: true,
  name: { 'pt-BR': '', en: '', es: '' },
  description: { 'pt-BR': '', en: '', es: '' },
  activities: [],
} satisfies ActivityPack
