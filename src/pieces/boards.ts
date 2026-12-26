export interface BoardColors {
  light: string
  dark: string
  lastLight: string
  lastDark: string
  onLight?: string
  onDark?: string
  art?: string
}

const board = (light: string, dark: string, lastLight: string, lastDark: string): BoardColors => ({
  light,
  dark,
  lastLight,
  lastDark,
})

const art = (svg: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 60'>${svg}</svg>`)}")`
const lines = (d: string, color: string, width: number) =>
  art(`<path d='${d}' fill='none' stroke='${color}' stroke-width='${width}'/>`)
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const hatch = (step: number) =>
  range(Math.round(120 / step))
    .map((i) => `M${(i + 0.5) * step - 60},60l60,-60`)
    .join('')
const STAR =
  'M30,10 35.9,15.9 44.1,15.9 44.1,24.1 50,30 44.1,35.9 44.1,44.1 35.9,44.1 30,50 24.1,44.1 15.9,44.1 15.9,35.9 10,30 15.9,24.1 15.9,15.9 24.1,15.9ZM30,0V10M30,50V60M0,30H10M50,30H60M0,0 15.9,15.9M60,0 44.1,15.9M0,60 15.9,44.1M60,60 44.1,44.1'
const PARQUET = 'M30,0V60M0,30H60M0,10H30M0,20H30M40,0V30M50,0V30M10,30V60M20,30V60M30,40H60M30,50H60'
const DOTS = range(36)
  .map((i) => `M${3.5 + (i % 6) * 10},${5 + Math.floor(i / 6) * 10}a1.5,1.5 0 1,0 3,0a1.5,1.5 0 1,0 -3,0`)
  .join('')

export const BOARDS: Record<string, BoardColors> = {
  lojuvard: {
    ...board('#ECEAE2', '#5D74AD', '#F4D98A', '#CFA344'),
    onLight: '#44588C',
  },
  etyud: board('#ECE9F5', '#7D6BB0', '#F3DC8C', '#C7A95C'),
  grafit: {
    ...board('#DCDFE4', '#7E8894', '#B9CCE6', '#7DA0CC'),
    onLight: '#5E6773',
    art: lines(hatch(7.5), '#747E8A', 2.2),
  },
  tun: {
    ...board('#D3DAE6', '#6079A0', '#A6C6F5', '#6A98D8'),
    onLight: '#4C6590',
    art: art("<rect x='4.5' y='4.5' width='51' height='51' fill='none' stroke='#7B92B6'/>"),
  },
  ganch: {
    ...board('#F0EADD', '#B7A488', '#F0D99C', '#D2A650'),
    onLight: '#7D6B4F',
    art: lines(STAR, '#AB977A', 1.3),
  },
  parket: {
    ...board('#EBDCC6', '#A67C5B', '#F0C88E', '#CC9058'),
    onLight: '#855E40',
    art: lines(PARQUET, '#9A7050', 1),
  },
  zumrad: {
    ...board('#E2E8E0', '#6C9180', '#A9DDBF', '#58AD89'),
    onLight: '#4B7060',
    art: art(`<path d='${DOTS}' fill='#638776'/>`),
  },
  siyoh: {
    ...board('#E8E4F2', '#8475AE', '#CDBBFA', '#9D86E0'),
    onLight: '#66578F',
  },
  gazeta: {
    ...board('#FFFFFF', '#D9DBDF', '#CCD9EE', '#A9C0E2'),
    onLight: '#686E79',
    onDark: '#686E79',
    art: lines(hatch(6), '#A9ADB5', 1.5),
  },
  stone: board('#E8E9EB', '#8E99A6', '#D7E3A0', '#A8B86A'),
  green: board('#ECE9D8', '#739A5C', '#F3EF8A', '#B5C63E'),
  blue: board('#E3E8EE', '#5F7A9E', '#CDE0A8', '#8FA97A'),
  walnut: board('#EED9B6', '#B07D52', '#F2DF7E', '#C9A84A'),
  ice: board('#E7EBEF', '#7D93A8', '#D6E6A5', '#9FB37A'),
  ash: board('#E5DDD1', '#8D7466', '#EAD98A', '#B4A15E'),
  tile: board('#EFE7D2', '#6E9FA6', '#EFE293', '#9BBB86'),
  rose: board('#EBD5BB', '#93553F', '#EFD783', '#BE9448'),
  marble: board('#F2F2F0', '#A9A9A6', '#E2E8A6', '#B8C07A'),
}

export const darkSquare = (b: BoardColors) => (b.art ? `${b.dark} ${b.art} 0 0 / 100% 100%` : b.dark)
