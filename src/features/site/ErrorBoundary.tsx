import { Component, type ReactNode } from 'react'
import { CrashPage } from './CrashPage.tsx'

export class ErrorBoundary extends Component<{ children: ReactNode }, { detail: string | null }> {
  state = { detail: null as string | null }

  static getDerivedStateFromError(error: unknown) {
    return { detail: String(error).slice(0, 160) }
  }

  render() {
    return this.state.detail === null ? this.props.children : <CrashPage detail={this.state.detail} />
  }
}
