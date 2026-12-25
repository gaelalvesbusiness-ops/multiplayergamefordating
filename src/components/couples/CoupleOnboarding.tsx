import { Heart, Link2, Mail, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { PasteInvitationLink } from '@/components/games/PasteInvitationLink'
import { ShareLink } from '@/components/games/ShareLink'
import { AvatarPicture } from '@/components/profile/AvatarPicture'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useCouple } from '@/hooks/useCouple'
import { useDiscovery } from '@/hooks/useDiscovery'
import { useFriends } from '@/hooks/useFriends'
import { useTranslation } from '@/hooks/useTranslation'
import { APP_NAME } from '@/lib/app'
import { findAvatar } from '@/lib/avatars'
import { formatDeadline } from '@/lib/dates'
import { getSentCoupleLink, rememberSentCoupleLink } from '@/lib/invitationLink'
import { paths } from '@/routes/paths'
import {
  answerCoupleInvitation,
  cancelCoupleInvitation,
  createCoupleLink,
  inviteCouplePartner,
  type Couple,
} from '@/services/couples'
import { CoupleMedallion, CoupleSection } from './CoupleBits'

const STEPS = ['invite', 'accept', 'confirm', 'open'] as const

/**
 * Before the player has a partner: what Modo Casal is, the invitations waiting, and inviting a
 * partner with a private link or straight from their friends or matches.
 */
export function CoupleOnboarding({
  couples,
  onNotice,
}: {
  couples: Couple[]
  onNotice: (text: string) => void
}) {
  const { t } = useTranslation()
  const received = couples.filter(({ status, invitedByMe }) => status === 'invited' && !invitedByMe)
  const sent = couples.filter(({ status, invitedByMe }) => status === 'invited' && invitedByMe)
  const ended = couples.find(({ status, partner }) => status === 'ended' && partner)
  const sentTo = sent.flatMap(({ partner }) => (partner ? [partner.id] : []))
  // They've invited this player already: answered above, not invited back.
  const from = received.flatMap(({ partner }) => (partner ? [partner.id] : []))

  return (
    <div className="grid gap-10">
      <Card className="grid gap-5 motion-safe:animate-rise">
        <div className="flex items-start gap-4">
          <CoupleMedallion size="lg" />
          <div className="grid min-w-0 gap-1">
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              {t('couples.intro.title')}
            </h2>
            <p className="text-ink-muted">{t('couples.intro.text')}</p>
          </div>
        </div>
        <ol className="grid gap-3 sm:grid-cols-2">
          {STEPS.map((step, index) => (
            <li
              key={step}
              className="flex items-start gap-3 rounded-control bg-ivory-tint p-3 ring-1 ring-ivory-edge"
            >
              <span
                aria-hidden
                className="grid size-7 shrink-0 place-items-center rounded-full bg-wine font-display text-sm font-semibold text-champagne"
              >
                {index + 1}
              </span>
              <span>{t(`couples.intro.steps.${step}`)}</span>
            </li>
          ))}
        </ol>
        <p className="text-sm text-ink-muted">{t('couples.privacy')}</p>
      </Card>

      {ended?.partner && (
        <Card className="grid gap-1">
          <h2 className="font-display text-xl font-semibold">
            {t('couples.ended.title', { username: ended.partner.username })}
          </h2>
          <p className="text-ink-muted">{t('couples.ended.text')}</p>
        </Card>
      )}

      {received.length + sent.length > 0 && (
        <CoupleSection id="couple-invitations" title={t('couples.invitations.heading')}>
          <ul className="grid gap-4 lg:grid-cols-2">
            {received.map((couple) => (
              <ReceivedInvitation key={couple.id} couple={couple} onNotice={onNotice} />
            ))}
            {sent.map((couple) => (
              <SentInvitation key={couple.id} couple={couple} onNotice={onNotice} />
            ))}
          </ul>
        </CoupleSection>
      )}

      <CoupleSection id="couple-invite" title={t('couples.invite.heading')}>
        <div className="grid gap-4 lg:grid-cols-2">
          <LinkInvitation hasLink={sent.some(({ invitedVia }) => invitedVia === 'link')} />
          <FriendInvitation sentTo={sentTo} from={from} />
          <MatchInvitation sentTo={sentTo} from={from} />
          <PasteInvitationLink kind="couple" />
        </div>
      </CoupleSection>
    </div>
  )
}

function PartnerPicture({ avatarId }: { avatarId: string | null }) {
  return (
    <div className={`${portraitFrame} w-14 shrink-0 self-start sm:w-16`}>
      <AvatarPicture avatar={findAvatar(avatarId)} />
    </div>
  )
}

