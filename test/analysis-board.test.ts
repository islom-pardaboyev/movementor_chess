import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fenAt, goTo, newLine, outcomeOf, playMove, startFen } from '../src/features/analysis-board/line.ts'
import { START_FEN } from '../src/features/drills/editor.ts'

test('analysis board: both sides move and an illegal move changes nothing', () => {
  let line = playMove(newLine(START_FEN), 'e2', 'e4')
  assert.equal(playMove(line, 'd2', 'd4'), line)
  line = playMove(line, 'e7', 'e5')
  assert.deepEqual(
    line.moves.map((m) => m.san),
    ['e4', 'e5'],
  )
})

test('analysis board: going back keeps the line until a different move is played', () => {
  const two = playMove(playMove(newLine(START_FEN), 'e2', 'e4'), 'e7', 'e5')
  const back = goTo(two, 1)
  assert.equal(playMove(back, 'e7', 'e5').moves.length, 2)
  assert.deepEqual(
    playMove(back, 'c7', 'c5').moves.map((m) => m.san),
    ['e4', 'c5'],
  )
  assert.equal(fenAt(goTo(two, -5)), START_FEN)
  assert.equal(goTo(two, 9).at, 2)
})

test('analysis board: black can start and a pawn promotes to the chosen piece', () => {
  const line = playMove(newLine(startFen('4k3/8/8/8/8/8/p6K/8 b - - 0 1')), 'a2', 'a1', 'n')
  assert.equal(line.moves[0]!.san, 'a1=N')
})

test('analysis board: a bad address falls back to the start position', () => {
  assert.equal(startFen(null), START_FEN)
  assert.equal(startFen('nonsense'), START_FEN)
  assert.equal(startFen('8/8/8/8/8/8/8/8 w - - 0 1'), START_FEN)
  const mate = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3'
  assert.equal(startFen(mate), mate)
  assert.equal(outcomeOf(mate), 'mate')
})
