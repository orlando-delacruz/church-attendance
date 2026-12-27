import Button from './ui/Button'
import EmptyState from './ui/EmptyState'

function LoadError({ onRetry }) {
    return (
        <EmptyState
            role="alert"
            icon="offline"
            error
            title="Could not load"
            text="Check your internet, then try again."
            action={<Button onClick={() => onRetry()}>Try again</Button>}
        />
    )
}

export default LoadError
