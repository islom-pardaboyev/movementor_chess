export const ws = (names: string) =>
  names
    .split(' ')
    .filter(Boolean)
    .map((name) => `ws-${name}`)
    .join(' ')
