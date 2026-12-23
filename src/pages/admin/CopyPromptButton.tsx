import { useState } from 'react'
import { aiPrompt } from '../../../shared/drills/prompt.ts'

export function CopyPromptButton({ onError }: { onError: (message: string) => void }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    onError('')
    navigator.clipboard.writeText(aiPrompt).then(
      () => {
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
      },
      () => onError("Couldn't copy. Allow clipboard access and try again."),
    )
  }
  return (
    <button type="button" className="adm-btn adm-btn--quiet adm-btn--sm" onClick={copy}>
      {copied ? 'Copied ✓' : 'Copy AI prompt'}
    </button>
  )
}
