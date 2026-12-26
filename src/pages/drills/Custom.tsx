import { useState, type CSSProperties } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Icon } from '../../components/Icons.tsx'
import {
  EMPTY_FEN,
  positionProblems,
  readBoard,
  sideOf,
  START_FEN,
  writeFen,
  type PositionProblem,
} from '../../features/drills/editor.ts'
import type { Strength } from '../../features/drills/types.ts'
import { EngineField } from '../../features/engine-choice/EngineField.tsx'
import { useEngineChoice } from '../../features/engine-choice/useEngineChoice.ts'
import { useT } from '../../i18n/index.tsx'
import { useTheme } from '../../lib/theme.ts'
import { BOARDS, type PieceType, type Theme } from '../../pieces/catalog.ts'
import { Piece } from '../../pieces/Piece.tsx'
import { GameView } from './GameView.tsx'
import { Back, LabTabs, Segment, Shell } from './parts.tsx'

const FILES = 'abcdefgh'
const TOOLS = ['K', 'Q', 'R', 'B', 'N', 'P', 'x', 'k', 'q', 'r', 'b', 'n', 'p']
const INITIAL = '8/5k2/8/3q4/8/2N5/1K2R3/8 w - - 0 1'

const art = (code: string, theme: Theme) => (
  <Piece
    type={code.toLowerCase() as PieceType}
    color={code === code.toUpperCase() ? 'w' : 'b'}
    set={theme.set}
    finish={theme.finish}
  />
)

