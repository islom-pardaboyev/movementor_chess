import { mailTexts } from '../src/i18n/mail.ts'
import type { MailLang } from '../shared/auth-mail/types.ts'

export interface Mail {
  subject: string
  html: string
  text: string
}

const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif"
const p = (s: string, style = '') => `<p style="margin:12px 0 0;${style}">${s}</p>`
const small = (s: string) => p(s, 'font-size:13px;color:#6b6778')
const button = (href: string, label: string, style: string, color: string) =>
  `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:22px"><tr><td align="center" style="border-radius:10px;${style}"><a href="${esc(href)}" style="display:block;padding:14px;font-weight:800;text-decoration:none;color:${color}">${esc(label)}</a></td></tr></table>`
const primary = 'background:#9d85f5'

function layout(lang: MailLang, site: string, title: string, body: string): string {
  const t = mailTexts[lang]
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 12px;background:#e9e7f0;font:15px/1.55 ${FONT};color:#1d1b26"><table role="presentation" align="center" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background:#ffffff;border-radius:14px;overflow:hidden"><tr><td style="background:#2b2a33;padding:16px 24px;color:#ffffff;font-weight:800"><img src="${esc(site)}/android-chrome-192x192.png" width="30" height="30" alt="" style="vertical-align:middle;border-radius:8px;margin-right:10px">MoveMentor</td></tr><tr><td style="padding:24px"><h1 style="margin:0;font-size:22px">${esc(title)}</h1>${body}</td></tr><tr><td align="center" style="background:#f3f2f7;padding:14px 24px;font-size:12px;color:#6b6778">${esc(t.footer)}<br>${esc(t.auto)}</td></tr></table></body></html>`
}

export function codeMail(lang: MailLang, site: string, code: string): Mail {
  const t = mailTexts[lang].code
  const shown = `${code.slice(0, 3)} ${code.slice(3)}`
  const body =
    p(esc(t.lead)) +
    p(
      shown,
      'background:#f1edff;border-radius:12px;text-align:center;font:800 34px Menlo,Consolas,monospace;letter-spacing:4px;padding:16px;color:#3d2b85',
    ) +
    p(esc(t.ttl)) +
    small(esc(t.ignore))
  return {
    subject: t.subject(code),
    html: layout(lang, site, t.title, body),
    text: [t.title, t.lead, code, t.ttl, t.ignore].join('\n\n'),
  }
}

export function welcomeMail(lang: MailLang, site: string, name: string): Mail {
  const t = mailTexts[lang].welcome
  const title = t.title(name)
  const steps = t.steps.map(([h, s]) => `<li style="margin-bottom:10px"><b>${esc(h)}</b><br>${esc(s)}</li>`).join('')
  const body =
    p(esc(t.lead)) +
    `<ol style="margin:14px 0 0;padding-left:20px">${steps}</ol>` +
    button(`${site}/games`, t.button, primary, '#171029')
  return {
    subject: t.subject,
    html: layout(lang, site, title, body),
    text: [title, t.lead, ...t.steps.map(([h, s], i) => `${i + 1}. ${h}: ${s}`), `${site}/games`].join('\n\n'),
  }
}

interface SignIn {
  email: string
  device: string
  place: string
  time: string
  google: boolean
}

export function deviceMail(lang: MailLang, site: string, info: SignIn): Mail {
  const t = mailTexts[lang].device
  const rows: [string, string][] = [
    [t.device, info.device],
    ...(info.place ? ([[t.place, info.place]] as [string, string][]) : []),
    [t.time, info.time],
    [t.method, info.google ? 'Google' : t.password],
  ]
  const table = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:9px 0;border-bottom:1px solid #e7e5ee">${esc(k)}</td><td align="right" style="padding:9px 0;border-bottom:1px solid #e7e5ee;font-weight:700">${esc(v)}</td></tr>`,
    )
    .join('')
  const reset = `${site}/auth?mode=reset`
  const about = info.google ? `${t.about} ${t.google}` : t.about
  const body =
    p(esc(t.lead(info.email))) +
    `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:14px;font-size:14px">${table}</table>` +
    p(esc(t.ok)) +
    button(reset, t.button, 'border:2px solid #b3261e', '#b3261e') +
    small(esc(about))
  return {
    subject: t.subject,
    html: layout(lang, site, t.title, body),
    text: [
      t.title,
      t.lead(info.email),
      ...rows.map(([k, v]) => `${k}: ${v}`),
      t.ok,
      `${t.button}: ${reset}`,
      about,
    ].join('\n\n'),
  }
}
