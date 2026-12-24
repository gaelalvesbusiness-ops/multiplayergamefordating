/**
 * How each prompt is answered when the two players aren't together (client feedback, 24 December
 * 2026: "open your eyes and tell what you saw", with no chat and players far apart). Answers are
 * sent in the game, round by round (supabase/migrations/20261230120000_add_game_responses.sql);
 * there is no open chat.
 *
 * - `text_response`: the player whose turn it is writes an answer.
 * - `both_players_response`: both players write one.
 * - `multiple_choice`: one of a few answers, chosen by the player whose turn it is, or by both.
 * - `confirmation`: the player does it on their own and says it's done; nothing is written.
 * - `photo_challenge`: a view-once photo; the photo is the answer.
 * - `in_person_only`: it needs the two in the same place (seeing a face, a dance, a look, a
 *   voice). Drawn only when both have said they're together.
 *
 * `remote` is the prompt as it's shown at a distance, when the original asks to say, sing or show
 * something: the same activity, written. Without it, the prompt's own text is shown. Together,
 * the original is always shown. The database keeps the same classification (a test checks it).
 *
 * Imported by the tests too, so imports here are relative, with their extension.
 */
import type { Prompt, PromptKind, Texts } from './types.ts'

export const RESPONSE_TYPES = [
  'text_response',
  'both_players_response',
  'multiple_choice',
  'confirmation',
  'photo_challenge',
  'in_person_only',
] as const

export type ResponseType = (typeof RESPONSE_TYPES)[number]

/** Who writes or chooses: the player whose turn it is, or both. */
export type AnsweredBy = 'player' | 'both'

export interface PromptResponse {
  type: ResponseType
  answeredBy: AnsweredBy
  /** `multiple_choice` only: the answers, in order (stored by their position). */
  choices?: readonly Texts[]
  /**
   * Both players' answers stay hidden from each other until both have answered, then appear
   * together. Only for the activities made to be answered at the same moment: a countdown, a
   * word said "on three", rock, paper, scissors, a guess or a race whose answers are compared
   * (final review, 24 December 2026). Every other answer is shown as soon as it's sent.
   */
  revealTogether?: boolean
  /** The prompt as it's shown at a distance. */
  remote?: Texts
}

/** At most this many characters in a written answer, unless the database says otherwise. */
export const DEFAULT_RESPONSE_LIMIT = 300

/** What each kind of prompt is, unless it's one of the prompts below. */
const BY_KIND: Record<PromptKind, PromptResponse> = {
  truth: { type: 'text_response', answeredBy: 'player' },
  dare: { type: 'text_response', answeredBy: 'player' },
  // "Cada um responde": both answer, and each answer is shown as soon as it's sent.
  special: { type: 'both_players_response', answeredBy: 'both' },
  surprise: { type: 'both_players_response', answeredBy: 'both' },
  photo: { type: 'photo_challenge', answeredBy: 'player' },
}

const inPerson: PromptResponse = { type: 'in_person_only', answeredBy: 'both' }

const write = (pt: string, en: string, es: string): PromptResponse => ({
  type: 'text_response',
  answeredBy: 'player',
  remote: { 'pt-BR': pt, en, es },
})

const both = (revealTogether: boolean, pt: string, en: string, es: string): PromptResponse => ({
  type: 'both_players_response',
  answeredBy: 'both',
  ...(revealTogether ? { revealTogether: true } : {}),
  remote: { 'pt-BR': pt, en, es },
})

/** Answered by both at the same moment, as the prompt's own text says: shown together. */
const atTheSameMoment: PromptResponse = {
  type: 'both_players_response',
  answeredBy: 'both',
  revealTogether: true,
}

const choose = (
  answeredBy: AnsweredBy,
  choices: readonly [string, string, string][],
  remote?: [string, string, string],
  revealTogether = false,
): PromptResponse => ({
  type: 'multiple_choice',
  answeredBy,
  choices: choices.map(([pt, en, es]) => ({ 'pt-BR': pt, en, es })),
  ...(revealTogether ? { revealTogether: true } : {}),
  ...(remote ? { remote: { 'pt-BR': remote[0], en: remote[1], es: remote[2] } } : {}),
})

