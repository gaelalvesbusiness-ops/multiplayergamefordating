// What a push notification says, in the player's language. Generic on purpose: never who, never
// any text from the app, so nothing private shows on a lock screen. The app opens on its home
// screen, which shows what happened.

export type PushKind = 'match' | 'invitation' | 'message'

export interface PushText {
  title: string
  body: string
}

const TEXTS: Record<string, Record<PushKind, PushText>> = {
  'pt-BR': {
    match: { title: 'Novo match', body: 'Você tem um novo match. Abra o app para ver.' },
    invitation: {
      title: 'Novo convite',
      body: 'Você recebeu um convite. Abra o app para responder.',
    },
    message: { title: 'Nova mensagem', body: 'Você recebeu uma mensagem. Abra o app para ler.' },
  },
  en: {
    match: { title: 'New match', body: 'You have a new match. Open the app to see it.' },
    invitation: {
      title: 'New invitation',
      body: 'You have an invitation. Open the app to answer it.',
    },
    message: { title: 'New message', body: 'You have a message. Open the app to read it.' },
  },
  es: {
    match: { title: 'Nuevo match', body: 'Tienes un nuevo match. Abre la app para verlo.' },
    invitation: {
      title: 'Nueva invitación',
      body: 'Tienes una invitación. Abre la app para responderla.',
    },
    message: { title: 'Nuevo mensaje', body: 'Tienes un mensaje. Abre la app para leerlo.' },
  },
}

export const PUSH_LANGUAGES = Object.keys(TEXTS)

/** The text for `kind` in `language`, or in Brazilian Portuguese, the app's first language. */
export function pushText(kind: PushKind, language: string): PushText {
  return (TEXTS[language] ?? TEXTS['pt-BR'])[kind]
}
