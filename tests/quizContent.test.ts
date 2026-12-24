// Entre Nós's content (src/content/quiz): questions, insights and categories, in every language,
// and the database's catalogue (add_quiz.sql), which must be the same.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import {
  CATEGORY_CONTENT,
  categoryOf,
  findInsight,
  findQuestion,
  INSIGHT_TOPICS,
  insightForQuiz,
  MIXED_CONTENT,
  QUESTIONS_BY_CATEGORY,
  QUIZ_CATEGORIES,
  QUIZ_INSIGHTS,
  QUIZ_QUESTIONS,
  type Texts,
} from '../src/content/quiz/index.ts'
import { LANGUAGES } from '../src/i18n/languages.ts'
import { createDatabase } from './database.ts'

const db = await createDatabase()
after(() => db.close())

const LANGUAGE_CODES = [...LANGUAGES].sort()
const QUESTION_ID = /^[a-z][a-z_]{0,39}\.[a-z][a-z0-9_]{0,59}$/
const OPTION_ID = /^[a-z][a-z0-9_]{0,39}$/
// Explicit words have no place in any quiz: the intimacy category is about closeness and
// boundaries, never explicit. Whole words, so "sexta" (Friday) or "nunca" aren't caught.
const EXPLICIT =
  /\b(sexo|sexual|sexy|sex|nu|nua|nude|nudes|pelad[oa]s?|desnud[oa]s?|naked|porn\w*|tesão|excitad\w*|aroused|transar|orgasm\w*|orgasmo|cama|bed)\b/iu

