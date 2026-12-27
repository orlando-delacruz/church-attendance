import { Component } from 'react'

// Without this, one error while drawing a screen leaves the whole app white.
// Plain styles: the theme itself may be what failed.
class ErrorBoundary extends Component {
    state = { failed: false }

    static getDerivedStateFromError() {
        return { failed: true }
    }

    render() {
        if (!this.state.failed) return this.props.children

        return (
            <div role="alert" style={{ padding: 32, textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
                <p style={{ marginBottom: 16, fontSize: 18 }}>Something went wrong. Your saved work is safe.</p>
                <button
                    type="button"
                    onClick={() => location.assign('/')}
                    style={{ minHeight: 52, padding: '0 28px', border: 0, borderRadius: 16, background: '#004b3c', color: '#fff', fontSize: 18 }}
                >
                    Open again
                </button>
            </div>
        )
    }
}

export default ErrorBoundary
