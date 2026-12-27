import styled from 'styled-components'

export const Hero = styled.header`
    position: relative;
    height: 232px;
    overflow: hidden;
    background: ${({ theme }) => theme.primary};
    color: #ffffff;

    .art {
        position: absolute;
        inset: 0;
    }

    .wide {
        display: none;
    }

    .words {
        position: relative;
        padding: calc(22px + env(safe-area-inset-top)) 20px 0;
    }

    .brand {
        display: flex;
        align-items: center;
        gap: 12px;
        line-height: 1.15;
    }

    h1 {
        margin-top: 20px;
        color: inherit;
        font-size: 31px;
    }

    @media (min-width: 768px) {
        height: 200px;
        margin: 24px 32px 0;
        border-radius: 28px;

        .brand,
        .phone {
            display: none;
        }

        .wide {
            display: block;
        }

        h1 {
            margin-top: 34px;
            font-size: 40px;
        }
    }
`

export const Content = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 16px;
    max-width: 1100px;
    margin-top: -30px;
    padding: 0 16px 16px;

    > * {
        flex: 1 1 340px;
        min-width: 0;
    }

    @media (min-width: 768px) {
        margin-top: 0;
        padding: 20px 32px 32px;
    }
`

export const Column = styled.div`
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 16px;
`

const card = `
    border-radius: 22px;
    background: #ffffff;
`

export const Today = styled.section`
    ${card}
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 18px;
    box-shadow: ${({ theme }) => theme.shadowMd};

    header {
        display: flex;
        align-items: center;
        gap: 14px;
    }

    h2 {
        font-size: 22px;
    }

    p {
        color: ${({ theme }) => theme.textSecondary};
    }
`

export const Summary = styled.section`
    ${card}
    padding: 16px;
    box-shadow: ${({ theme }) => theme.shadow};

    header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 14px;
    }

    header > div {
        flex: 1;
    }

    h2 {
        font-size: 20px;
    }

    p {
        color: ${({ theme }) => theme.textSecondary};
        font-size: 15px;
    }

    .total {
        text-align: right;
        line-height: 1.1;
    }

    .total strong {
        display: block;
        color: ${({ theme }) => theme.primary};
        font-size: 38px;
        line-height: 1;
    }
`

export const Heading = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;

    h2 {
        font-size: 20px;
    }

    a {
        display: flex;
        align-items: center;
        min-height: 44px;
        font-weight: 700;
    }
`
