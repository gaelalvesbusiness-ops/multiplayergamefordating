import type { ReactNode } from 'react'
import { PlayerCard } from './PlayerCard'

interface ProfileLayoutProps {
  username: string | null
  avatarId: string | null
  /** The player's own id, for their custom avatar. */
  playerId?: string
  /** Makes the player card smaller on phones, to leave room for a form. */
  compact?: boolean
  children: ReactNode
}

/** The player card, with other content below it on phones and beside it on larger screens. */
export function ProfileLayout({
  username,
  avatarId,
  playerId,
  compact,
  children,
}: ProfileLayoutProps) {
  return (
    <div className="grid gap-8 md:grid-cols-[15rem_1fr] md:items-start md:gap-12">
      <div className="md:sticky md:top-8">
        <PlayerCard
          username={username}
          avatarId={avatarId}
          playerId={playerId}
          className={compact ? 'mx-auto w-36 md:w-full' : 'mx-auto w-56 md:w-full'}
        />
      </div>
      <div className="grid min-w-0 gap-8">{children}</div>
    </div>
  )
}
