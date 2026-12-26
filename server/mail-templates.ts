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
const small = (s: string) => p(s, 'font-size:13px;color:#5b6072')
const button = (href: string, label: string, style: string, color: string) =>
  `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:22px"><tr><td align="center" style="border-radius:10px;${style}"><a href="${esc(href)}" style="display:block;padding:14px;font-weight:800;text-decoration:none;color:${color}">${esc(label)}</a></td></tr></table>`
const primary = 'background:#1d212d'

function layout(lang: MailLang, site: string, title: string, body: string): string {
  const t = mailTexts[lang]
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 12px;background:#f1f3f9;font:15px/1.55 ${FONT};color:#11131a"><table role="presentation" align="center" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px;background:#ffffff;border-radius:14px;overflow:hidden"><tr><td style="background:#11131a;padding:16px 24px;color:#f6f3ea;font-weight:800"><img src="${esc(site)}/android-chrome-192x192.png" width="30" height="30" alt="" style="vertical-align:middle;border-radius:8px;margin-right:10px">MoveMentor</td></tr><tr><td style="padding:24px"><h1 style="margin:0;font-size:22px">${esc(title)}</h1>${body}</td></tr><tr><td align="center" style="background:#edf0f8;padding:14px 24px;font-size:12px;color:#5b6072">${esc(t.footer)}<br>${esc(t.auto)}</td></tr></table></body></html>`
}

export function codeMail(lang: MailLang, site: string, code: string): Mail {
  const t = mailTexts[lang].code
  const shown = `${code.slice(0, 3)} ${code.slice(3)}`
  const body =
    p(esc(t.lead)) +
    p(
      shown,
      'background:#edf0f8;border-radius:12px;text-align:center;font:800 34px Menlo,Consolas,monospace;letter-spacing:4px;padding:16px;color:#11131a',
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
    button(`${site}/games`, t.button, primary, '#ffffff')
  return {
    subject: t.subject,
    html: layout(lang, site, title, body),
    text: [title, t.lead, ...t.steps.map(([h, s], i) => `${i + 1}. ${h}: ${s}`), `${site}/games`].join('\n\n'),
  }
}
