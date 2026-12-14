import type { PostgrestError } from '@supabase/supabase-js'
import { isLanguage, type Language } from '@/i18n/languages'
import { translate } from '@/i18n/translate'
import { isCountryCode, type CountryCode } from '@/lib/countries'
import { getSupabase } from '@/lib/supabase'
import type { Json } from '@/types/database'
import { isMissingFromDatabase, toFailure, type Failure, type Result } from './failures'

/**
 * Whether a player is open to meeting people. It isn't whether they're online: the app knows that
 * from their live connection, and never stores it.
 */
export type Availability = 'available' | 'busy' | 'hidden'

export const AVAILABILITIES: Availability[] = ['available', 'busy', 'hidden']

/** The part of a profile other players may see once discovery exists. For now only its owner can. */
export interface PublicProfile {
  countryCode: CountryCode | null
  /** Off unless the player turns it on. */
  showCountry: boolean
  availability: Availability
}

/** The player's chosen language, or null if they follow the device's. */
export async function getPreferredLanguage(userId: string): Promise<Result<Language | null>> {
  const { data, error, status } = await getSupabase()
    .from('profiles')
    .select('preferred_language')
    .eq('id', userId)
    .single()

  if (error) return { data: null, failure: describe(error, status) }
  const language = data.preferred_language
  return { data: isLanguage(language) ? language : null, failure: null }
}

/** Saves the player's language, or null to follow the device's. */
export async function savePreferredLanguage(
  userId: string,
  language: Language | null,
): Promise<Failure | null> {
  const { error, status } = await getSupabase()
    .from('profiles')
    .update({ preferred_language: language })
    .eq('id', userId)
  return error && describe(error, status)
}

export async function getPublicProfile(userId: string): Promise<Result<PublicProfile>> {
  const { data, error, status } = await getSupabase()
    .from('public_profiles')
    .select('country_code, show_country, availability_status')
    .eq('id', userId)
    .single()

  return error
    ? { data: null, failure: describe(error, status) }
    : { data: toPublicProfile(data), failure: null }
}

/** Saves only the settings it's given. */
export async function updatePublicProfile(
  changes: Partial<PublicProfile>,
): Promise<Result<PublicProfile>> {
  const columns: Record<string, Json> = {}
  if (changes.countryCode !== undefined) columns.country_code = changes.countryCode
  if (changes.showCountry !== undefined) columns.show_country = changes.showCountry
  if (changes.availability !== undefined) columns.availability_status = changes.availability

  const { data, error, status } = await getSupabase().rpc('update_public_profile', {
    changes: columns,
  })
  if (error) return { data: null, failure: describe(error, status) }
  const [saved] = data
  return saved
    ? { data: toPublicProfile(saved), failure: null }
    : { data: null, failure: { code: 'unknown', message: translate('failures.unknown') } }
}

function toPublicProfile(row: {
  country_code: string | null
  show_country: boolean
  availability_status: string
}): PublicProfile {
  return {
    countryCode: isCountryCode(row.country_code) ? row.country_code : null,
    showCountry: row.show_country,
    availability: AVAILABILITIES.includes(row.availability_status as Availability)
      ? (row.availability_status as Availability)
      : 'available',
  }
}

/** Until the database has these settings, says so rather than "something went wrong". */
function describe(error: PostgrestError, status: number): Failure {
  if (isMissingFromDatabase(error)) {
    return { code: 'not_ready', message: translate('settings.notReady') }
  }
  return toFailure(error, status)
}
