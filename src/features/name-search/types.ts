import type { InputHTMLAttributes, Ref } from 'react'

export interface PlayerHit {
  username: string
  name?: string
  country?: string
}

export interface NameInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
  value: string
  onValue: (value: string) => void
  ref?: Ref<HTMLInputElement>
}