/** The prompts that differ from their kind. */
export const RESPONSE_OVERRIDES: Record<string, PromptResponse> = {
  // Truths: two offer their answers to choose from.
  'truth.perfect_first_kiss_setting': choose('player', [
    ['Debaixo de chuva', 'In the rain', 'Bajo la lluvia'],
    ['Ao pôr do sol', 'At sunset', 'Al atardecer'],
    ['Numa noite estrelada', 'On a starry night', 'En una noche estrellada'],
  ]),
  'truth.kiss_that_says_the_most': choose('player', [
    ['Na testa', 'On the forehead', 'En la frente'],
    ['No rosto', 'On the cheek', 'En la mejilla'],
    ['Na mão', 'On the hand', 'En la mano'],
  ]),

  // Dares that need to be seen or heard in the same place.
  'dare.hidden_small_talent': inPerson,
  'dare.gold_medal_victory_pose': inPerson,
  'dare.hobby_without_hands': inPerson,
  'dare.celebrity_impression_guess': inPerson,
  'dare.funniest_face_ten_seconds': inPerson,
  'dare.signature_dance_move': inPerson,
  'dare.slowest_charming_wink': inPerson,
  'dare.across_a_crowded_room_look': inPerson,
  'dare.eyebrow_teasing': inPerson,
  'dare.what_charms_you_about_their_voice': inPerson,

  // Dares done alone, said only to oneself: confirmed, not written.
  'dare.tongue_twister_faster': {
    type: 'confirmation',
    answeredBy: 'player',
    remote: {
      'pt-BR':
        'Diga um trava-língua três vezes seguidas, cada vez mais rápido, e confirme quando conseguir.',
      en: 'Say a tongue twister three times in a row, faster each time, and confirm when you’ve done it.',
      es: 'Di un trabalenguas tres veces seguidas, cada vez más rápido, y confirma cuando lo logres.',
    },
  },

  // Dares the other player answers too: a guess.
  'dare.two_truths_one_lie': both(
    false,
    'Escreva duas verdades e uma mentira sobre você. A outra pessoa responde qual acha que é a mentira.',
    'Write two truths and one lie about yourself. The other person replies with the one they think is the lie.',
    'Escribe dos verdades y una mentira sobre ti. La otra persona responde cuál cree que es la mentira.',
  ),
  'dare.mime_dream_job': both(
    false,
    'Descreva a profissão dos seus sonhos só com emojis. A outra pessoa responde com um palpite.',
    'Describe your dream job using only emojis. The other person replies with a guess.',
    'Describe el trabajo de tus sueños solo con emojis. La otra persona responde intentando adivinar.',
  ),

  // Dares to say, sing or show: written instead.
  'dare.mood_weather_forecast': write(
    'Escreva a previsão do tempo do seu humor de hoje, como se estivesse apresentando um telejornal.',
    'Write today’s weather forecast for your mood, as if you were reading the evening news.',
    'Escribe el pronóstico del tiempo de tu estado de ánimo de hoy, como si estuvieras presentando el noticiero.',
  ),
  'dare.object_with_a_story': write(
    'Escolha um objeto aí perto que tenha uma história por trás, diga qual é e conte essa história em poucas frases.',
    'Pick an object near you that has a story behind it, say what it is and tell that story in a few sentences.',
    'Elige algún objeto cercano con una historia detrás, di cuál es y cuenta esa historia en pocas frases.',
  ),
  'dare.motto_for_today': write(
    'Crie um lema para o seu dia de hoje e escreva com toda a convicção.',
    'Come up with a motto for today and write it with total conviction.',
    'Inventa un lema para tu día de hoy y escríbelo con toda la convicción.',
  ),
  'dare.good_morning_many_languages': write(
    'Escreva “bom dia” em todos os idiomas que você souber.',
    'Write “good morning” in every language you know.',
    'Escribe “buenos días” en todos los idiomas que sepas.',
  ),
  'dare.toothbrushing_opera': write(
    'Escreva, como numa ópera, o passo a passo para escovar os dentes.',
    'Write the step-by-step guide to brushing your teeth as if it were an opera.',
    'Escribe, como si fuera una ópera, el paso a paso para cepillarte los dientes.',
  ),
  'dare.tragic_to_do_list_monologue': write(
    'Escreva sua lista de tarefas de amanhã como se fosse um monólogo trágico de teatro.',
    'Write tomorrow’s to-do list as if it were a tragic stage monologue.',
    'Escribe tu lista de pendientes de mañana como si fuera un monólogo trágico de teatro.',
  ),
  'dare.object_grumbles_about_life': write(
    'Dê voz a algum objeto ao seu redor e escreva, em poucas frases, como ele reclama da vida.',
    'Give a voice to an object around you and write, in a few sentences, how it grumbles about its life.',
    'Dale voz a algún objeto a tu alrededor y escribe, en pocas frases, cómo se queja de su vida.',
  ),
  'dare.jingle_about_the_other_person': write(
    'Invente e escreva um jingle de comercial sobre a outra pessoa.',
    'Make up and write an advert jingle about the other person.',
    'Inventa y escribe un jingle publicitario sobre la otra persona.',
  ),
  'dare.wildlife_documentary_narration': write(
    'Escreva, como num documentário sobre vida selvagem, o que você imagina que a outra pessoa está fazendo agora.',
    'Write, as if it were a wildlife documentary, what you imagine the other person is doing right now.',
    'Escribe, como en un documental sobre la vida salvaje, lo que imaginas que está haciendo la otra persona ahora.',
  ),
  'dare.late_night_radio_compliment': write(
    'Escreva um elogio para a outra pessoa como se fosse dito com aquela voz aveludada de programa de rádio da madrugada.',
    'Write the other person a compliment as if it were said in a velvety late-night radio voice.',
    'Escríbele un cumplido a la otra persona como si lo dijeras con esa voz aterciopelada de programa de radio de madrugada.',
  ),
  'dare.original_chat_up_line': write(
    'Crie uma cantada original para a outra pessoa e escreva como se fosse a melhor de todos os tempos.',
    'Come up with an original chat-up line for the other person and write it as if it were the best of all time.',
    'Crea una frase de conquista original para la otra persona y escríbela como si fuera la mejor de todos los tiempos.',
  ),
  'dare.romantic_film_line_delivery': write(
    'Escreva para a outra pessoa, com toda a intensidade dramática, uma frase romântica de filme.',
    'Write the other person a romantic film line, with full dramatic intensity.',
    'Escríbele a la otra persona, con toda la intensidad dramática, una frase romántica de película.',
  ),
  'dare.period_drama_flirting': write(
    'Escreva um flerte para a outra pessoa como num romance de época, cheio de palavras rebuscadas.',
    'Write the other person a flirt as if you were in a period drama, all flowery words.',
    'Escríbele a la otra persona un coqueteo como en una novela de época, con palabras rebuscadas.',
  ),
  'dare.name_three_ways': write(
    'Escreva o nome da outra pessoa de três jeitos: com timidez, com confiança e de um jeito irresistível.',
    'Write the other person’s name three ways: shyly, confidently and irresistibly.',
    'Escribe el nombre de la otra persona de tres maneras: con timidez, con seguridad y de forma irresistible.',
  ),
  'dare.eye_contact_what_caught_you': write(
    'Escreva para a outra pessoa o que mais chamou sua atenção desde que vocês se conheceram.',
    'Write to the other person what has caught your attention most since you met.',
    'Escríbele a la otra persona qué es lo que más te llamó la atención desde que se conocieron.',
  ),
  'dare.whisper_what_brings_closeness': write(
    'Escreva o que faz você se sentir perto de alguém, mesmo quando há distância.',
    'Write what makes you feel close to someone, even when you’re far apart.',
    'Escribe qué te hace sentir cerca de alguien, incluso cuando hay distancia.',
  ),
  'dare.ideal_first_kiss_three_words': write(
    'Descreva em três palavras o seu primeiro beijo ideal.',
    'Describe your ideal first kiss in three words.',
    'Describe en tres palabras tu primer beso ideal.',
  ),
  'dare.blown_kiss_with_message': write(
    'Mande um beijo para a outra pessoa e escreva o que vai junto com ele.',
    'Send the other person a kiss and write what you’re sending along with it.',
    'Mándale un beso a la otra persona y escribe qué va junto con él.',
  ),
  'dare.verse_for_this_moment': write(
    'Escreva um verso de música ou de poema que traduza o que você sente neste momento.',
    'Write a line from a song or poem that captures how you feel right now.',
    'Escribe un verso de una canción o de un poema que exprese lo que sientes en este momento.',
  ),
  'dare.love_letter_opening_lines': write(
    'Improvise e escreva as primeiras linhas de uma carta de amor para a outra pessoa.',
    'Improvise and write the opening lines of a love letter to the other person.',
    'Improvisa y escribe las primeras líneas de una carta de amor para la otra persona.',
  ),

  // A guess both compare ("Quem chegou mais perto?"): neither sees the other's first.
  'special.guess_the_other_persons_habit': atTheSameMoment,

  // A special question with its answers to choose from.
  'special.direct_subtle_or_playful_flirting': choose('both', [
    ['Direto', 'Direct', 'Directo'],
    ['Sutil', 'Subtle', 'Sutil'],
    ['Bem-humorado', 'Playful', 'Con humor'],
  ]),

  // Surprises that need the two face to face.
  'surprise.staring_contest_first_blink': inPerson,
  'surprise.mirror_game': inPerson,

  // Surprises done "at the same moment" (a countdown, a word "on three", a race to compare):
  // each sends theirs, and they appear together.
  'surprise.countdown_favourite_time_of_day': both(
    true,
    'Cada um escreve a hora do dia de que mais gosta. As respostas aparecem juntas quando os dois tiverem enviado.',
    'Each of you writes your favourite time of day. The answers appear together once you’ve both sent yours.',
    'Cada quien escribe su momento favorito del día. Las respuestas aparecen juntas cuando los dos hayan enviado la suya.',
  ),
  'surprise.rock_paper_scissors_best_of_three': choose(
    'both',
    [
      ['Pedra', 'Rock', 'Piedra'],
      ['Papel', 'Paper', 'Papel'],
      ['Tesoura', 'Scissors', 'Tijera'],
    ],
    [
      'Pedra, papel e tesoura: cada um escolhe a sua jogada, e elas aparecem juntas. Quem ganhar escolhe o próximo assunto da conversa.',
      'Rock, paper, scissors: each of you picks a move, and they appear together. The winner picks the next topic of conversation.',
      'Piedra, papel o tijera: cada quien elige su jugada, y aparecen juntas. Quien gane elige el siguiente tema de conversación.',
    ],
    true,
  ),
  'surprise.three_things_in_common_race': both(
    true,
    'Cada um escreve três coisas que acha que vocês têm em comum e ainda não sabiam. Depois, comparem as respostas!',
    'Each of you writes three things you think you have in common that you didn’t know about. Then compare your answers!',
    'Cada quien escribe tres cosas que cree que tienen en común y que todavía no sabían. ¡Luego comparen las respuestas!',
  ),
  'surprise.four_line_duet_song': both(
    false,
    'Inventem juntos uma música de quatro versos sobre esta partida: cada um escreve dois versos.',
    'Together, make up a four-line song about this game: each of you writes two lines.',
    'Inventen juntos una canción de cuatro versos sobre esta partida: cada quien escribe dos versos.',
  ),
  'surprise.one_word_for_the_mood': both(
    true,
    'Cada um escreve uma palavra que resuma o clima entre vocês agora. As palavras aparecem juntas quando os dois tiverem enviado.',
    'Each of you writes one word that sums up the mood between you right now. The words appear together once you’ve both sent yours.',
    'Cada quien escribe una palabra que resuma el ambiente entre ustedes ahora. Las palabras aparecen juntas cuando los dos hayan enviado la suya.',
  ),
  // The surprises below are done together, not at the same moment: each answer is shown as soon
  // as it's sent.
  'surprise.soundtrack_for_this_scene': both(
    false,
    'Sem pensar muito, cada um escreve a música que tocaria agora se esta cena fosse de um filme romântico.',
    'Without overthinking it, each of you writes the song that would be playing if this were a scene in a romantic film.',
    'Sin pensarlo mucho, cada quien escribe la canción que sonaría ahora si esta fuera una escena de película romántica.',
  ),
  'surprise.compliment_duel': both(
    false,
    'Duelo de elogios: cada um escreve três elogios rápidos para a outra pessoa, e quem receber responde à altura.',
    'Compliment duel: each of you writes three quick compliments for the other person, and whoever gets them answers in kind.',
    'Duelo de cumplidos: cada quien escribe tres cumplidos rápidos para la otra persona, y quien los reciba responde a la altura.',
  ),
  'surprise.breathe_in_sync': both(
    false,
    'Façam dez respirações lentas, cada um onde estiver, pensando um no outro. Depois, cada um escreve como foi.',
    'Each of you takes ten slow breaths, wherever you are, thinking of the other person. Then each of you writes how it felt.',
    'Hagan diez respiraciones lentas, cada quien donde esté, pensando en la otra persona. Luego, cada quien escribe cómo se sintió.',
  ),
  'surprise.sweet_nicknames_for_each_other': both(
    false,
    'Cada um cria um apelido carinhoso para a outra pessoa e escreve aqui.',
    'Each of you comes up with a sweet nickname for the other person and writes it here.',
    'Cada quien inventa un apodo cariñoso para la otra persona y lo escribe aquí.',
  ),
  // The client's own wording (24 December 2026).
  'surprise.eyes_closed_picture_a_smile': both(
    false,
    'Feche os olhos por dez segundos e imagine a outra pessoa sorrindo. Depois, escreva o que imaginou e envie sua resposta.',
    'Close your eyes for ten seconds and picture the other person smiling. Then write what you pictured and send your answer.',
    'Cierra los ojos diez segundos e imagina a la otra persona sonriendo. Luego, escribe lo que imaginaste y envía tu respuesta.',
  ),
  // A photo whose story was told out loud: at a distance, the photo goes alone, and the other
  // player guesses its story.
  'photo.object_with_a_story': {
    type: 'photo_challenge',
    answeredBy: 'player',
    remote: {
      'pt-BR':
        'Fotografe um objeto que tem uma história e envie a foto. A outra pessoa tenta adivinhar que história é essa.',
      en: 'Take a photo of an object with a story behind it and send it. The other person tries to guess what the story is.',
      es: 'Fotografía un objeto que tenga una historia y envía la foto. La otra persona intenta adivinar qué historia es.',
    },
  },
}

/** How a prompt is answered. */
export function responseFor(prompt: Pick<Prompt, 'id'>): PromptResponse {
  const override = RESPONSE_OVERRIDES[prompt.id]
  if (override) return override
  const kind = prompt.id.split('.')[0] as PromptKind
  return BY_KIND[kind]
}

/** Whether a prompt takes a written answer or a choice, sent in the game. */
export function takesResponses(response: PromptResponse): boolean {
  return (
    response.type === 'text_response' ||
    response.type === 'both_players_response' ||
    response.type === 'multiple_choice'
  )
}

/** A prompt's text for a game: adapted for writing when the two aren't together. */
export function promptText(prompt: Prompt, remote: boolean): Texts {
  return (remote && responseFor(prompt).remote) || prompt.text
}
