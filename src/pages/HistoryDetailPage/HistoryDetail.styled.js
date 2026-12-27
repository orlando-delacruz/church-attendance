import styled from 'styled-components'

export const Actions = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
`

export const Back = styled.button`
    display: flex;
    flex: 1;
    align-items: center;
    gap: 4px;
    min-height: 46px;
    border: 0;
    background: transparent;
    color: #ffffff;
    font-weight: 700;
    cursor: pointer;
`

export const Action = styled.button`
    display: flex;
    align-items: center;
    gap: 7px;
    min-height: 46px;
    padding: 0 16px 0 12px;
    border: 0;
    border-radius: 23px;
    background: #ffffff;
    color: ${({ $danger, theme }) => ($danger ? theme.danger : theme.primary)};
    font-weight: 700;
    cursor: pointer;
`

export const Person = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 64px;
    padding: 8px 16px;
    overflow-wrap: anywhere;

    & + & {
        border-top: 1px solid ${({ theme }) => theme.border};
    }

    b {
        display: block;
        font-size: 18px;
        font-weight: 600;
    }

    small {
        display: flex;
        align-items: center;
        gap: 5px;
        color: ${({ $color }) => $color};
        font-size: 14px;
        font-weight: 600;
    }
`

export const Note = styled.p`
    padding: 20px;
    color: ${({ theme }) => theme.textSecondary};
    text-align: center;
`
