import styled from 'styled-components'

const Box = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 32px 20px;
  text-align: center;
  color: ${({ theme }) => theme.textSecondary};
`

const Retry = styled.button`
  padding: 10px 24px;
  border: none;
  border-radius: ${({ theme }) => theme.radius.full};
  background: ${({ theme }) => theme.primary};
  color: ${({ theme }) => theme.textOnPrimary};
  cursor: pointer;
`

function LoadError({ onRetry }) {
    return (
        <Box role="alert">
            <p>Could not load. Check your connection and try again.</p>
            <Retry type="button" onClick={() => onRetry()}>Retry</Retry>
        </Box>
    )
}

export default LoadError
