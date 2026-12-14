// Tic-tac-toe's rules and the computer opponent, checked on every board a real game can reach,
// and the database's referee checked against the same rules.
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import {
  boardText,
  chooseMove,
  DIFFICULTIES,
  EMPTY_BOARD,
  freeSquares,
  LINES,
  nextMark,
  outcome,
  parseBoard,
  play,
  winningLine,
  type Board,
  type Difficulty,
  type Mark,
} from '../src/lib/ticTacToe.ts'
import { createDatabase } from './database.ts'

/** Every board that can come up in a game, from the empty one, each once. */
function reachableBoards(): Board[] {
  const seen = new Map<string, Board>()
  const visit = (board: Board) => {
    const key = boardText(board)
    if (seen.has(key)) return
    seen.set(key, board)
    if (outcome(board).state !== 'playing') return
    for (const square of freeSquares(board)) visit(play(board, square))
  }
  visit(EMPTY_BOARD)
  return [...seen.values()]
}

const BOARDS = reachableBoards()
const PLAYING = BOARDS.filter((board) => outcome(board).state === 'playing')

const db = await createDatabase()
after(() => db.close())

test('a game can reach 5,478 boards, 958 of them final: 626 won by X, 316 by O, 16 drawn', () => {
  assert.equal(BOARDS.length, 5478)
  const count = (state: string, winner?: Mark) =>
    BOARDS.filter((board) => {
      const result = outcome(board)
      return (
        result.state === state && (!winner || (result.state === 'won' && result.winner === winner))
      )
    }).length
  assert.equal(count('won', 'x'), 626)
  assert.equal(count('won', 'o'), 316)
  assert.equal(count('draw'), 16)
  assert.equal(BOARDS.length - PLAYING.length, 958)
})

test('the board starts empty, X goes first, and then the players take turns', () => {
  assert.equal(boardText(EMPTY_BOARD), '---------')
  assert.deepEqual(outcome(EMPTY_BOARD), { state: 'playing', next: 'x' })
  let board = EMPTY_BOARD
  const marks: Mark[] = []
  for (const square of [4, 0, 8, 2, 6]) {
    marks.push(nextMark(board))
    board = play(board, square)
  }
  assert.deepEqual(marks, ['x', 'o', 'x', 'o', 'x'])
})

test('a taken square, a square off the board, and any move after the end are refused', () => {
  const board = play(EMPTY_BOARD, 4)
  assert.throws(() => play(board, 4), /square_taken/)
  for (const square of [-1, 9, 1.5, Number.NaN]) {
    assert.throws(() => play(board, square), /invalid_move/)
  }
  const won = parseBoard('xxxoo----')
  assert.throws(() => play(won, 8), /game_over/)
  const drawn = parseBoard('xoxxoxoxo')
  assert.throws(() => play(drawn, 0), /game_over/)
})

test('three in a row, in a column or on a diagonal wins, with its line', () => {
  const cases: [string, readonly number[]][] = [
    ['xxxoo----', [0, 1, 2]],
    ['oo-xxx---', [3, 4, 5]],
    ['oo----xxx', [6, 7, 8]],
    ['xo-xo-x--', [0, 3, 6]],
    ['-xo-xo-x-', [1, 4, 7]],
    ['o-x-ox--x', [2, 5, 8]],
    ['xo-ox---x', [0, 4, 8]],
    ['o-x-x-xo-', [2, 4, 6]],
  ]
  for (const [text, line] of cases) {
    const result = outcome(parseBoard(text))
    assert.equal(result.state, 'won', text)
    assert.deepEqual(result.state === 'won' && result.line, line, text)
  }
  // Every line, for each mark.
  for (const line of LINES) {
    for (const mark of ['x', 'o'] as const) {
      const board = EMPTY_BOARD.map((_, square) => (line.includes(square) ? mark : null))
      assert.deepEqual(winningLine(board), line)
    }
  }
})

