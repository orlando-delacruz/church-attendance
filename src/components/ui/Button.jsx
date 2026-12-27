import styled, { css } from 'styled-components'
import Icon from './Icon'

const VARIANTS = {
    primary: css`
        background: ${({ theme }) => theme.primary};
        color: ${({ theme }) => theme.textOnPrimary};
    `,
    accent: css`
        background: ${({ theme }) => theme.accent};
        color: ${({ theme }) => theme.textOnAccent};
    `,
    soft: css`
        background: ${({ theme }) => theme.primaryLight};
        color: ${({ theme }) => theme.primary};
    `,
    danger: css`
        background: ${({ theme }) => theme.danger};
        color: #ffffff;
    `,
    dangerText: css`
        background: transparent;
        color: ${({ theme }) => theme.danger};
    `,
}

const Base = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: ${({ $block }) => ($block ? '100%' : 'auto')};
    min-height: 56px;
    padding: 0 22px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.lg};
    font-size: ${({ theme }) => theme.typography.size.lg};
    font-weight: 700;
    cursor: pointer;
    ${({ $variant }) => VARIANTS[$variant]}

    &:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }
`

function Button({ variant = 'primary', icon, block = false, type = 'button', children, ...rest }) {
    return (
        <Base type={type} $variant={variant} $block={block} {...rest}>
            {icon && <Icon name={icon} stroke={2.3} />}
            {children}
        </Base>
    )
}

export default Button
