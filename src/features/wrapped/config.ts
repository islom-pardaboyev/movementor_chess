export const WRAPPED_YEAR = 2026
export const WRAPPED_ENDS = new Date(WRAPPED_YEAR + 1, 0, 1)
export const wrappedShown = (now = new Date()) => now < WRAPPED_ENDS
export const WRAPPED_PATH = '/wrapped'
export const WRAPPED_LINK = 'movementor.uz/wrapped'
export const USERNAME = /^[A-Za-z0-9_-]{3,25}$/
