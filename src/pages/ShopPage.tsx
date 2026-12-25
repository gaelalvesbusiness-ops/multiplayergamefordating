import { Check, Crown, FlaskConical, RotateCcw, Settings2, ShoppingBag } from 'lucide-react'
import { useCallback, useEffect, useId, useState } from 'react'
import { LoadFailure } from '@/components/LoadFailure'
import { LoadingScreen } from '@/components/LoadingScreen'
import { PageHeader } from '@/components/PageHeader'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { SuccessNotice } from '@/components/ui/SuccessNotice'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useFeatures } from '@/hooks/useFeatures'
import { useTranslation } from '@/hooks/useTranslation'
import type { MessageKey } from '@/i18n/types'
import {
  buy,
  checkout,
  loadPrices,
  manageSubscriptions,
  productIdFor,
  restorePurchases,
} from '@/lib/billing'
import { applyCardDesign } from '@/lib/cardDesign'
import { formatDate } from '@/lib/dates'
import {
  getMyCardDesign,
  getMyPurchases,
  getShop,
  itemLabel,
  setCardDesign,
  type Purchase,
  type ShopItem,
  type ShopItemKind,
} from '@/services/shop'

interface Loaded {
  items: ShopItem[]
  purchases: Purchase[]
  cardDesign: string | null
  prices: Map<string, string>
}

type State =
  { status: 'loading' } | { status: 'failed'; message: string } | ({ status: 'ready' } & Loaded)

const SECTIONS: { kind: ShopItemKind; key: 'premium' | 'cards' | 'avatars' | 'themes' }[] = [
  { kind: 'subscription', key: 'premium' },
  { kind: 'card_design', key: 'cards' },
  { kind: 'avatar_pack', key: 'avatars' },
  { kind: 'theme_pack', key: 'themes' },
]

/** The shop: what's on sale, what the player owns, and their purchases. Off with its switch. */
export function ShopPage() {
  const { t } = useTranslation()
  useDocumentTitle(t('shop.title'))
  const { user } = useAuth()
  const { features } = useFeatures()

  return (
    <>
      <PageHeader title={t('shop.title')} description={t('shop.description')} />
      <div className="mt-6">
        {!features || !user ? (
          <LoadingScreen />
        ) : !features.shop ? (
          <Card>
            <Alert>{t('shop.unavailable')}</Alert>
          </Card>
        ) : (
          <Shop key={user.id} playerId={user.id} />
        )}
      </div>
    </>
  )
}

