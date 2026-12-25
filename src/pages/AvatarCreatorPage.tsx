import { Check, Lock } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { CustomAvatar } from '@/components/profile/CustomAvatar'
import { portraitFrame } from '@/components/profile/portraitStyles'
import { Alert } from '@/components/ui/Alert'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { TextLink } from '@/components/ui/TextLink'
import { useAuth } from '@/hooks/useAuth'
import { rememberMyAvatarLook } from '@/hooks/useAvatarLook'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFeatures } from '@/hooks/useFeatures'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import {
  AVATAR_PARTS,
  AVATAR_SLOTS,
  USUAL_LOOK,
  type AvatarLook,
  type AvatarSlot,
} from '@/lib/avatarParts'
import { cn } from '@/lib/cn'
import { paths } from '@/routes/paths'
import {
  getCreatorParts,
  getMyAvatarLook,
  saveAvatarLook,
  type CreatorPart,
} from '@/services/avatarLooks'
import { getShop, itemLabel, type ShopItem } from '@/services/shop'

type State =
  | { status: 'loading' }
  | { status: 'failed'; message: string }
  | {
      status: 'ready'
      parts: CreatorPart[]
      saved: AvatarLook | null
      packs: ShopItem[]
    }

/** The avatar creator: the player builds their own avatar, in place of a portrait. */
export function AvatarCreatorPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('avatarCreator.title'))
  const { user } = useAuth()
  const { features } = useFeatures()

  return (
    <>
      <PageHeader title={t('avatarCreator.title')} description={t('avatarCreator.description')} />
      <div className="mt-6">
        {!features || !user ? (
          <LoadingScreen />
        ) : !features.avatarCreator ? (
          <Alert>{t('avatarCreator.unavailable')}</Alert>
        ) : (
          <Creator key={user.id} playerId={user.id} shop={features.shop} />
        )}
      </div>
    </>
  )
}

async function readCreator(shop: boolean): Promise<State> {
  const [parts, saved, items] = await Promise.all([
    getCreatorParts(),
    getMyAvatarLook(),
    shop ? getShop() : Promise.resolve({ data: [] as ShopItem[], failure: null }),
  ])
  const failure = parts.failure ?? saved.failure
  if (failure || !parts.data) return { status: 'failed', message: failure?.message ?? '' }
  return {
    status: 'ready',
    parts: parts.data,
    saved: saved.data,
    // Without the shop, a pack's name can't be shown, nor bought: its parts are left out.
    packs: (items.data ?? []).filter((item) => item.kind === 'avatar_pack'),
  }
}

function Creator({ playerId, shop }: { playerId: string; shop: boolean }) {
  const { t, language } = useTranslation()
  const [state, setState] = useState<State>({ status: 'loading' })
  const [look, setLook] = useState<AvatarLook>(USUAL_LOOK)
  const [busy, setBusy] = useState<'save' | 'portrait' | null>(null)
  // Counted so that a repeat of the same message is announced again.
  const [notice, setNotice] = useState<{ count: number; text: string } | null>(null)
  const [problem, setProblem] = useState<string | null>(null)

  useEffect(() => {
    let current = true
    void readCreator(shop).then((next) => {
      if (!current) return
      setState(next)
      if (next.status === 'ready' && next.saved) setLook(next.saved)
    })
    return () => {
      current = false
    }
  }, [shop])

  if (state.status === 'loading') return <LoadingScreen />
  if (state.status === 'failed') {
    return (
      <LoadFailure
        message={t('avatarCreator.loadFailed', { reason: state.message })}
        onRetry={() => {
          setState({ status: 'loading' })
          void readCreator(shop).then(setState)
        }}
      />
    )
  }

  const partInfo = (slot: AvatarSlot, id: string) =>
    state.parts.find((part) => part.slot === slot && part.id === id)
  const packName = (item: string | null) => {
    const pack = state.packs.find(({ id }) => id === item)
    return pack ? itemLabel(pack, language).name : null
  }

  function tell(text: string) {
    setProblem(null)
    setNotice((current) => ({ count: (current?.count ?? 0) + 1, text }))
  }

  async function save() {
    setBusy('save')
    const failure = await saveAvatarLook(look)
    setBusy(null)
    if (failure) {
      setProblem(failure.message)
      return
    }
    rememberMyAvatarLook(playerId, look)
    if (state.status === 'ready') setState({ ...state, saved: look })
    tell(t('avatarCreator.saved'))
  }

  async function backToPortrait() {
    setBusy('portrait')
    const failure = await saveAvatarLook(null)
    setBusy(null)
    if (failure) {
      setProblem(failure.message)
      return
    }
    rememberMyAvatarLook(playerId, null)
    if (state.status === 'ready') setState({ ...state, saved: null })
    tell(t('avatarCreator.usedPortrait'))
  }

  return (
    <div className="grid gap-8 md:grid-cols-[15rem_1fr] md:items-start md:gap-12">
      <div className="grid gap-4 md:sticky md:top-8">
        <figure className={cn(portraitFrame, 'mx-auto w-48 md:w-full')}>
          <CustomAvatar look={look} label={t('avatarCreator.preview')} />
        </figure>
        <p className="text-sm text-velvet-200">{t('avatarCreator.whoSees')}</p>
      </div>

      <div className="grid min-w-0 gap-6">
        {notice && <SuccessNotice key={notice.count}>{notice.text}</SuccessNotice>}
        {problem && <Alert>{problem}</Alert>}

        {AVATAR_SLOTS.map((slot) => (
          <SlotPicker
            key={slot}
            slot={slot}
            chosen={look[slot]}
            onChoose={(id) => setLook((current) => ({ ...current, [slot]: id }))}
            partInfo={partInfo}
            packName={packName}
          />
        ))}

        <Card className="grid gap-4 sm:flex sm:flex-wrap sm:items-center">
          <Button loading={busy === 'save'} disabled={busy !== null} onClick={() => void save()}>
            {t('avatarCreator.save')}
          </Button>
          {state.saved && (
            <Button
              variant="secondary"
              loading={busy === 'portrait'}
              disabled={busy !== null}
              onClick={() => void backToPortrait()}
            >
              {t('avatarCreator.usePortrait')}
            </Button>
          )}
          <ButtonLink variant="quiet" to={paths.profile}>
            {t('avatarCreator.back')}
          </ButtonLink>
        </Card>
      </div>
    </div>
  )
}