test('a full board with no line is a draw', () => {
  assert.deepEqual(outcome(parseBoard('xoxxoxoxo')), { state: 'draw' })
  assert.deepEqual(outcome(parseBoard('xoxoxxoxo')), { state: 'draw' })
  // Full, but the last move made a line: a win, not a draw.
  assert.equal(outcome(parseBoard('xoxoxoxox')).state, 'won')
})

test('the computer only plays free squares, on its turn, and stops when the game is over', () => {
  for (const difficulty of DIFFICULTIES) {
    for (const board of BOARDS) {
      const move = chooseMove(board, difficulty)
      if (outcome(board).state !== 'playing') {
        assert.equal(move, null)
        continue
      }
      assert.ok(move !== null && board[move] === null, `${difficulty} ${boardText(board)}`)
      // The same board gets the same move.
      assert.equal(chooseMove(board, difficulty), move)
    }
  }
})

test('the computer takes a win when there is one, at every level', () => {
  for (const difficulty of DIFFICULTIES) {
    for (const board of PLAYING) {
      const mark = nextMark(board)
      const wins = freeSquares(board).filter(
        (square) => outcome(play(board, square)).state === 'won',
      )
      if (wins.length === 0) continue
      const move = chooseMove(board, difficulty) as number
      assert.ok(wins.includes(move), `${difficulty} ${boardText(board)} as ${mark}`)
    }
  }
})

test('on medium and hard, the computer blocks a line it can’t beat', () => {
  for (const difficulty of ['medium', 'hard'] as Difficulty[]) {
    for (const board of PLAYING) {
      const mark = nextMark(board)
      const canWin = freeSquares(board).some(
        (square) => outcome(play(board, square)).state === 'won',
      )
      if (canWin) continue
      const opponent: Mark = mark === 'x' ? 'o' : 'x'
      const threats = freeSquares(board).filter((square) => {
        const next = [...board]
        next[square] = opponent
        return winningLine(next) !== null
      })
      if (threats.length !== 1) continue
      assert.equal(chooseMove(board, difficulty), threats[0], `${difficulty} ${boardText(board)}`)
    }
  }
})

/** Whether `computer`, playing `mark` on `difficulty`, can be beaten from `board` by any play. */
function canBeBeaten(board: Board, mark: Mark, difficulty: Difficulty): boolean {
  const result = outcome(board)
  if (result.state === 'won') return result.winner !== mark
  if (result.state === 'draw') return false
  if (nextMark(board) === mark) {
    return canBeBeaten(play(board, chooseMove(board, difficulty) as number), mark, difficulty)
  }
  return freeSquares(board).some((square) => canBeBeaten(play(board, square), mark, difficulty))
}

test('on hard, the computer never loses, whoever starts and however the player plays', () => {
  assert.equal(canBeBeaten(EMPTY_BOARD, 'x', 'hard'), false)
  assert.equal(canBeBeaten(EMPTY_BOARD, 'o', 'hard'), false)
  // Easy and medium can be beaten, so they're easier.
  assert.equal(canBeBeaten(EMPTY_BOARD, 'o', 'easy'), true)
  assert.equal(canBeBeaten(EMPTY_BOARD, 'o', 'medium'), true)
})

test('the database finds the same lines and winners as the app, on every board', async () => {
  const texts = BOARDS.map(boardText)
  const rows = await db.owner<{ board: string; line: number[] | null; winners: number }>(
    `select b.board, private.tic_tac_toe_line(b.board) as line,
       private.tic_tac_toe_winners(b.board) as winners
     from unnest($1::text[]) as b (board)`,
    [texts],
  )
  assert.equal(rows.length, texts.length)
  for (const { board, line, winners } of rows) {
    const expected = winningLine(parseBoard(board))
    assert.deepEqual(line, expected ? [...expected] : null, board)
    assert.equal(winners, expected ? 1 : 0, board)
  }
})