function Shop({ playerId }: { playerId: string }) {
  const { t, language } = useTranslation()
  const [state, setState] = useState<State>({ status: 'loading' })
  // Counted so that a repeat of the same message is announced again.
  const [notice, setNotice] = useState<{ count: number; text: string } | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => setState(await readShop()), [])

  useEffect(() => {
    let current = true
    void readShop().then((next) => {
      if (current) setState(next)
    })
    return () => {
      current = false
    }
  }, [])

  function tell(text: string) {
    setProblem(null)
    setNotice((current) => ({ count: (current?.count ?? 0) + 1, text }))
  }

  async function purchase(item: ShopItem) {
    setBusy(item.id)
    const answer = await buy(item, playerId)
    setBusy(null)
    if (answer.failure) {
      setProblem(answer.failure.message)
      return
    }
    const name = itemLabel(item, language).name
    tell(
      answer.data.result === 'owned'
        ? t('shop.bought', { name })
        : answer.data.result === 'pending'
          ? t('failures.codes.purchase_pending')
          : t('shop.ended'),
    )
    await load()
  }

  async function chooseDesign(design: ShopItem | null) {
    setBusy(design?.id ?? 'usual')
    const failure = await setCardDesign(design?.id ?? null)
    setBusy(null)
    if (failure) {
      setProblem(failure.message)
      return
    }
    applyCardDesign(design?.id ?? null)
    tell(
      design
        ? t('shop.cards.changed', { name: itemLabel(design, language).name })
        : t('shop.cards.changedUsual'),
    )
    if (state.status === 'ready') setState({ ...state, cardDesign: design?.id ?? null })
  }

  async function restore() {
    if (state.status !== 'ready') return
    setBusy('restore')
    const answer = await restorePurchases(state.items, playerId)
    setBusy(null)
    if (answer.failure) {
      setProblem(answer.failure.message)
      return
    }
    tell(t('shop.restore.done', { count: answer.data }))
    await load()
  }

  async function manage() {
    const failure = await manageSubscriptions()
    if (failure) setProblem(failure.message)
  }

  if (state.status === 'loading') return <LoadingScreen />
  if (state.status === 'failed') {
    return (
      <LoadFailure
        message={t('shop.loadFailed', { reason: state.message })}
        onRetry={() => {
          setState({ status: 'loading' })
          void load()
        }}
      />
    )
  }

  const native = checkout === 'google' || checkout === 'apple'
  const hasSubscription = state.purchases.some(
    (purchase) => purchase.store !== 'test' && purchase.expiresAt !== null,
  )

  return (
    <div className="grid max-w-3xl gap-8">
      {notice && <SuccessNotice key={notice.count}>{notice.text}</SuccessNotice>}
      {problem && (
        <Card>
          <Alert>{problem}</Alert>
        </Card>
      )}
      {checkout === 'test' && (
        <Card className="flex gap-3">
          <FlaskConical aria-hidden className="mt-0.5 size-5 shrink-0 text-crimson" />
          <p>{t('shop.checkout.test')}</p>
        </Card>
      )}
      {checkout === null && <p className="text-velvet-100">{t('shop.checkout.web')}</p>}

      {SECTIONS.map(({ kind, key }) => {
        const items = state.items.filter((item) => item.kind === kind)
        if (items.length === 0) return null
        return (
          <ShopSection
            key={kind}
            title={t(`shop.sections.${key}.title`)}
            description={t(`shop.sections.${key}.description`)}
          >
            {kind === 'card_design' && (
              <UsualBack
                inUse={state.cardDesign === null}
                busy={busy === 'usual'}
                onUse={() => void chooseDesign(null)}
              />
            )}
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                price={state.prices.get(item.id) ?? null}
                busy={busy === item.id}
                inUse={state.cardDesign === item.id}
                onBuy={() => purchase(item)}
                onUse={() => void chooseDesign(item)}
              />
            ))}
          </ShopSection>
        )
      })}

      {native && (
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" loading={busy === 'restore'} onClick={() => void restore()}>
            <RotateCcw aria-hidden className="size-4" />
            {t('shop.restore.button')}
          </Button>
          {hasSubscription && (
            <Button variant="secondary" onClick={() => void manage()}>
              <Settings2 aria-hidden className="size-4" />
              {t('shop.manage')}
            </Button>
          )}
        </div>
      )}

      <Purchases items={state.items} purchases={state.purchases} />

      <ul className="grid gap-2 text-sm text-velvet-200">
        <li>{t('shop.notes.renewal')}</li>
        <li>{t('shop.notes.deletion')}</li>
        <li>{t('shop.notes.safety')}</li>
      </ul>
    </div>
  )
}

/** Everything the page shows, read afresh. */
async function readShop(): Promise<State> {
  const [items, purchases, cardDesign] = await Promise.all([
    getShop(),
    getMyPurchases(),
    getMyCardDesign(),
  ])
  const failure = items.failure ?? purchases.failure ?? cardDesign.failure
  if (failure || !items.data || !purchases.data) {
    return { status: 'failed', message: failure?.message ?? '' }
  }
  applyCardDesign(cardDesign.data)
  return {
    status: 'ready',
    items: items.data,
    purchases: purchases.data,
    cardDesign: cardDesign.data,
    prices: await loadPrices(items.data),
  }
}

function ShopSection({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="font-display text-2xl font-semibold text-white">
        {title}
      </h2>
      <p className="mt-1 text-velvet-200">{description}</p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">{children}</ul>
    </section>
  )
}

/**
 * The back of a card in a design, as the card games draw it. Null is the usual back, whatever
 * design the player's own cards have now.
 */
function CardPreview({ design, label }: { design: string | null; label: string }) {
  const usual = { '--card-back-pattern': 'initial', '--card-back-fill': 'initial' }
  return (
    <div
      data-card-design={design ?? undefined}
      style={design ? undefined : (usual as React.CSSProperties)}
      role="img"
      aria-label={label}
      className="shrink-0"
    >
      <div className="aspect-5/7 w-14 rounded-[0.6rem] border-2 border-champagne/70 shadow-card card-back" />
    </div>
  )
}

function UsualBack({ inUse, busy, onUse }: { inUse: boolean; busy: boolean; onUse: () => void }) {
  const { t } = useTranslation()
  return (
    <li>
      <Card className="flex h-full gap-4">
        <CardPreview
          design={null}
          label={t('shop.cards.preview', { name: t('shop.cards.usual') })}
        />
        <div className="grid flex-1 content-start gap-2">
          <h3 className="font-semibold">{t('shop.cards.usual')}</h3>
          <p className="text-sm text-ink-muted">{t('shop.cards.usualDescription')}</p>
          <div className="mt-1">
            {inUse ? (
              <Badge tone="good" icon={Check}>
                {t('shop.cards.inUse')}
              </Badge>
            ) : (
              <Button size="sm" variant="secondary" loading={busy} onClick={onUse}>
                {t('shop.cards.use')}
              </Button>
            )}
          </div>
        </div>
      </Card>
    </li>
  )
}

