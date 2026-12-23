import type { Mail } from './mail-templates.ts'

export const canSendMail = () => Boolean(process.env.RESEND_API_KEY) || process.env.MAIL_LOG === '1'

export function siteOrigin(): string {
  const host = process.env.SITE_URL || 'movementor.uz'
  return (/^https?:\/\//.test(host) ? host : `https://${host}`).replace(/\/$/, '')
}

export async function sendMail(to: string, mail: Mail): Promise<void> {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    if (!canSendMail()) throw new Error('RESEND_API_KEY yoq')
    console.log(`[mail → ${to}] ${mail.subject}\n${mail.text}`)
    return
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: process.env.MAIL_FROM || 'MoveMentor <noreply@movementor.uz>', to: [to], ...mail }),
  })
  if (!res.ok) throw new Error(`resend ${res.status}: ${await res.text()}`)
}
