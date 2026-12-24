import type { ReactElement } from 'react'
import type { LegendId } from '../../../features/wrapped/types.ts'

const c = (name: string) => `var(--wr-${name})`
const Box = ({ x, y, w, h = w, f }: { x: number; y: number; w: number; h?: number; f: string }) => (
  <rect x={x} y={y} width={w} height={h} fill={c(f)} />
)
const Dot = ({ x, y, r, f }: { x: number; y: number; r: number; f: string }) => (
  <circle cx={x} cy={y} r={r} fill={c(f)} />
)
const Path = ({ d, f }: { d: string; f: string }) => <path d={d} fill={c(f)} />
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const STAIRS = ['edge', 'board', 'violet', 'lilac', 'paper', 'white', 'gold']

const ART: Record<LegendId, ReactElement> = {
  tal: (
    <>
      <Path d="M0 200 40 0H90Z" f="gold" />
      <Path d="M0 200 140 0H200V20Z" f="ink" />
      <Path d="M0 200 200 70V120Z" f="gold" />
      <Path d="M0 200 200 165V200Z" f="ink" />
      <Dot x={150} y={50} r={32} f="white" />
      <Dot x={150} y={50} r={13} f="red" />
      <Box x={0} y={150} w={50} f="white" />
      <Box x={11} y={161} w={28} f="flame" />
    </>
  ),
  capablanca: (
    <>
      <Box x={0} y={100} w={200} h={100} f="ink" />
      <Path d="M30 100a70 70 0 0 1 140 0Z" f="ink" />
      <Path d="M30 100a70 70 0 0 0 140 0Z" f="gold" />
      <Dot x={100} y={100} r={12} f="white" />
    </>
  ),
  petrosian: (
    <>
      {range(4).map((i) => (
        <Box key={i} x={i * 50 + 12.5} y={0} w={25} f="paper" />
      ))}
      <Box x={0} y={25} w={200} h={175} f="paper" />
      <Box x={25} y={50} w={150} f="edge" />
      <Box x={50} y={75} w={100} h={125} f="lilac" />
      <Box x={75} y={100} w={50} h={100} f="ink" />
      <Path d="M75 100a25 25 0 0 1 50 0Z" f="ink" />
      <Dot x={100} y={172} r={10} f="gold" />
    </>
  ),
  fischer: (
    <>
      {range(8).map((i) => (
        <g key={i}>
          <Box x={i * 25} y={i * 25} w={25} f="ink" />
          <Box x={i * 25} y={175 - i * 25} w={25} f="red" />
        </g>
      ))}
      <Dot x={100} y={100} r={36} f="paper" />
      <Dot x={100} y={100} r={25} f="ink" />
      <Dot x={100} y={100} r={8} f="red" />
    </>
  ),
  kasparov: (
    <>
      <Path d="M0 200V160L100 60 200 160V200L100 100Z" f="ink" />
      <Path d="M0 145V105L100 5 200 105V145L100 45Z" f="white" />
      <Path d="M50 200 100 150 150 200Z" f="gold" />
    </>
  ),
  karpov: (
    <>
      <path
        d="M0 12.500H187.500V187.500H12.500V50H150V150H50V87.500H112.500"
        fill="none"
        stroke={c('paper')}
        strokeWidth="25"
      />
      <Dot x={100} y={114} r={12} f="gold" />
    </>
  ),
  morphy: (
    <>
      <Path d="M0 200V175a25 25 0 0 1 50 0V200Z" f="ink" />
      <Path d="M50 200V125a25 25 0 0 1 50 0V200Z" f="white" />
      <Path d="M150 200V75a25 25 0 0 1 50 0V200Z" f="ink" />
      <Box x={100} y={0} w={50} h={200} f="gold" />
      <Path d="M100 50 125 12 150 50Z" f="ink" />
      <Dot x={25} y={118} r={12} f="ink" />
      <Dot x={75} y={68} r={12} f="white" />
      <Dot x={175} y={18} r={12} f="ink" />
    </>
  ),
  carlsen: (
    <>
      {STAIRS.map((f, i) => (
        <Box key={f} x={i * 25} y={175 - i * 25} w={25} h={25 + i * 25} f={f} />
      ))}
      <Dot x={187.5} y={12.5} r={12.5} f="gold" />
      <Box x={175} y={25} w={25} h={175} f="gold-deep" />
    </>
  ),
}

const GROUND: Record<LegendId, string> = {
  tal: 'flame',
  capablanca: 'gold',
  petrosian: 'edge',
  fischer: 'paper',
  kasparov: 'red',
  karpov: 'board',
  morphy: 'violet',
  carlsen: 'night',
}

export function Emblem({ id, className }: { id: LegendId; className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <Box x={0} y={0} w={200} f={GROUND[id]} />
      {ART[id]}
    </svg>
  )
}
