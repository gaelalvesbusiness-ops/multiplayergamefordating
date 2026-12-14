import { getPreferredLanguage, savePreferredLanguage } from '@/services/preferences'
import type { Failure } from '@/services/failures'
import type { Language } from './languages'
import { deviceLanguage, readChoice, storeChoice } from './preference'
import { setLanguage } from './translate'

/**
 * Switches the app to `language`, or to the device's if it's null, and remembers the choice: on
 * this device, and in the player's profile if they're logged in, so their other devices follow.
 * If the profile can't be updated, the choice still applies here, and is saved the next time the
 * app starts or they log in.
 */
export async function chooseLanguage(
  language: Language | null,
  userId: string | null,
): Promise<Failure | null> {
  storeChoice({ language, saved: false })
  await setLanguage(language ?? deviceLanguage())
  if (!userId) return null

  const failure = await saveInOrder(userId, language)
  if (!failure) markSaved(language)
  return failure
}

/**
 * When the app starts with a player logged in, or when they log in: a choice made on this device
 * that their profile doesn't have yet is saved to it. Otherwise the profile's choice, made here or
 * on another device, applies here too.
 */
export async function syncLanguage(userId: string): Promise<void> {
  const choice = readChoice()
  if (!choice.saved) {
    if (!(await saveInOrder(userId, choice.language))) markSaved(choice.language)
    return
  }

  const { data: language, failure } = await getPreferredLanguage(userId)
  // Leave things as they are if the profile can't be read, or the player chose meanwhile.
  if (failure || !readChoice().saved) return
  storeChoice({ language, saved: true })
  await setLanguage(language ?? deviceLanguage())
}

// Saves go one at a time, in the order they were made, so the profile ends up with the last choice.
let saving: Promise<unknown> = Promise.resolve()

function saveInOrder(userId: string, language: Language | null): Promise<Failure | null> {
  const request = saving.then(() => savePreferredLanguage(userId, language))
  saving = request.catch(() => undefined)
  return request
}

/** Unless the player has chosen again since. */
function markSaved(language: Language | null) {
  if (readChoice().language === language) storeChoice({ language, saved: true })
}