function ItemCard({
  item,
  price,
  busy,
  inUse,
  onBuy,
  onUse,
}: {
  item: ShopItem
  price: string | null
  busy: boolean
  inUse: boolean
  onBuy: () => Promise<void>
  onUse: () => void
}) {
  const { t, language } = useTranslation()
  const { name, description } = itemLabel(item, language)

  let ownership = null
  if (item.owned) {
    ownership = (
      <Badge tone="good" icon={item.fromPremium ? Crown : Check}>
        {item.fromPremium && item.ownedUntil
          ? t('shop.item.fromPremium', { date: formatDate(item.ownedUntil) })
          : item.ownedUntil
            ? t('shop.item.ownedUntil', { date: formatDate(item.ownedUntil) })
            : t('shop.item.owned')}
      </Badge>
    )
  }

  return (
    <li>
      <Card className="flex h-full gap-4">
        {item.kind === 'card_design' && (
          <CardPreview design={item.id} label={t('shop.cards.preview', { name })} />
        )}
        <div className="grid flex-1 content-start gap-2">
          <h3 className="font-semibold">{name}</h3>
          <p className="text-sm text-ink-muted">{description}</p>
          {item.includedInPremium && !item.owned && (
            <p className="text-sm font-semibold text-crimson">{t('shop.item.includedInPremium')}</p>
          )}
          <div className="mt-1 grid justify-items-start gap-2">
            {ownership}
            {item.owned &&
              item.kind === 'card_design' &&
              (inUse ? (
                <Badge tone="neutral" icon={Check}>
                  {t('shop.cards.inUse')}
                </Badge>
              ) : (
                <Button size="sm" variant="secondary" loading={busy} onClick={onUse}>
                  {t('shop.cards.use')}
                </Button>
              ))}
            {!item.owned && item.onSale && (
              <BuyButton item={item} name={name} price={price} busy={busy} onBuy={onBuy} />
            )}
          </div>
        </div>
      </Card>
    </li>
  )
}

function BuyButton({
  item,
  name,
  price,
  busy,
  onBuy,
}: {
  item: ShopItem
  name: string
  price: string | null
  busy: boolean
  onBuy: () => Promise<void>
}) {
  const { t } = useTranslation()
  // A website build sells nothing: the note at the top says where to buy.
  if (!checkout) return null
  if (!productIdFor(item)) {
    return <p className="text-sm text-ink-muted">{t('shop.item.notInStore')}</p>
  }
  if (checkout === 'test') {
    return (
      <ConfirmButton
        label={t('shop.item.testBuy')}
        variant="secondary"
        question={t('shop.testConfirm.question', { name })}
        warning={t('shop.testConfirm.warning')}
        confirmLabel={t('shop.testConfirm.confirm')}
        keepLabel={t('shop.testConfirm.keep')}
        onConfirm={onBuy}
      />
    )
  }
  // The store's own sheet shows the price again and asks the player to confirm.
  if (!price) return <p className="text-sm text-ink-muted">{t('shop.item.noPrice')}</p>
  return (
    <Button size="sm" loading={busy} onClick={() => void onBuy()}>
      <ShoppingBag aria-hidden className="size-4" />
      {t('shop.item.buy', { price })}
    </Button>
  )
}

function Purchases({ items, purchases }: { items: ShopItem[]; purchases: Purchase[] }) {
  const { t, language } = useTranslation()
  const headingId = useId()
  const nameOf = (itemId: string) => {
    const item = items.find(({ id }) => id === itemId)
    return item ? itemLabel(item, language).name : itemId
  }
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="font-display text-2xl font-semibold text-white">
        {t('shop.purchases.title')}
      </h2>
      {purchases.length === 0 ? (
        <p className="mt-1 text-velvet-200">{t('shop.purchases.empty')}</p>
      ) : (
        <Card className="mt-4">
          <ul className="grid gap-3">
            {purchases.map((purchase, index) => (
              <li
                key={index}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"
              >
                <span className="font-semibold">{nameOf(purchase.itemId)}</span>
                <span className="text-sm text-ink-muted">
                  {[
                    t(`shop.purchases.status.${purchase.status}` as MessageKey),
                    t('shop.purchases.row', {
                      date: formatDate(purchase.purchasedAt),
                      store: t(`shop.purchases.store.${purchase.store}` as MessageKey),
                    }),
                    purchase.status === 'active' && purchase.expiresAt
                      ? t('shop.purchases.until', { date: formatDate(purchase.expiresAt) })
                      : null,
                    purchase.status === 'active' && purchase.autoRenews
                      ? t('shop.purchases.renews')
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  )
}