function SlotPicker({
  slot,
  chosen,
  onChoose,
  partInfo,
  packName,
}: {
  slot: AvatarSlot
  chosen: string
  onChoose: (id: string) => void
  partInfo: (slot: AvatarSlot, id: string) => CreatorPart | undefined
  packName: (item: string | null) => string | null
}) {
  const { t } = useTranslation()
  const name = useId()
  const nameOf = (id: string) =>
    slot === 'skin'
      ? t('avatarCreator.tone', { n: id.slice(1) })
      : t(`avatarCreator.parts.${slot}.${id}` as MessageKey)

  // Parts the database doesn't have, and a pack's parts when its name can't be shown, are left
  // out: they couldn't be saved or bought.
  const parts = AVATAR_PARTS[slot].filter(({ id, item }) => {
    const info = partInfo(slot, id)
    return info && (info.unlocked || packName(item) !== null)
  })
  const locked = parts.filter(({ id }) => !partInfo(slot, id)?.unlocked)
  const packs = [...new Set(locked.map(({ item }) => item))]

  return (
    <fieldset className="grid gap-3">
      <legend className="font-display text-xl font-semibold text-white">
        {t(`avatarCreator.slots.${slot}`)}
      </legend>
      <div className="flex flex-wrap gap-2">
        {parts.map(({ id, item, swatch }) => {
          const unlocked = partInfo(slot, id)?.unlocked ?? false
          const label = unlocked
            ? nameOf(id)
            : t('avatarCreator.lockedPart', { name: nameOf(id), pack: packName(item) ?? '' })
          return (
            <label
              key={id}
              className={cn(
                'relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors',
                'has-checked:bg-ivory has-checked:text-ink has-checked:ring-champagne',
                'bg-white/5 text-velvet-100 ring-white/20 hover:bg-white/10',
                'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-champagne',
                !unlocked && 'cursor-not-allowed opacity-60',
                swatch && 'px-2',
              )}
            >
              <input
                type="radio"
                name={name}
                value={id}
                checked={chosen === id}
                disabled={!unlocked}
                onChange={() => onChoose(id)}
                className="sr-only"
              />
              {swatch ? (
                <span
                  aria-hidden
                  className="block size-7 rounded-full ring-2 ring-white/50"
                  style={{ backgroundColor: swatch }}
                />
              ) : null}
              <span className={swatch ? 'sr-only' : undefined}>{label}</span>
              {!unlocked && <Lock aria-hidden className="size-3.5" />}
              {chosen === id && unlocked && !swatch && <Check aria-hidden className="size-3.5" />}
            </label>
          )
        })}
      </div>
      {packs.map((item) => (
        <p key={item ?? ''} className="flex flex-wrap items-center gap-x-3 text-sm text-velvet-200">
          <Lock aria-hidden className="size-3.5" />
          {t('avatarCreator.locked', { pack: packName(item) ?? '' })}
          <TextLink to={paths.shop} className="text-champagne">
            {t('avatarCreator.seeShop')}
          </TextLink>
        </p>
      ))}
    </fieldset>
  )
}
