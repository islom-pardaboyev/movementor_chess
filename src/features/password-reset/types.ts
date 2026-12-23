export interface ResetFlowProps {
  initialEmail: string
  onBack: () => void
  onDone: () => void
}

export type ResetStep = 'email' | 'code' | 'done'