function ReceivedInvitation({
  couple,
  onNotice,
}: {
  couple: Couple
  onNotice: (text: string) => void
}) {
  const { t } = useTranslation()
  const hub = useCouple()
  const [busy, setBusy] = useState<'accept' | 'decline' | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const username = couple.partner?.username ?? ''

  async function answer(accept: boolean) {
    setBusy(accept ? 'accept' : 'decline')
    setProblem(null)
    const { failure } = await answerCoupleInvitation(couple.id, accept)
    if (failure) setProblem(failure.message)
    else if (!accept) onNotice(t('couples.invitations.declined'))
    await hub.refresh()
    setBusy(null)
  }

  return (
    <li>
      <Card className="grid gap-4 p-4 sm:p-5">
        <div className="flex gap-4">
          <PartnerPicture avatarId={couple.partner?.avatarId ?? null} />
          <div className="grid min-w-0 content-start gap-1">
            <p className="flex items-start gap-2 font-semibold wrap-anywhere">
              <Mail aria-hidden className="mt-0.5 size-4.5 shrink-0 text-crimson" />
              {t('couples.invitations.from', { username })}
            </p>
            <p className="text-sm text-ink-muted">
              {couple.invitedVia === 'match'
                ? t('couples.invitations.fromMatch')
                : t('couples.link.text')}
            </p>
            <p className="text-sm font-semibold text-crimson">
              {t('couples.invitations.answerBy', { date: formatDeadline(couple.expiresAt) })}
            </p>
          </div>
        </div>
        {problem && <Alert>{problem}</Alert>}
        <div className="flex flex-wrap gap-3">
          <Button
            size="sm"
            loading={busy === 'accept'}
            disabled={busy !== null}
            onClick={() => void answer(true)}
          >
            {t('couples.invitations.accept')}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            loading={busy === 'decline'}
            disabled={busy !== null}
            onClick={() => void answer(false)}
          >
            {t('couples.invitations.decline')}
          </Button>
        </div>
      </Card>
    </li>
  )
}

function SentInvitation({
  couple,
  onNotice,
}: {
  couple: Couple
  onNotice: (text: string) => void
}) {
  const { t } = useTranslation()
  const hub = useCouple()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  // Only on the device that made it: the database keeps only a fingerprint of the secret.
  const token = couple.invitedVia === 'link' ? getSentCoupleLink(couple.id) : undefined

  async function cancel() {
    setBusy(true)
    setProblem(null)
    const { failure } = await cancelCoupleInvitation(couple.id)
    if (failure) setProblem(failure.message)
    else onNotice(t('couples.invitations.cancelled'))
    await hub.refresh()
    setBusy(false)
  }

  return (
    <li>
      <Card className="grid gap-4 p-4 sm:p-5">
        <div className="flex gap-4">
          {couple.partner ? (
            <PartnerPicture avatarId={couple.partner.avatarId} />
          ) : (
            <span
              aria-hidden
              className="grid size-14 shrink-0 place-items-center rounded-full bg-ivory-tint text-crimson ring-1 ring-ivory-edge"
            >
              <Link2 className="size-6" />
            </span>
          )}
          <div className="grid min-w-0 content-start gap-1">
            <p className="font-semibold wrap-anywhere">
              {couple.partner
                ? t('couples.invitations.to', { username: couple.partner.username })
                : t('couples.invitations.byLink')}
            </p>
            <p className="text-sm font-semibold text-crimson">
              {t('couples.invitations.waitingUntil', { date: formatDeadline(couple.expiresAt) })}
            </p>
          </div>
        </div>
        {token && <p className="text-sm font-semibold text-crimson">{t('couples.invite.ready')}</p>}
        {token && (
          <ShareLink
            token={token}
            path={paths.coupleInvite}
            message={t('couples.invite.shareMessage', { app: APP_NAME })}
            where="couples"
          />
        )}
        {problem && <Alert>{problem}</Alert>}
        <Button
          variant="secondary"
          size="sm"
          className="justify-self-start"
          loading={busy}
          onClick={() => void cancel()}
        >
          {t('couples.invitations.cancel')}
        </Button>
      </Card>
    </li>
  )
}

/** A private link: only whoever gets it can accept. A new link replaces the one waiting. */
function LinkInvitation({ hasLink }: { hasLink: boolean }) {
  const { t } = useTranslation()
  const hub = useCouple()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function create() {
    setBusy(true)
    setProblem(null)
    const { data, failure } = await createCoupleLink()
    if (failure) setProblem(failure.message)
    else rememberSentCoupleLink(data.coupleId, data.token)
    await hub.refresh()
    setBusy(false)
  }

  return (
    <Card className="grid content-start gap-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-crimson/10 text-crimson ring-1 ring-crimson/20"
        >
          <Link2 className="size-5" />
        </span>
        <div className="grid min-w-0 gap-1">
          <h3 className="font-display text-xl font-semibold">{t('couples.invite.linkTitle')}</h3>
          <p className="text-ink-muted">{t('couples.invite.linkText')}</p>
        </div>
      </div>
      {problem && <Alert>{problem}</Alert>}
      <Button
        variant={hasLink ? 'secondary' : 'primary'}
        className="justify-self-start"
        loading={busy}
        onClick={() => void create()}
      >
        {hasLink ? t('couples.invite.createAgain') : t('couples.invite.create')}
      </Button>
    </Card>
  )
}

