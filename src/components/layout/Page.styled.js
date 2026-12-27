import styled from 'styled-components'

export const Body = styled.div`
    display: flex;
    flex-direction: column;
    gap: 14px;
    max-width: 1100px;
    padding: 16px;

    @media (min-width: 768px) {
        padding: 20px 32px 32px;
    }
`

export const Grid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 290px), 1fr));
    align-items: start;
    gap: 14px;
`

export const Card = styled.section`
    padding: 16px;
    border-radius: ${({ theme }) => theme.radius.xl};
    background: ${({ theme }) => theme.surface};
    box-shadow: ${({ theme }) => theme.shadow};
`
