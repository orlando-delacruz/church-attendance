import styled from 'styled-components'

export const List = styled.ul`
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-width: 640px;
    list-style: none;

    li {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 78px;
        padding: 10px 12px;
        border-radius: ${({ theme }) => theme.radius.xl};
        background: ${({ theme }) => theme.surface};
        box-shadow: ${({ theme }) => theme.shadow};
    }
`

export const Open = styled.button`
    display: flex;
    flex: 1;
    align-items: center;
    gap: 14px;
    min-width: 0;
    min-height: 58px;
    border: 0;
    background: transparent;
    color: ${({ theme }) => theme.textPrimary};
    text-align: left;
    cursor: pointer;

    .text {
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

export const Badge = styled.span`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 50px;
    height: 50px;
    border-radius: 16px;
    background: ${({ $soft }) => $soft};
    color: ${({ $color }) => $color};
`

export const Move = styled.button`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border: 0;
    border-radius: 12px;
    background: ${({ theme }) => theme.primaryLight};
    color: ${({ theme }) => theme.primary};
    cursor: pointer;

    &:disabled {
        opacity: 0.4;
        cursor: default;
    }
`

export const Note = styled.p`
    max-width: 640px;
    color: ${({ theme }) => theme.textSecondary};
    text-align: center;
    font-size: 15px;
`

export const Choices = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    justify-content: space-between;
    max-width: 380px;
    margin-top: 8px;
`

export const Swatch = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 46px;
    border: 3px solid ${({ $on, theme }) => ($on ? theme.textPrimary : theme.surface)};
    border-radius: 50%;
    background: ${({ $color }) => $color};
    color: #ffffff;
    cursor: pointer;
`

export const IconChoice = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 48px;
    border: 1.5px solid ${({ $on, theme }) => ($on ? theme.primary : theme.border)};
    border-radius: 16px;
    background: ${({ $on, theme }) => ($on ? theme.primary : theme.surface)};
    color: ${({ $on, theme }) => ($on ? '#ffffff' : theme.textSecondary)};
    cursor: pointer;
`

export const Target = styled.label`
    position: relative;
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 66px;
    padding: 8px 14px;
    border: 2px solid ${({ $on, theme }) => ($on ? theme.primary : theme.border)};
    border-radius: ${({ theme }) => theme.radius.lg};
    cursor: pointer;

    input {
        width: 22px;
        height: 22px;
        accent-color: ${({ theme }) => theme.primary};
    }

    b {
        flex: 1;
        font-size: 18px;
    }
`
