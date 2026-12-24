import { Clock, Spade } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { CardDeck } from '@/components/cardGame/CardDeck'
import { CardFace } from '@/components/cardGame/CardFace'
import { TurnSeat } from '@/components/cardGame/TurnSeat'
import { HiddenPlayerCard } from '@/components/games/HiddenPlayerCard'
import { InvitationBadge } from '@/components/games/InvitationBadge'
import { PageHeader } from '@/components/PageHeader'
import { AvatarPicker } from '@/components/profile/AvatarPicker'
import { PlayerCard } from '@/components/profile/PlayerCard'
import { Alert } from '@/components/ui/Alert'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
import { ConfirmButton } from '@/components/ui/ConfirmButton'
import { LinkCard } from '@/components/ui/LinkCard'
import { PasswordField } from '@/components/ui/PasswordField'
import { TextField } from '@/components/ui/TextField'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { paths } from '@/routes/paths'

/** The palette from src/styles/index.css. docs/design.md says when to use each colour. */
const swatches = [
  { name: 'velvet-900', className: 'bg-velvet-900', use: 'Background' },
  { name: 'velvet-800', className: 'bg-velvet-800', use: 'Empty avatars' },
  { name: 'ivory', className: 'bg-ivory', use: 'Cards' },
  { name: 'ink', className: 'bg-ink', use: 'Text on ivory' },
  { name: 'wine', className: 'bg-wine', use: 'Burgundy: gradient end' },
  { name: 'crimson', className: 'bg-crimson', use: 'Ruby: brand red, red on ivory' },
  { name: 'scarlet', className: 'bg-scarlet', use: 'Warm red: gradient start' },
  { name: 'flame', className: 'bg-flame', use: 'Light ruby on the dark background' },
  { name: 'blush', className: 'bg-blush', use: 'Dusty rose: quiet outlines' },
  { name: 'champagne', className: 'bg-champagne', use: 'Restrained gold: hairlines, accents' },
]

/** Live reference for the shared components. Only routed in development. */
export function StyleGuidePage() {
  useDocumentTitle('Style guide')

  return (
    <>
      <PageHeader title="Style guide" description="Shared components, for development only." />
      <div className="mt-8 grid gap-10">
        <Section title="Colours">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {swatches.map(({ name, className, use }) => (
              <li key={name}>
                <div className={`h-16 rounded-control ring-1 ring-white/15 ${className}`} />
                <p className="mt-2 font-semibold text-white">{name}</p>
                <p className="text-sm text-velvet-200">{use}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Buttons">
          <ButtonRow />
          <Card className="mt-5">
            <ButtonRow />
          </Card>
        </Section>

        <Section title="Inputs">
          <Card className="grid gap-5 md:grid-cols-2">
            <TextField label="Default" placeholder="Placeholder text" />
            <TextField label="With a hint" hint="Extra help for filling this in." />
            <TextField
              label="With an error"
              defaultValue="abc"
              error="Use at least 8 characters."
            />
            <TextField label="Disabled" defaultValue="Can’t be edited" disabled />
            <PasswordField label="Password" defaultValue="Example1" />
            <Checkbox label="Checkbox" />
          </Card>
        </Section>

        <Section title="Messages">
          <Card className="grid gap-4 md:grid-cols-2">
            <Alert>Something needs fixing.</Alert>
          </Card>
        </Section>

        <Section title="Cards">
          <div className="grid gap-3 md:grid-cols-2 md:gap-4">
            <Card>
              <h3 className="font-display text-xl font-semibold">Card</h3>
              <p className="mt-0.5 text-ink-muted">Holds content and forms.</p>
            </Card>
            <LinkCard
              to={paths.play}
              title="Link card"
              description="Opens another screen"
              icon={Spade}
            />
          </div>
        </Section>

        <Section title="Badges">
          <Card className="flex flex-wrap gap-3">
            <Badge tone="waiting" icon={Clock}>
              Badge
            </Badge>
            <InvitationBadge status="accepted" />
            <InvitationBadge status="declined" />
            <InvitationBadge status="expired" />
          </Card>
        </Section>

        <Section title="Confirmation">
          <Card className="grid">
            <ConfirmButton
              label="Delete something"
              question="Delete it? This can’t be undone."
              confirmLabel="Yes, delete it"
              keepLabel="Keep it"
              onConfirm={() => Promise.resolve()}
            />
          </Card>
        </Section>

        <Section title="Game cards">
          <div className="grid auto-rows-[18rem] gap-4 md:grid-cols-3">
            <CardFace
              card={{ id: 'question', category: 'question', text: 'What’s your question?' }}
            />
            <CardFace
              card={{ id: 'challenge', category: 'challenge', text: 'Take on a challenge.' }}
            />
            <CardDeck cardsLeft={24} />
          </div>
        </Section>

        <Section title="Turns">
          <div className="grid max-w-md grid-cols-2 gap-3">
            <TurnSeat
              player={{ username: 'Robin_7', avatarId: 'amber' }}
              label="You"
              status="You"
              isTheirTurn
            />
            <TurnSeat player={null} label="Your friend" status="Away" isTheirTurn={false} />
          </div>
        </Section>

        <Section title="Player cards">
          <div className="flex flex-wrap items-start gap-5">
            <PlayerCard username="Robin_7" avatarId="amber" className="w-44" />
            <PlayerCard username="WWWWWWWWWWWWWWWWWWWW" avatarId="koa" className="w-44" />
            <PlayerCard username={null} avatarId={null} className="w-44" />
            <HiddenPlayerCard label="Your friend" className="w-44" />
          </div>
        </Section>

        <Section title="Avatars">
          <Card>
            <AvatarPickerExample />
          </Card>
        </Section>
      </div>
    </>
  )
}

function AvatarPickerExample() {
  const [value, setValue] = useState('cleo')

  return (
    <AvatarPicker name="avatar" value={value} onChange={(event) => setValue(event.target.value)} />
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 font-display text-2xl font-semibold text-white">{title}</h2>
      {children}
    </section>
  )
}

function ButtonRow() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="quiet">Quiet</Button>
      <Button size="sm">Small</Button>
      <Button disabled>Disabled</Button>
      <Button loading>Loading</Button>
    </div>
  )
}
