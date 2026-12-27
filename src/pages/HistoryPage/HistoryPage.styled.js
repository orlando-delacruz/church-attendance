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
