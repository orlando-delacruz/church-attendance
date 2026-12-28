import styled from 'styled-components'

export const Card = styled.section`
    overflow: hidden;
    border-radius: ${({ theme }) => theme.radius.xl};
    background: ${({ theme }) => theme.surface};
    box-shadow: ${({ theme }) => theme.shadow};
`

export const Head = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 60px;
    padding: 8px 10px 8px 14px;
    border-bottom: 1px solid ${({ theme }) => theme.border};
    color: ${({ theme }) => theme.primary};

    h2 {
        flex: 1;
        color: inherit;
        font-size: 19px;
    }
`

export const Title = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    color: ${({ theme }) => theme.primary};

    h2 {
        flex: 1;
        min-width: 0;
        color: inherit;
        font-size: 24px;
        overflow-wrap: anywhere;
    }
`

export const Pill = styled.button`
    display: flex;
    flex: none;
    align-items: center;
    gap: 7px;
    min-height: 44px;
    padding: 0 14px;
    border: 0;
    border-radius: 15px;
    background: ${({ theme }) => theme.accentSoft};
    color: ${({ theme }) => theme.accentInk};
    font-weight: 700;
    cursor: pointer;
`

export const GroupList = styled.ul`
    display: flex;
    flex-direction: column;
    gap: 12px;
    list-style: none;
`

export const GroupLink = styled.div`
    > a {
        display: flex;
        align-items: center;
        gap: 14px;
        min-height: 78px;
        padding: 10px 16px;
        border-radius: ${({ theme }) => theme.radius.xl};
        background: ${({ theme }) => theme.surface};
        box-shadow: ${({ theme }) => theme.shadow};
        color: ${({ theme }) => theme.textPrimary};
    }

    .text {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    b {
        display: block;
        font-size: 19px;
    }

    small {
        color: ${({ theme }) => theme.textSecondary};
        font-size: 15px;
    }
`

export const Split = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 16px;
`

export const Side = styled.nav`
    position: sticky;
    top: 16px;
    flex: 0 0 240px;
    max-height: calc(100dvh - 32px);
    overflow-y: auto;
    padding: 8px;
    border: 1px solid ${({ theme }) => theme.border};
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ theme }) => theme.surface};

    ul {
        list-style: none;
    }

    a {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 48px;
        padding: 6px 12px;
        border-radius: 12px;
        color: ${({ theme }) => theme.textPrimary};
        font-weight: 700;
    }

    a[aria-current='page'] {
        background: ${({ theme }) => theme.primary};
        color: #ffffff;
    }

    .text {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
    }
`

export const Main = styled.div`
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
`

export const Position = styled.button`
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 66px;
    padding: 9px 16px;
    border: 0;
    background: transparent;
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
        font-size: 17px;
    }

    small {
        color: ${({ theme }) => theme.textSecondary};
        font-size: 15px;
    }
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

export const Back = styled.button`
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: 46px;
    margin-bottom: 8px;
    border: 0;
    background: transparent;
    color: #ffffff;
    font-weight: 700;
    cursor: pointer;
`

export const List = styled.div`
    overflow: hidden;
    border-radius: ${({ theme }) => theme.radius.lg};
    border: 1px solid ${({ theme }) => theme.border};
    flex: none;

    > label + label {
        border-top: 1px solid ${({ theme }) => theme.border};
    }
`

export const Photo = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;

    > div {
        display: flex;
        gap: 8px;
    }

    /* The file button looks like the other buttons; the real input stays for keyboards. */
    label {
        display: flex;
        flex: 1;
        align-items: center;
        justify-content: center;
        gap: 10px;
        min-height: 56px;
        border-radius: ${({ theme }) => theme.radius.lg};
        background: ${({ theme }) => theme.primaryLight};
        color: ${({ theme }) => theme.primary};
        font-weight: 700;
        cursor: pointer;
        position: relative;
    }

    label:focus-within {
        outline: 3px solid ${({ theme }) => theme.accent};
    }

    input {
        position: absolute;
        opacity: 0;
        width: 1px;
        height: 1px;
    }
`
