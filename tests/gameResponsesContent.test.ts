// How each Verdade ou Desafio prompt and each Cartas da Sedução option is answered at a distance
// (src/content/truthOrDare/responses.ts, src/content/seductionCards/responses.ts), in every
// language. The database's copy of the same lists is checked in gameResponses.test.ts.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ALL_STANDARD_CARDS } from '../src/content/seductionCards/index.ts'
import { takesWrittenAnswer, WORDED_CHALLENGES } from '../src/content/seductionCards/responses.ts'
import { ALL_PROMPTS, findPrompt, kindOf } from '../src/content/truthOrDare/index.ts'
import {
  DEFAULT_RESPONSE_LIMIT,
  promptText,
  RESPONSE_OVERRIDES,
  RESPONSE_TYPES,
  responseFor,
  takesResponses,
  type ResponseType,
} from '../src/content/truthOrDare/responses.ts'
import { LANGUAGES } from '../src/i18n/languages.ts'

const filled = (text: string | undefined) => typeof text === 'string' && text.trim().length > 0

test('every prompt is classified, and every exception names a prompt that exists', () => {
  assert.equal(ALL_PROMPTS.length, 116)
  for (const id of Object.keys(RESPONSE_OVERRIDES)) {
    assert.ok(findPrompt(id), `${id} is not a prompt`)
  }
  const counts = Object.fromEntries(RESPONSE_TYPES.map((type) => [type, 0])) as Record<
    ResponseType,
    number
  >
  for (const prompt of ALL_PROMPTS) counts[responseFor(prompt).type] += 1
  assert.deepEqual(counts, {
    text_response: 65,
    both_players_response: 22,
    multiple_choice: 4,
    confirmation: 1,
    photo_challenge: 12,
    in_person_only: 12,
  })
})

test('photo prompts, and only they, are answered with a photo', () => {
  for (const prompt of ALL_PROMPTS) {
    assert.equal(
      responseFor(prompt).type === 'photo_challenge',
      kindOf(prompt.id) === 'photo',
      prompt.id,
    )
  }
})

test('choices, answers together and remote texts are complete in every language', () => {
  for (const prompt of ALL_PROMPTS) {
    const response = responseFor(prompt)
    if (response.type === 'multiple_choice') {
      assert.ok(response.choices, prompt.id)
      assert.ok(response.choices.length >= 2 && response.choices.length <= 6, prompt.id)
      for (const choice of response.choices) {
        for (const language of LANGUAGES) assert.ok(filled(choice[language]), prompt.id)
      }
    } else {
      assert.equal(response.choices, undefined, `${prompt.id} has choices`)
    }
    if (response.revealTogether) {
      assert.equal(response.answeredBy, 'both', `${prompt.id} reveals one answer`)
    }
    if (response.type === 'both_players_response' || response.type === 'in_person_only') {
      assert.equal(response.answeredBy, 'both', prompt.id)
    }
    if (response.remote) {
      assert.notEqual(response.type, 'in_person_only', `${prompt.id} is never drawn apart`)
      for (const language of LANGUAGES) {
        assert.ok(filled(response.remote[language]), `${prompt.id} ${language}`)
        assert.notEqual(response.remote[language], prompt.text[language], `${prompt.id}`)
      }
    }
  }
  assert.equal(
    ALL_PROMPTS.filter((prompt) => responseFor(prompt).remote).length,
    34,
    'remote variants',
  )
})

test('far apart, no prompt that is drawn asks to say something aloud', () => {
  const aloud = /em voz alta|out loud|\baloud\b|en voz alta/i
  for (const prompt of ALL_PROMPTS) {
    const response = responseFor(prompt)
    if (response.type === 'in_person_only') continue
    const text = promptText(prompt, true)
    for (const language of LANGUAGES) {
      assert.doesNotMatch(text[language], aloud, `${prompt.id} ${language}: ${text[language]}`)
    }
  }
})

test('together, the original text is always shown', () => {
  for (const prompt of ALL_PROMPTS) assert.equal(promptText(prompt, false), prompt.text)
})

test('only written answers and choices are sent in the game', () => {
  const sent = ALL_PROMPTS.filter((prompt) => takesResponses(responseFor(prompt)))
  assert.equal(sent.length, 65 + 22 + 4)
  assert.equal(DEFAULT_RESPONSE_LIMIT, 300)
})

test('Cartas da Sedução: every question, and every challenge that asks to tell, takes an answer', () => {
  const options = ALL_STANDARD_CARDS.flatMap((card) =>
    (['a', 'b'] as const).map((id) => ({ card, id, option: card.options[id] })),
  )
  assert.equal(options.length, 110)
  for (const { card, id, option } of options) {
    if (option.kind === 'question') assert.ok(takesWrittenAnswer(card, id), option.text['pt-BR'])
  }
  const written = options.filter(({ card, id }) => takesWrittenAnswer(card, id))
  assert.equal(written.length, 93 + 13)
  // Every challenge done with words is a real challenge of a real card.
  for (const key of WORDED_CHALLENGES) {
    const [cardId, id] = key.split(':') as [string, 'a' | 'b']
    const card = ALL_STANDARD_CARDS.find((each) => each.id === cardId)
    assert.ok(card, key)
    assert.equal(card.options[id].kind, 'challenge', key)
  }
  // The four left are done, not said, and each card has another way to play it at a distance.
  const left = options.filter(({ card, id }) => !takesWrittenAnswer(card, id))
  assert.deepEqual(
    left.map(({ card, id }) => `${card.id}:${id}`),
    ['flirt.wink:a', 'flirt.dance_floor:b', 'flirt.hold_the_gaze:a', 'couples.mirror_habit:a'],
  )
  for (const { card, id } of left) {
    const other = id === 'a' ? 'b' : 'a'
    assert.ok(card.photo !== undefined || takesWrittenAnswer(card, other), card.id)
  }
})
