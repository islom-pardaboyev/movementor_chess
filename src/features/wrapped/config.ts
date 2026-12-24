const DECEMBER = 11
const FIRST_DAY = 20
export const wrappedYear = (now = new Date()) => now.getFullYear()
export const wrappedShown = (now = new Date()) => now.getMonth() === DECEMBER && now.getDate() >= FIRST_DAY
export const WRAPPED_YEAR = wrappedYear()
export const WRAPPED_PATH = '/wrapped'
export const WRAPPED_LINK = 'movementor.uz/wrapped'
export const USERNAME = /^[A-Za-z0-9_-]{3,25}$/
