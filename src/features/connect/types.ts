import type { Status } from '../../pages/games/types.ts'

export interface ConnectCardProps {
  name: string
  status: Status
  onName: (value: string) => void
  onSubmit: (name: string) => void
  onPgn: () => void
}
