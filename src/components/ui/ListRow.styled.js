import styled from 'styled-components'

export const Row = styled.button`
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 66px;
    padding: 9px 16px;
    border: 0;
    background: ${({ theme }) => theme.surface};
    color: ${({ theme }) => theme.textPrimary};
    text-align: left;
    cursor: pointer;

    & + & {
        border-top: 1px solid ${({ theme }) => theme.border};
    }

    .text {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    b {
        display: block;
        font-size: 18px;
        font-weight: 600;
    }

    small {
        display: block;
        color: ${({ theme }) => theme.textSecondary};
        font-size: 15px;
    }
`
