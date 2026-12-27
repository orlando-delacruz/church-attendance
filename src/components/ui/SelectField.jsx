import { useId } from 'react'
import styled from 'styled-components'
import Icon from './Icon'

const Label = styled.label`
    display: block;
    margin-bottom: 6px;
    font-weight: 700;
`

const Box = styled.div`
    position: relative;
    color: ${({ theme }) => theme.primary};

    > svg {
        position: absolute;
        top: 17px;
        pointer-events: none;
    }

    > svg:first-of-type {
        left: 16px;
    }

    > svg:last-of-type {
        right: 14px;
    }

    select {
        width: 100%;
        height: 58px;
        padding: 0 46px 0 52px;
        appearance: none;
        border: 1.5px solid ${({ theme }) => theme.borderInput};
        border-radius: ${({ theme }) => theme.radius.lg};
        background: ${({ theme }) => theme.surface};
        color: ${({ theme }) => theme.textPrimary};
        font-size: 18px;
    }
`

function SelectField({ label, icon, children, ...rest }) {
    const id = useId()

    return (
        <div>
            <Label htmlFor={id}>{label}</Label>
            <Box>
                <Icon name={icon} />
                <select id={id} {...rest}>{children}</select>
                <Icon name="down" />
            </Box>
        </div>
    )
}

export default SelectField
