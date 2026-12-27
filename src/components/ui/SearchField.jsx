import styled from 'styled-components'
import Icon from './Icon'

const Box = styled.label`
    display: flex;
    align-items: center;
    gap: 10px;
    height: 52px;
    padding: 0 16px;
    border: 1px solid ${({ theme }) => theme.border};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.surface};
    color: ${({ theme }) => theme.textSecondary};

    &:focus-within {
        outline: 3px solid ${({ theme }) => theme.accent};
    }

    input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: ${({ theme }) => theme.textPrimary};
        font-size: 17px;
    }
`

function SearchField({ label, value, onChange }) {
    return (
        <Box>
            <Icon name="search" size={22} />
            <input
                type="search"
                aria-label={label}
                placeholder={label}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
        </Box>
    )
}

export default SearchField
