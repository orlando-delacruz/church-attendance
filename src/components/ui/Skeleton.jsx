import styled from 'styled-components'

const Card = styled.div`
    padding: 6px 16px;
    border-radius: ${({ theme }) => theme.radius.xl};
    background: ${({ theme }) => theme.surface};
    box-shadow: ${({ theme }) => theme.shadow};
`

const Row = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    height: 66px;

    span {
        display: block;
        border-radius: 8px;
        background: ${({ theme }) => theme.primaryLight};
    }
`

// Placeholder rows while a list loads.
function Skeleton({ rows = 3 }) {
    return (
        <Card role="status" aria-label="Loading">
            {Array.from({ length: rows }, (_, i) => (
                <Row key={i} aria-hidden="true">
                    <span style={{ width: 48, height: 48, borderRadius: '50%' }} />
                    <span style={{ width: 160, height: 16 }} />
                </Row>
            ))}
        </Card>
    )
}

export default Skeleton
