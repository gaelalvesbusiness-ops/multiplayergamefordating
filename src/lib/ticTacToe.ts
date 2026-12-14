/**
 * Tic-tac-toe (Jogo da Velha, Tres en raya): the rules, and the computer opponent.
 *
 * Squares are numbered 0 to 8, row by row from the top left, as in the database, which keeps a
 * board as nine characters: '-' empty, 'x' or 'o'. X always moves first. In a game between two
 * players the database is the referee (add_tic_tac_toe.sql), and this only shows what it says.
 * Against the computer, everything happens here, on the device: nothing is sent anywhere.
 */

export type Mark = 'x' | 'o'
export type Cell = Mark | null
/** Nine cells, row by row. */
export type Board = readonly Cell[]
export type Line = readonly [number, number, number]

export const SQUARES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const

/** Rows, then columns, then the two diagonals: the order the database checks them in. */
export const LINES: readonly Line[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

export const EMPTY_BOARD: Board = Array<Cell>(9).fill(null)

export type Outcome =
  { state: 'playing'; next: Mark } | { state: 'won'; winner: Mark; line: Line } | { state: 'draw' }

/** A board from the database's nine characters. Anything else is an empty board. */
export function parseBoard(text: string): Board {
  if (!/^[-xo]{9}$/.test(text)) return EMPTY_BOARD
  return [...text].map((cell) => (cell === '-' ? null : (cell as Mark)))
}

export function boardText(board: Board): string {
  return board.map((cell) => cell ?? '-').join('')
}

/** The first line of three of the same mark, or null. */
export function winningLine(board: Board): Line | null {
  for (const line of LINES) {
    const [a, b, c] = line
    const mark = board[a]
    if (mark && mark === board[b] && mark === board[c]) return line
  }
  return null
}

export function movesMade(board: Board): number {
  return board.filter((cell) => cell !== null).length
}

/** Whose turn it is: X when both have moved as often, since X starts. */
export function nextMark(board: Board): Mark {
  const xs = board.filter((cell) => cell === 'x').length
  const os = board.filter((cell) => cell === 'o').length
  return xs === os ? 'x' : 'o'
}

export function freeSquares(board: Board): number[] {
  return SQUARES.filter((square) => board[square] === null)
}

export function outcome(board: Board): Outcome {
  const line = winningLine(board)
  if (line) return { state: 'won', winner: board[line[0]] as Mark, line }
  if (movesMade(board) === 9) return { state: 'draw' }
  return { state: 'playing', next: nextMark(board) }
}

/** The board after the next player takes a square. Throws if the move isn't allowed. */
export function play(board: Board, square: number): Board {
  if (!Number.isInteger(square) || square < 0 || square > 8) throw new Error('invalid_move')
  if (outcome(board).state !== 'playing') throw new Error('game_over')
  if (board[square] !== null) throw new Error('square_taken')
  const next = [...board]
  next[square] = nextMark(board)
  return next
}

export function other(mark: Mark): Mark {
  return mark === 'x' ? 'o' : 'x'
}

// The computer opponent ----------------------------------------------------------------------

export type Difficulty = 'easy' | 'medium' | 'hard'

export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

/** Which square the computer prefers when several are as good: the centre, corners, then edges. */
const PREFERENCE = [4, 0, 2, 6, 8, 1, 3, 5, 7]

function byPreference(squares: number[]): number[] {
  return [...squares].sort((a, b) => PREFERENCE.indexOf(a) - PREFERENCE.indexOf(b))
}

/** A square that wins at once for `mark`, if there is one. */
function winningSquare(board: Board, mark: Mark): number | null {
  for (const square of byPreference(freeSquares(board))) {
    const next = [...board]
    next[square] = mark
    if (winningLine(next)) return square
  }
  return null
}

const scores = new Map<string, number>()

/**
 * Minimax: how good the board is for the player about to move, if both play perfectly from here.
 * Positive is a win, negative a loss, 0 a draw; sooner wins and later losses count for more.
 * Every board is worked out once, then remembered: there are only a few thousand.
 */
function score(board: Board): number {
  const key = boardText(board)
  const known = scores.get(key)
  if (known !== undefined) return known

  const result = outcome(board)
  let value: number
  if (result.state === 'won') {
    // The player who just moved won, so the one to move has lost.
    value = -(10 - movesMade(board))
  } else if (result.state === 'draw') {
    value = 0
  } else {
    value = -Infinity
    for (const square of freeSquares(board)) {
      value = Math.max(value, -score(play(board, square)))
    }
  }
  scores.set(key, value)
  return value
}

/**
 * The computer's move, for whoever's turn it is, or null when the game is over. Always a free
 * square, and always the same one for the same board and difficulty.
 *
 *   easy    takes a win when it sees one, and otherwise doesn't think ahead
 *   medium  takes a win, blocks one, and otherwise plays a good square
 *   hard    plays perfectly, and so never loses
 */
export function chooseMove(board: Board, difficulty: Difficulty): number | null {
  if (outcome(board).state !== 'playing') return null
  const mark = nextMark(board)
  const free = freeSquares(board)

  const win = winningSquare(board, mark)
  if (win !== null) return win

  if (difficulty === 'easy') {
    // A different square from move to move, without looking at what the player might do.
    return free[(movesMade(board) * 5 + 3) % free.length] ?? null
  }

  if (difficulty === 'medium') {
    const block = winningSquare(board, other(mark))
    if (block !== null) return block
    return byPreference(free)[0] ?? null
  }

  let best: number | null = null
  let bestScore = -Infinity
  for (const square of byPreference(free)) {
    const value = -score(play(board, square))
    if (value > bestScore) {
      bestScore = value
      best = square
    }
  }
  return best
}
