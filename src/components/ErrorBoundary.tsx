import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App render error:', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            fontFamily: 'Outfit, sans-serif',
            background: '#fff',
            color: '#080550',
          }}
        >
          <div style={{ maxWidth: 560 }}>
            <h1 style={{ fontSize: 20, marginBottom: 12 }}>Ошибка загрузки</h1>
            <p style={{ color: '#595959', marginBottom: 16 }}>
              Запустите проект через <code>npm run dev</code> и откройте{' '}
              <a href="http://localhost:5173" style={{ color: '#5d27a4' }}>
                http://localhost:5173
              </a>
              . Не открывайте index.html напрямую из папки.
            </p>
            <pre
              style={{
                background: '#f7f5f7',
                padding: 12,
                borderRadius: 8,
                overflow: 'auto',
                fontSize: 13,
                color: '#d64545',
              }}
            >
              {this.state.error.message}
            </pre>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
