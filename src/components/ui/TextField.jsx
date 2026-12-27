import { useId, useState } from 'react'
import styled from 'styled-components'
import Icon from './Icon'

const Label = styled.label`
    display: block;
    margin-bottom: 6px;
    font-weight: 700;
`

const Box = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    height: 58px;
    padding: 0 6px 0 16px;
    border: ${({ $error, theme }) =>
        $error ? `2px solid ${theme.danger}` : `1.5px solid ${theme.borderInput}`};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.surface};
    color: ${({ theme }) => theme.primary};

    &:focus-within {
        outline: 3px solid ${({ theme }) => theme.accent};
    }
`

const Input = styled.input`
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    outline: 0 !important;
    background: transparent;
    color: ${({ theme }) => theme.textPrimary};
    font-size: 18px !important;
`

const Toggle = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 48px;
    min-height: 48px;
    padding: 0;
    border: 0;
    background: transparent;
    color: ${({ theme }) => theme.primary};
    font-weight: 700;
    cursor: pointer;
`

function TextField({ label, icon, error = false, type = 'text', ...rest }) {
    const id = useId()
    const [shown, setShown] = useState(false)
    const isPassword = type === 'password'

    return (
        <div>
            <Label htmlFor={id}>{label}</Label>
            <Box $error={error}>
                {icon && <Icon name={icon} />}
                <Input id={id} type={isPassword && shown ? 'text' : type} aria-invalid={error} {...rest} />
                {isPassword && (
                    <Toggle
                        type="button"
                        aria-label={shown ? 'Hide password' : 'Show password'}
                        aria-pressed={shown}
                        onClick={() => setShown((s) => !s)}
                    >
                        <Icon name={shown ? 'eyeOff' : 'eye'} size={24} />
                    </Toggle>
                )}
            </Box>
        </div>
    )
}

export default TextField
