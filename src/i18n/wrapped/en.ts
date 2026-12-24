import { WRAPPED_YEAR as Y } from '../../features/wrapped/config.ts'

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const wrappedEn = {
  num: (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ','),
  months,
  monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  days,
  modes: { blitz: 'Blitz', rapid: 'Rapid', bullet: 'Bullet', daily: 'Daily' },
  date: (d: number, m: number) => `${d} ${months[m]}`,
  games: (n: number): string => (n === 1 ? 'game' : 'games'),
  wins: (n: number): string => (n === 1 ? 'win' : 'wins'),
  draws: (n: number): string => (n === 1 ? 'draw' : 'draws'),
  losses: (n: number): string => (n === 1 ? 'loss' : 'losses'),
  entry: {
    title: `Your ${Y}, move by move.`,
    text: 'Type your Chess.com username. We turn your year into cards worth posting.',
    label: 'Chess.com username',
    button: 'Show my year',
    hint: '3 to 25 Latin letters, digits, - or _',
    example: 'Example cards',
    knownTitle: `Your ${Y} is ready.`,
    knownText: 'Every Chess.com game you played this year, in one story.',
    other: 'Use another username',
    foot: 'MoveMentor is not affiliated with Chess.com.',
  },
  load: {
    title: 'Reading your games',
    unit: 'games so far',
    cancel: 'Cancel',
    facts: [
      'A 3 by 4 board is the smallest one a knight can tour. Luckily, a year has 12 months.',
      'The knight lands on every month exactly once.',
      'Looking for your best move. And for your nemesis.',
    ],
  },
  error: {
    missingTitle: 'No player with this name',
    missingText: 'Check the spelling. Your username is the last part of your Chess.com profile link.',
    emptyTitle: `No games in ${Y} yet`,
    emptyText: ' exists, but every piece is still on its starting square. Play one game on Chess.com and come back.',
    emptyButton: 'Try another username',
    networkTitle: 'The connection dropped',
    networkText: (n: number) =>
      n ? `${n} of 12 months are loaded. We will go on from ${months[n]}.` : 'Chess.com did not answer. Try once more.',
    networkButton: 'Try again',
    back: 'Back',
  },
  intro: { label: 'Wrapped', before: 'this was your', after: 'One year. No takebacks.' },
  total: {
    label: 'Games',
    every: (h: number) =>
      h === 1
        ? 'That is one every hour. Sleep included.'
        : h < 48
          ? `That is one every ${h} hours. Sleep included.`
          : `That is one every ${Math.round(h / 24)} days. You think before you play.`,
  },
  rating: {
    label: (mode: string) => `${mode} rating`,
    up: (from: number, m: number, now: number) =>
      `${from} in ${months[m]}, ${now} now. The you from ${months[m]} would resign.`,
    peak: (m: number) => `was your peak, in ${months[m]}`,
    down: (now: number, diff: number, m: number) =>
      `You finish on ${now}, ${diff} below ${months[m]}. You have been up there. You know the way back.`,
    flat: (now: number) => `You finish on ${now}, exactly where you started. Perfect balance.`,
  },
  time: {
    label: 'When you play',
    line: (day: number) => `is your busiest hour. ${days[day]} is your day.`,
    night: (n: number, bullet: boolean) =>
      n === 0
        ? 'Not one game after midnight. You sleep like a grandmaster.'
        : `${n} ${n === 1 ? 'game' : 'games'} after midnight. That last ${bullet ? 'bullet' : 'game'} was never the last.`,
  },
  openings: {
    label: 'Openings',
    w: 'With White',
    b: 'With Black',
    percent: (n: number) => `${n}% wins`,
    names: {} as Record<string, string>,
  },
  nemesis: { label: 'Your nemesis', tag: 'The sequel is already in production.' },
  best: {
    label: 'Best win',
    unit: (n: number) => `${n === 1 ? 'point' : 'points'} stronger. Still lost.`,
    you: 'You',
    button: 'Review this game',
  },
  brilliant: {
    label: 'Brilliant of the year',
    gave: {
      q: 'You gave up the queen.',
      r: 'You gave up a rook.',
      b: 'You gave up a bishop.',
      n: 'You gave up a knight.',
    },
    mateNow: 'If {a}, {r} is checkmate.',
    mateIn: (n: number) => `If {a}, {r} starts a forced mate in ${n}.`,
    material: 'If {a}, {r} wins it back with interest.',
    regain: 'If {a}, {r} wins it all back.',
    position: 'If {a}, {r} follows, and the position is worth it.',
    searching: 'Still hunting for your !!',
    progress: (a: string, b: string) => `${a} of ${b} games checked`,
    meanwhile: 'Carry on. This card fills in when it is ready.',
    found: 'Your brilliant is ready',
    watch: 'Watch',
  },
  quiet: {
    label: { mates: 'Checkmates', wins: 'Wins', games: 'Games' },
    line: {
      mates: (n: number): string => (n === 1 ? 'checkmate on the board.' : 'checkmates on the board.'),
      wins: (n: number): string => (n === 1 ? 'game won.' : 'games won.'),
      games: (n: number): string => (n === 1 ? 'game played.' : 'games played.'),
    },
    none: 'No !! this year, just quiet strength.',
  },
  legend: {
    label: 'Your style',
    before: 'You play like',
    after: '',
    names: {
      tal: 'Mikhail Tal',
      capablanca: 'José Raúl Capablanca',
      petrosian: 'Tigran Petrosian',
      fischer: 'Bobby Fischer',
      kasparov: 'Garry Kasparov',
      karpov: 'Anatoly Karpov',
      morphy: 'Paul Morphy',
      carlsen: 'Magnus Carlsen',
    },
    why: {
      tal: (v: number) => `${v}% of your wins are checkmates before move 31. You go straight for the king.`,
      capablanca: (v: number) => `${v}% of your wins come with 12 pieces or fewer left. You keep it simple.`,
      petrosian: (v: number) => `You lost only ${v}% of your games. You are hard to beat.`,
      fischer: (v: number) => `${v}% of your games with White start with the same opening. You trust it.`,
      kasparov: (v: number) => `You win ${v}% of your games with White. You strike first.`,
      karpov: (v: number) => `Your average win takes ${v} moves. You squeeze and never hurry.`,
      morphy: (v: number) => `${v}% of your wins are over by move 20. You finish early.`,
      carlsen: (v: number) => `You win ${v}% of your games that last 50 moves or more. Nobody outlasts you.`,
    },
  },
  summary: {
    label: 'The whole year',
    games: 'Games',
    rating: 'Rating',
    opening: 'Top opening',
    nemesis: 'Nemesis',
    brilliant: 'Brilliant',
    legend: 'Plays like',
  },
  finish: {
    share: 'Share',
    download: 'Download image',
    all: 'Download all',
    look: (n: number, text: string) => `${text} ${n === 1 ? 'game deserves' : 'games deserve'} a second look.`,
    review: 'Review your games',
  },
  ui: {
    share: 'Share',
    shareCard: 'Share this card',
    pause: 'Pause',
    play: 'Play',
    close: 'Close',
    prev: 'Previous card',
    next: 'Next card',
    card: (a: number, b: number) => `Card ${a} of ${b}`,
    copy: 'Copy link',
    copied: 'Link copied',
    saved: 'Image saved',
    savedAll: 'All images saved',
    making: 'Making your image',
    ready: 'Your images are ready',
    size: '1080 × 1920, sized for Stories',
    keys: 'Arrow keys to move, Space to pause, Esc to close',
    sheet: 'Score sheet',
    fail: 'The image was not saved. Try again.',
  },
}

export type WrappedDict = typeof wrappedEn
