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
    title: `What kind of player were you in ${Y}?`,
    text: 'Type your Chess.com username. We read your games and tell you about yourself.',
    knownTitle: (user: string) => `${user}, your year is ready`,
    knownText: 'Your favourite piece, your lucky square and your character on the board. We learned a lot about you.',
    label: 'Chess.com username',
    button: 'Show my year',
    hint: '3 to 25 Latin letters, digits, - or _',
    example: 'Example cards',
    other: 'Use another username',
    foot: 'MoveMentor is not affiliated with Chess.com.',
  },
  load: {
    title: 'Reading your games',
    unit: 'games read so far',
    cancel: 'Cancel',
    facts: [
      'A 3 by 4 board is the smallest one a knight can tour. Luckily, a year has 12 months.',
      'The knight lands on every month exactly once.',
      'Looking for your favourite piece, your longest think and your nemesis.',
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
  pieces: { p: 'Pawn', n: 'Knight', b: 'Bishop', r: 'Rook', q: 'Queen', k: 'King' },
  withPiece: { p: 'a pawn', n: 'the knight', b: 'the bishop', r: 'the rook', q: 'the queen', k: 'the king' },
  intro: {
    title: (user: string) => `${user}, who were you on the board this year?`,
    text: (n: number, games: string) => `We read your ${games} ${n === 1 ? 'game' : 'games'}. Here is the answer.`,
  },
  total: {
    title: (n: number, games: string) => `${games} ${n === 1 ? 'game' : 'games'}`,
    hours: (h: number): string =>
      h < 24
        ? `${h} ${h === 1 ? 'hour' : 'hours'} at the board.`
        : `${h} hours at the board. That is about ${Math.round(h / 24)} days without sleep.`,
  },
  time: {
    night: 'You are a night player',
    morning: 'You are a morning player',
    day: 'You are a daytime player',
    share: (late: number) => `${late}% of your games started after 6 pm.`,
    busiest: (day: number, hour: string) => `Busiest day: ${days[day]}. Busiest hour: ${hour}.`,
    before: 'wins before midnight',
    after: 'wins after midnight',
    stop: 'So close the board at 00:00.',
    keep: 'You hold up fine at night.',
  },
  piece: {
    ask: 'Which piece is yours?',
    askText: 'Find the piece you moved the most this year.',
    title: (name: string) => `${name} is yours`,
    right: 'Spot on.',
    wrong: (guess: string, top: string) => `You said ${guess.toLowerCase()}, but the ${top.toLowerCase()} is ahead.`,
    moved: (n: string, name: string, jumps: boolean) =>
      jumps ? `It jumped ${n} times this year.` : `Your ${name.toLowerCase()} moved ${n} times this year.`,
  },
  square: {
    label: 'Your square',
    came: (n: string, piece: string) => `You landed there ${n} times this year, mostly with ${piece}.`,
    least: (square: string, n: number, next: number) =>
      n
        ? `${square} saw you only ${n} ${n === 1 ? 'time' : 'times'}. Maybe in ${next}.`
        : `${square} never saw you. Maybe in ${next}.`,
  },
  opening: {
    label: 'Your favourite path',
    white: (total: string) => `of ${total} games with White`,
    black: (total: string) => `of ${total} games with Black`,
    wins: 'won',
    otherWhite: (name: string, pct: number) => `With White, ${name}: ${pct}%.`,
    otherBlack: (name: string, pct: number) => `With Black, ${name}: ${pct}%.`,
    names: {} as Record<string, string>,
  },
  think: {
    text: 'That long, on a single move.',
    win: 'You went on to win.',
    loss: 'The game was lost anyway.',
    draw: 'The game ended in a draw.',
    usual: (date: string, move: number, median: number) =>
      `${date}, move ${move}. You usually need ${median} ${median === 1 ? 'second' : 'seconds'}.`,
  },
  comeback: {
    title: 'You did not give up',
    text: (date: string, foe: string, deficit: number) =>
      `${date}, against ${foe}. You were ${deficit} points of material down and still won.`,
    count: (n: number) => (n > 1 ? `It happened ${n} times this year.` : ''),
    behind: (move: number, deficit: number) => `Move ${move}: ${deficit} points behind`,
    mate: 'Mate',
    won: 'Won',
    moveNo: (n: number) => `move ${n}`,
  },
  rivals: {
    title: 'Your nemesis',
    text: (n: number, draws: number) =>
      `${n} games${draws ? `, ${draws} ${draws === 1 ? 'draw' : 'draws'}` : ''}. The sequel is already in production.`,
    letters: { win: 'W', draw: 'D', loss: 'L' },
    results: { win: 'win', draw: 'draw', loss: 'loss' },
  },
  mates: {
    title: (n: number): string => (n === 1 ? 'checkmate delivered' : 'checkmates delivered'),
    with: (n: number, piece: string) => `${n} of them with ${piece}.`,
    fastest: (n: number) => `The fastest on move ${n}.`,
    standing: (n: number) => `King number ${n} is still standing.`,
  },
  brilliant: {
    label: 'Move of the year',
    gave: {
      q: 'You gave up the queen',
      r: 'You gave up a rook',
      b: 'You gave up a bishop',
      n: 'You gave up a knight',
    },
    mateNow: 'If {a}, {r} is checkmate.',
    mateIn: (n: number) => `If {a}, {r} starts a forced mate in ${n}.`,
    material: 'If {a}, {r} wins it back with interest.',
    regain: 'If {a}, {r} wins it all back.',
    position: 'If {a}, {r} follows, and the position is worth it.',
    searching: 'Hunting for your !! move',
    progress: (a: string, b: string) => `${a} of ${b} games checked. If we find one, this card fills itself in.`,
    found: 'Your brilliant is ready',
    watch: 'Watch',
  },
  quiet: {
    label: { mates: 'Checkmates', wins: 'Wins', games: 'Games' },
    line: {
      mates: (n: number): string => (n === 1 ? 'checkmate on the board' : 'checkmates on the board'),
      wins: (n: number): string => (n === 1 ? 'game won' : 'games won'),
      games: (n: number): string => (n === 1 ? 'game played' : 'games played'),
    },
    none: 'No !! this year, just quiet strength.',
  },
  rating: {
    up: (mode: string, from: number, m: number, now: number) =>
      `The you from ${months[m]} would resign. ${mode}: from ${from} to ${now}.`,
    down: (mode: string, m: number, now: number) =>
      `${mode}: ${now}. You were higher in ${months[m]}, so you know the way back.`,
    flat: (mode: string, now: number) => `${mode}: ${now}, exactly where you started. Perfect balance.`,
    streak: (span: string) => `wins in a row, ${span}`,
    best: (name: string) => `your strongest victim, ${name}`,
  },
  style: {
    label: 'Your chess character',
    name: (night: boolean | null, attack: boolean | null) => {
      const noun = attack === null ? 'player' : attack ? 'attacker' : 'defender'
      const full = night === null ? noun : `${night ? 'night' : 'daytime'} ${noun}`
      return full[0]!.toUpperCase() + full.slice(1)
    },
    like: (name: string) => `Just like ${name}.`,
    attack: ['Attack', 'Defence'],
    speed: ['Fast', 'Patient'],
    night: ['Night', 'Day'],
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
    hours: (h: number) => `${h} hours at the board`,
    count: (num: string, n: number) => `${num} ${n === 1 ? 'game' : 'games'}`,
    piece: 'Favourite piece',
    square: 'Home square',
    opening: 'Opening',
    move: 'Move of the year',
    peak: 'Busiest hour',
    think: 'Longest think',
    rating: (delta: string) => `Rating, ${delta}`,
    games: 'Games',
    winRate: 'Win rate',
    wins: 'Wins',
    streak: 'Win streak',
    nemesis: 'Nemesis',
    mates: 'Checkmates',
    draws: 'Draws',
    losses: 'Losses',
  },
  finish: {
    share: 'Share',
    all: 'Download all',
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
    full: 'Full screen',
    noFull: 'Full screen is not available here',
    reviewBest: 'Review this game',
    download: 'Download image',
    copy: 'Copy link',
    copied: 'Link copied',
    saved: 'Image saved',
    savedAll: 'All images saved',
    making: 'Making your image',
    ready: 'Your images are ready',
    size: '1080 × 1920, sized for Stories',
    soundOff: 'Turn music off',
    soundOn: 'Turn music on',
    fail: 'The image was not saved. Try again.',
  },
}

export type WrappedDict = typeof wrappedEn
