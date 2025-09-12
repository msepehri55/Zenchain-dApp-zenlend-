import React from 'react'

type State = { hasError: boolean; error?: any }

export default class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: any): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: any, info: any) {
    console.error('UI error caught by ErrorBoundary:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-10">
          <div className="card p-6 text-zenText">
            <div className="text-xl font-semibold mb-2">Something went wrong</div>
            <div className="text-zenMuted text-sm mb-3">
              Open the browser console and share the error so I can patch it.
            </div>
            <pre className="text-xs bg-zenBg p-3 rounded overflow-auto">
              {String(this.state.error?.message || this.state.error)}
            </pre>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}