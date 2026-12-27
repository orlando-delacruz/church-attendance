import styled from 'styled-components'

export const ChartTitle = styled.h2`
    margin-bottom: 12px;
    font-size: 19px;
`

export const Bars = styled.ul`
    display: flex;
    align-items: flex-end;
    gap: 6px;
    list-style: none;

    li {
        display: flex;
        flex: 1;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        min-width: 0;
    }

    strong {
        font-size: 15px;
    }

    span {
        color: ${({ theme }) => theme.textSecondary};
        font-size: 13px;
        text-align: center;
    }
`

export const Bar = styled.i`
    width: 100%;
    max-width: 30px;
    min-height: 4px;
    border-radius: 9px;
    background: ${({ $latest, theme }) => ($latest ? theme.accent : '#F7D796')};
`

export const Month = styled.section`
    h2 {
        margin: 0 4px 8px;
        font-size: 20px;
    }
`

export const Range = styled.div`
    display: flex;
    gap: 10px;

    label {
        flex: 1;
        min-width: 0;
        font-weight: 700;
    }

    input {
        display: block;
        width: 100%;
        height: 52px;
        margin-top: 6px;
        padding: 0 10px;
        border: 1.5px solid ${({ theme }) => theme.borderInput};
        border-radius: ${({ theme }) => theme.radius.md};
        background: ${({ theme }) => theme.surface};
        color: ${({ theme }) => theme.textPrimary};
    }
`

export const Hint = styled.p`
    color: ${({ theme }) => theme.textSecondary};
`