export function Custom() {
  const { t: T } = useT()
  const theme = useTheme()
  const colors = BOARDS[theme.board]!
  const t = T.ui.drills
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [fen, setFen] = useState(() => {
    const given = params.get('fen')
    return given && readBoard(given) ? given : INITIAL
  })
  const [draft, setDraft] = useState<string | null>(null)
  const [tool, setTool] = useState('Q')
  const [strength, setStrength] = useState<Strength>('medium')
  const engine = useEngineChoice()
  const [problems, setProblems] = useState<PositionProblem[]>([])
  const [game, setGame] = useState<{ fen: string; goal: null; moves: null } | null>(null)
  const board = readBoard(fen)!

  const change = (next: string) => {
    setFen(next)
    setDraft(null)
    setProblems([])
  }
  const tap = (sq: string) => {
    const next = new Map(board)
    if (tool === 'x' || next.get(sq) === tool) next.delete(sq)
    else next.set(sq, tool)
    change(writeFen(next, sideOf(fen)))
  }
  const commit = (): string | null => {
    const text = draft?.trim()
    if (text === undefined) return fen
    const read = readBoard(text)
    if (!read) {
      setProblems(['badFen'])
      return null
    }
    const next = text.split(/\s+/).length === 6 ? text : writeFen(read, sideOf(text))
    change(next)
    return next
  }
  const turn = (side: 'w' | 'b') => {
    const current = commit()
    if (current) change(writeFen(readBoard(current)!, side))
  }
  const play = () => {
    const current = commit()
    if (!current) return
    const found = positionProblems(current)
    setProblems(found)
    if (found.length) return
    if (engine.model) setGame({ fen: current, goal: null, moves: null })
    else navigate(`/train/board?fen=${encodeURIComponent(current)}`)
  }
  const analyse = () => {
    const current = commit()
    if (!current) return
    const found = positionProblems(current).filter((p) => p !== 'over')
    setProblems(found)
    if (!found.length) navigate(`/train/board?fen=${encodeURIComponent(current)}`)
  }
  const label = (sq: string) => {
    const p = board.get(sq)
    if (!p) return `${sq}, ${t.emptySquare}`
    return `${sq}, ${t.colors[p === p.toUpperCase() ? 'w' : 'b']} ${t.pieces[p.toLowerCase() as PieceType]}`
  }

  if (game)
    return (
      <Shell board>
        <div className="dr-labtop">
          <Back to="/train" label={t.hubTitle} />
          <LabTabs active="custom" />
        </div>
        <GameView
          setup={game}
          autoStart
          initialStrength={strength}
          engine={{
            ...engine,
            choose: (model) => {
              engine.choose(model)
              if (!model) setGame(null)
            },
          }}
          head={
            <>
              <h1 className="h dr-title">{t.customTitle}</h1>
              <button type="button" className="ed-btn ed-btn--secondary" onClick={() => setGame(null)}>
                {t.edit}
              </button>
            </>
          }
          after={(_, restart) => (
            <>
              <button type="button" className="ed-btn ed-btn--primary" onClick={restart}>
                {t.retry}
              </button>
              <button type="button" className="ed-btn ed-btn--secondary" onClick={() => setGame(null)}>
                {t.edit}
              </button>
            </>
          )}
        />
      </Shell>
    )

  return (
    <Shell board>
      <div className="dr-labtop">
        <Back to="/train" label={t.hubTitle} />
        <LabTabs active="custom" />
      </div>
      <div>
        <h1 className="h">{t.customTitle}</h1>
        <p className="muted">{t.customLead}</p>
      </div>
      <div className="dr-play editing">
        <div className="dr-boardcol">
          <div
            key={problems.join()}
            className={`dr-editor${problems.length ? ' dr-shake' : ''}`}
            role="group"
            aria-label={t.editorLabel}
            style={
              {
                '--board-light': colors.light,
                '--board-dark': colors.dark,
                '--board-art': colors.art ?? 'none',
              } as CSSProperties
            }
          >
            {Array.from({ length: 64 }, (_, i) => {
              const sq = FILES[i % 8]! + (8 - Math.floor(i / 8))
              const piece = board.get(sq)
              const light = (Math.floor(i / 8) + (i % 8)) % 2 === 0
              return (
                <button
                  key={sq}
                  type="button"
                  className={light ? 'light' : 'dark'}
                  aria-label={label(sq)}
                  onClick={() => tap(sq)}
                >
                  {piece && art(piece, theme)}
                </button>
              )
            })}
          </div>
          <div className="dr-tools">
            {TOOLS.map((code) => (
              <button
                key={code}
                type="button"
                className={tool === code ? 'on' : ''}
                aria-pressed={tool === code}
                aria-label={
                  code === 'x'
                    ? t.eraser
                    : `${t.colors[code === code.toUpperCase() ? 'w' : 'b']} ${t.pieces[code.toLowerCase() as PieceType]}`
                }
                onClick={() => setTool(code)}
              >
                {code === 'x' ? <Icon name="trash" size={22} width={2.2} /> : art(code, theme)}
              </button>
            ))}
          </div>
        </div>

        <div className="dr-side">
          <div className="dr-field">
            <span>{t.toMove}</span>
            <Segment
              label={t.toMove}
              value={sideOf(fen)}
              onChange={turn}
              options={(['w', 'b'] as const).map((s) => [s, t.sides[s]])}
            />
          </div>
          <EngineField {...engine} offHint={t.board.lead} />
          {engine.model && (
            <div className="dr-field">
              <span>{t.strength}</span>
              <Segment
                label={t.strength}
                value={strength}
                onChange={setStrength}
                options={(['easy', 'medium', 'max'] as const).map((s) => [s, t.strengths[s]])}
              />
            </div>
          )}
          <div className="dr-field">
            <label htmlFor="fen">FEN</label>
            <form
              className="dr-fen"
              onSubmit={(e) => {
                e.preventDefault()
                commit()
              }}
            >
              <input
                id="fen"
                value={draft ?? fen}
                onChange={(e) => setDraft(e.target.value)}
                spellCheck={false}
                aria-invalid={problems.length > 0 || undefined}
                aria-describedby={problems.length ? 'fen-help fen-problems' : 'fen-help'}
              />
              <button type="submit" className="ed-btn ed-btn--secondary">
                {t.apply}
              </button>
            </form>
            <small id="fen-help" className="muted">
              {t.fenHelp}
            </small>
          </div>
          {problems.length > 0 && (
            <div id="fen-problems" className="dr-result bad" role="alert">
              <b className="h">{t.illegalTitle}</b>
              <ul>
                {problems.map((p) => (
                  <li key={p}>{t.problems[p]}</li>
                ))}
              </ul>
            </div>
          )}
          <button type="button" className="ed-btn ed-btn--primary ed-btn--lg dr-start" onClick={play}>
            {t.playBtn}
          </button>
          <button type="button" className="ed-btn ed-btn--secondary" onClick={analyse}>
            {t.board.open}
          </button>
          <div className="dr-row">
            <button type="button" className="ed-btn ed-btn--secondary" onClick={() => change(EMPTY_FEN)}>
              {t.clear}
            </button>
            <button type="button" className="ed-btn ed-btn--secondary" onClick={() => change(START_FEN)}>
              {t.startPos}
            </button>
          </div>
        </div>
      </div>
    </Shell>
  )
}
