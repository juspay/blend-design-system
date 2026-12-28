import { Component, type ReactNode } from 'react'
import { AlertV2, AlertV2Type } from '@juspay/blend-design-system'

type Props = {
    children: ReactNode
    /** Clears the error when it changes, so fixing a prop brings it back. */
    resetKey: unknown
    onReset: () => void
}
type State = { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
    state: State = { error: null }

    static getDerivedStateFromError(error: Error): State {
        return { error }
    }

    componentDidUpdate(previous: Props) {
        if (this.state.error && previous.resetKey !== this.props.resetKey) {
            this.setState({ error: null })
        }
    }

    render() {
        const { error } = this.state
        if (!error) return this.props.children
        return (
            <AlertV2
                type={AlertV2Type.ERROR}
                heading="The component crashed with these props"
                description={error.message}
                closeButton={{ show: false }}
                actions={{
                    primaryAction: {
                        text: 'Reset props',
                        onClick: () => {
                            this.setState({ error: null })
                            this.props.onReset()
                        },
                    },
                }}
            />
        )
    }
}