/** Straight to a friend: someone the player has already played with through an invitation. */
function FriendInvitation({ sentTo, from }: { sentTo: string[]; from: string[] }) {
  const { t } = useTranslation()
  const { state } = useFriends()

  let list
  if (state.status === 'loading') list = null
  else if (state.status === 'ready' && state.friends.length > 0) {
    list = (
      <ul className="grid divide-y divide-ivory-edge">
        {state.friends
          .filter(({ id }) => !from.includes(id))
          .map((friend) => (
            <InviteRow key={friend.id} player={friend} invited={sentTo.includes(friend.id)} />
          ))}
      </ul>
    )
  } else {
    list = (
      <p className="text-sm text-ink-muted">
        {state.status === 'ready'
          ? t('couples.invite.noFriends')
          : t('couples.invite.friendsUnavailable')}
      </p>
    )
  }

  return (
    <Card className="grid content-start gap-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-diamond/10 text-diamond ring-1 ring-diamond/20"
        >
          <UsersRound className="size-5" />
        </span>
        <div className="grid min-w-0 gap-1">
          <h3 className="font-display text-xl font-semibold">{t('couples.invite.friendsTitle')}</h3>
          <p className="text-ink-muted">{t('couples.invite.friendsText')}</p>
        </div>
      </div>
      {list}
    </Card>
  )
}

/**
 * Straight to a match: someone the player matched with, while both can meet players. Not shown
 * while matches aren't available to them (discovery off, or not a verified adult). A match who is
 * also a friend is listed once, with the friends: what it makes depends on the friendship then.
 */
function MatchInvitation({ sentTo, from }: { sentTo: string[]; from: string[] }) {
  const { t } = useTranslation()
  const { matches } = useDiscovery()
  const friends = useFriends()
  if (matches.status === 'unavailable') return null
  const friendIds =
    friends.state.status === 'ready' ? friends.state.friends.map(({ id }) => id) : []
  const shown =
    matches.status === 'ready'
      ? matches.matches.filter(
          ({ player }) => !from.includes(player.id) && !friendIds.includes(player.id),
        )
      : []

  let list
  if (matches.status === 'loading') list = null
  else if (shown.length > 0) {
    list = (
      <ul className="grid divide-y divide-ivory-edge">
        {shown.map(({ id, player }) => (
          <InviteRow key={id} player={player} invited={sentTo.includes(player.id)} />
        ))}
      </ul>
    )
  } else {
    list = (
      <p className="text-sm text-ink-muted">
        {matches.status === 'ready'
          ? t('couples.invite.noMatches')
          : t('couples.invite.matchesUnavailable')}
      </p>
    )
  }

  return (
    <Card className="grid content-start gap-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-crimson/10 text-crimson ring-1 ring-crimson/20"
        >
          <Heart className="size-5" />
        </span>
        <div className="grid min-w-0 gap-1">
          <h3 className="font-display text-xl font-semibold">{t('couples.invite.matchesTitle')}</h3>
          <p className="text-ink-muted">{t('couples.invite.matchesText')}</p>
        </div>
      </div>
      {list}
    </Card>
  )
}

function InviteRow({
  player,
  invited,
}: {
  player: { id: string; username: string; avatarId: string | null }
  invited: boolean
}) {
  const { t } = useTranslation()
  const hub = useCouple()
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const { username } = player

  async function invite() {
    setBusy(true)
    setProblem(null)
    const { failure } = await inviteCouplePartner(player.id)
    if (failure) setProblem(failure.message)
    await hub.refresh()
    setBusy(false)
  }

  return (
    <li className="grid gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex items-center gap-3">
        <div className={`${portraitFrame} w-11 shrink-0`}>
          <AvatarPicture avatar={findAvatar(player.avatarId)} playerId={player.id} />
        </div>
        <p className="min-w-0 flex-1 font-semibold wrap-anywhere">{username}</p>
        {invited ? (
          <p role="status" className="text-sm font-semibold text-club">
            {t('couples.option.invited')}
          </p>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            loading={busy}
            aria-label={t('couples.invite.inviteFriendName', { username })}
            onClick={() => void invite()}
          >
            {t('couples.invite.inviteFriend')}
          </Button>
        )}
      </div>
      {problem && <Alert>{problem}</Alert>}
    </li>
  )
}
