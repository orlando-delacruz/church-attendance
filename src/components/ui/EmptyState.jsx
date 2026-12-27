import styled from 'styled-components'
import Icon from './Icon'

const Box = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    padding: 40px 16px;
    text-align: center;

    h2 {
        font-size: 24px;
    }

    p {
        margin-top: 6px;
        color: ${({ theme }) => theme.textSecondary};
        font-size: 17px;
    }
`

const Badge = styled.span`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 96px;
    height: 96px;
    border-radius: 50%;
    background: ${({ $error, theme }) => ($error ? theme.dangerLight : theme.accentSoft)};
    color: ${({ $error, theme }) => ($error ? theme.danger : theme.accentInk)};
`

function EmptyState({ icon, title, text, action, error = false, ...rest }) {
    return (
        <Box {...rest}>
            <Badge $error={error}>
                <Icon name={icon} size={46} />
            </Badge>
            <div>
                <h2>{title}</h2>
                <p>{text}</p>
            </div>
            {action}
        </Box>
    )
}

export default EmptyState
