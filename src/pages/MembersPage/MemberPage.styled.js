import styled from 'styled-components'

export const Add = styled.button`
    display: flex;
    flex: none;
    align-items: center;
    gap: 7px;
    min-height: 46px;
    padding: 0 18px 0 13px;
    border: 0;
    border-radius: 23px;
    background: #ffffff;
    color: ${({ theme }) => theme.primary};
    font-weight: 700;
    cursor: pointer;
`

export const Edit = styled.button`
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    padding: 0 10px;
    border: 0;
    background: transparent;
    color: ${({ theme }) => theme.primary};
    font-weight: 700;
    cursor: pointer;
`

export const Group = styled.small`
    && {
        display: flex;
        align-items: center;
        gap: 5px;
        color: ${({ $color }) => $color};
        font-size: 14px;
        font-weight: 600;
    }
`

export const Note = styled.p`
    padding: 20px 16px;
    color: ${({ theme }) => theme.textSecondary};
    text-align: center;
`

// Search and group buttons: stacked on a phone, on one line with their natural width on a computer.
export const Tools = styled.div`
    display: flex;
    flex-direction: column;
    gap: 14px;

    @media (min-width: 900px) {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;

        > :first-child {
            width: 100%;
            max-width: 380px;
        }

        /* Beside the search when they fit, otherwise on their own line. */
        > :last-child {
            flex: 1 1 430px;
        }
    }
`