function assertComplete(texts: Texts, where: string, limit: number) {
  assert.deepEqual(Object.keys(texts).sort(), LANGUAGE_CODES, where)
  for (const code of LANGUAGE_CODES) {
    const text = texts[code]
    assert.equal(typeof text, 'string', `${where} (${code})`)
    assert.ok(text.length > 0 && text.trim() === text, `${where} (${code}) is empty or padded`)
    assert.ok(text.length <= limit, `${where} (${code}) is ${text.length} characters`)
    // Case matters: "todo" is Spanish for "all".
    assert.doesNotMatch(
      text,
      /\b(TODO|TBD|FIXME|XXX)\b|lorem|ipsum|\{|\}|\.\.\./,
      `${where} (${code})`,
    )
    assert.doesNotMatch(text, /'/, `${where} (${code}) uses a straight apostrophe`)
    assert.doesNotMatch(text, EXPLICIT, `${where} (${code})`)
  }
  // A text left untranslated is the same in two languages. Short ones may well be ("Pizza").
  if (texts['pt-BR'].length > 12) {
    assert.notEqual(texts['pt-BR'], texts.en, `${where} isn't translated into English`)
    assert.notEqual(texts.es, texts.en, `${where} isn't translated into Spanish`)
  }
}

test('there are exactly 100 questions: ten in each of the ten categories', () => {
  assert.deepEqual(Object.keys(QUESTIONS_BY_CATEGORY).sort(), [...QUIZ_CATEGORIES].sort())
  for (const category of QUIZ_CATEGORIES) {
    assert.equal(QUESTIONS_BY_CATEGORY[category].length, 10, category)
    for (const question of QUESTIONS_BY_CATEGORY[category]) {
      assert.equal(categoryOf(question.id), category, question.id)
    }
  }
  assert.equal(QUIZ_QUESTIONS.length, 100)
})

test('every question has a stable, unique id and three or four options', () => {
  const ids = new Set<string>()
  for (const question of QUIZ_QUESTIONS) {
    assert.match(question.id, QUESTION_ID)
    assert.ok(!ids.has(question.id), `${question.id} twice`)
    ids.add(question.id)
    assert.ok(question.options.length >= 3 && question.options.length <= 4, question.id)
    const options = question.options.map(({ id }) => id)
    assert.equal(new Set(options).size, options.length, `${question.id} repeats an option`)
    for (const option of options) assert.match(option, OPTION_ID, question.id)
    assert.equal(findQuestion(question.id), question)
  }
})

test('every question and option is complete in Portuguese, English and Spanish', () => {
  for (const question of QUIZ_QUESTIONS) {
    assertComplete(question.text, question.id, 110)
    for (const option of question.options)
      assertComplete(option.text, `${question.id}/${option.id}`, 48)
  }
})

test('no question or option repeats another', () => {
  for (const code of LANGUAGE_CODES) {
    const language = code
    const questions = QUIZ_QUESTIONS.map((question) => question.text[language].toLowerCase())
    assert.equal(new Set(questions).size, questions.length, `a question repeats in ${code}`)
    for (const question of QUIZ_QUESTIONS) {
      const options = question.options.map((option) => option.text[language].toLowerCase())
      assert.equal(new Set(options).size, options.length, `${question.id} in ${code}`)
    }
  }
})

test('the client’s example question is there, as they wrote it', () => {
  const question = findQuestion('attraction.first_notice')
  assert.equal(question?.text['pt-BR'], 'O que mais chama sua atenção em uma pessoa?')
  assert.deepEqual(
    question?.options.map((option) => option.text['pt-BR']),
    ['O olhar', 'O sorriso', 'A personalidade', 'O jeito de conversar'],
  )
})

test('only questions about intimacy are for mature audiences, and they stay in their category', () => {
  for (const question of QUIZ_QUESTIONS) {
    assert.ok(['general', 'mature'].includes(question.audience), question.id)
    if (question.audience === 'mature')
      assert.equal(categoryOf(question.id), 'intimacy', question.id)
  }
  const mature = QUESTIONS_BY_CATEGORY.intimacy.filter(({ audience }) => audience === 'mature')
  assert.ok(mature.length > 0 && mature.length < 10)
})

test('there are at least 30 insights, about every topic, with every label', () => {
  assert.ok(QUIZ_INSIGHTS.length >= 30, `${QUIZ_INSIGHTS.length} insights`)
  const ids = new Set(QUIZ_INSIGHTS.map(({ id }) => id))
  assert.equal(ids.size, QUIZ_INSIGHTS.length, 'an insight id repeats')
  assert.deepEqual(
    [...new Set(QUIZ_INSIGHTS.map(({ topic }) => topic))].sort(),
    [...INSIGHT_TOPICS].sort(),
  )
  assert.deepEqual([...new Set(QUIZ_INSIGHTS.map(({ label }) => label))].sort(), [
    'between_you',
    'couple_tip',
    'did_you_know',
    'talk_later',
  ])
  for (const insight of QUIZ_INSIGHTS) {
    assert.match(insight.id, /^[a-z_]+\.[a-z_]+$/)
    assert.equal(insight.id.split('.')[0], insight.topic, insight.id)
    assertComplete(insight.text, insight.id, 220)
  }
})

test('insights make no medical or statistical claims', () => {
  const claims =
    /\d|%|\b(estudos?|pesquisas?|cientistas?|comprovad\w*|studies|study|research\w*|scientists?|proven|estudios?|investigaci\w*|científic\w*|cura|cure[sd]?|cures|curar|tratamento|treatment|tratamiento|terapia|therapy|diagnós\w*|diagnos\w*|hormônio\w*|hormone\w*|hormona\w*)\b/iu
  for (const insight of QUIZ_INSIGHTS) {
    for (const code of LANGUAGE_CODES) {
      assert.doesNotMatch(insight.text[code], claims, `${insight.id} (${code})`)
    }
  }
})

test('every insight a question points to exists, and every topic has one for its quizzes', () => {
  for (const question of QUIZ_QUESTIONS) {
    if (question.insight)
      assert.ok(findInsight(question.insight), `${question.id} → ${question.insight}`)
  }
  const withInsight = QUIZ_QUESTIONS.filter((question) => question.insight).length
  assert.ok(withInsight >= 30, `${withInsight} questions have an insight`)

  for (const content of [...Object.values(CATEGORY_CONTENT), MIXED_CONTENT]) {
    assert.ok(content.topics.length > 0)
    for (const topic of content.topics) assert.ok(INSIGHT_TOPICS.includes(topic))
  }
})

test('categories have a name and a description in every language', () => {
  assert.deepEqual(Object.keys(CATEGORY_CONTENT).sort(), [...QUIZ_CATEGORIES].sort())
  for (const [category, content] of Object.entries(CATEGORY_CONTENT)) {
    assertComplete(content.name, `${category} name`, 40)
    assertComplete(content.description, `${category} description`, 90)
  }
  assertComplete(MIXED_CONTENT.name, 'mix name', 40)
  assertComplete(MIXED_CONTENT.description, 'mix description', 90)
})

test('the insight at the end of a quiz fits its category, and is the same every time', () => {
  for (const category of [...QUIZ_CATEGORIES, null]) {
    const questions = (category ? QUESTIONS_BY_CATEGORY[category] : QUIZ_QUESTIONS)
      .slice(0, 5)
      .map(({ id }) => id)
    const topics = (category ? CATEGORY_CONTENT[category] : MIXED_CONTENT).topics
    const ids = new Set<string>()
    for (const session of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
      const insight = insightForQuiz(`session-${session}`, category, questions)
      assert.ok(insight && topics.includes(insight.topic), String(category))
      assert.equal(insightForQuiz(`session-${session}`, category, questions), insight)
      ids.add(insight.id)
      const shown = questions.map((id) => findQuestion(id)?.insight)
      assert.ok(!shown.includes(insight.id), 'not one already shown after a question')
    }
    assert.ok(ids.size > 1, `${String(category)} always ends with the same insight`)
  }
})

test('the database’s catalogue is the app’s', async () => {
  const categories = await db.owner<{ id: string; sort_order: number; in_mix: boolean }>(
    'select id, sort_order, in_mix from quiz_categories where is_active order by sort_order',
  )
  assert.deepEqual(
    categories,
    QUIZ_CATEGORIES.map((id, index) => ({ id, sort_order: index + 1, in_mix: id !== 'intimacy' })),
  )

  const questions = await db.owner<{
    id: string
    category_id: string
    sort_order: number
    audience: string
    option_ids: string[]
  }>(
    `select id, category_id, sort_order, audience, option_ids from quiz_questions
     where is_active order by category_id, sort_order`,
  )
  const expected = QUIZ_CATEGORIES.flatMap((category) =>
    QUESTIONS_BY_CATEGORY[category].map((question, index) => ({
      id: question.id,
      category_id: category,
      sort_order: index + 1,
      audience: question.audience,
      option_ids: question.options.map(({ id }) => id),
    })),
  ).sort((a, b) =>
    a.category_id === b.category_id
      ? a.sort_order - b.sort_order
      : a.category_id < b.category_id
        ? -1
        : 1,
  )
  assert.deepEqual(questions, expected)
})

test('the database refuses a question with too few, too many or repeated options', async () => {
  for (const options of [
    ['a', 'b'],
    ['a', 'b', 'c', 'd', 'e'],
    ['a', 'a', 'b'],
    ['a', 'B', 'c'],
  ]) {
    await assert.rejects(
      db.owner(
        `insert into quiz_questions (id, category_id, sort_order, option_ids)
         values ('trust.test_question', 'trust', 99, $1)`,
        [options],
      ),
      /quiz_questions_options_valid/,
    )
  }
  await assert.rejects(
    db.owner(
      `insert into quiz_questions (id, category_id, sort_order, option_ids)
       values ('romance.misfiled', 'trust', 98, array['a', 'b', 'c'])`,
    ),
    /quiz_questions_id_format/,
  )
})
