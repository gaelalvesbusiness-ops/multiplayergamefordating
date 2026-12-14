import { Outlet } from 'react-router'
import { ProfileGate } from '@/components/profile/ProfileGate'

/**
 * Wraps screens that need a username and avatar. Use it inside RequireLogin.
 * Those screens can read the profile with useOutletContext.
 */
export function RequireProfile() {
  return <ProfileGate>{(profile) => <Outlet context={profile} />}</ProfileGate>
}
