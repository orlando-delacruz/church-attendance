import styled from 'styled-components'

export const Wrapper = styled.div`
    min-height: 100dvh;

    @media (min-width: 768px) {
        display: flex;
        background: linear-gradient(to right, ${({ theme }) => theme.primary} 240px, transparent 240px);
    }
`

// One navigation: a bottom bar on phones, a side bar on wider screens.
export const Nav = styled.nav`
    position: fixed;
    z-index: 40;
    right: 0;
    bottom: 0;
    left: 0;
    display: ${({ $hide }) => ($hide ? 'none' : 'flex')};
    align-items: flex-start;
    padding: 10px 6px calc(10px + env(safe-area-inset-bottom));
    background: ${({ theme }) => theme.surface};
    box-shadow: 0 -6px 24px rgba(0, 60, 46, 0.09);

    @media (min-width: 768px) {
        position: sticky;
        top: 0;
        display: flex;
        flex: none;
        flex-direction: column;
        align-items: stretch;
        gap: 6px;
        width: 240px;
        height: 100dvh;
        overflow-y: auto;
        padding: 26px 16px;
        background: ${({ theme }) => theme.primary};
        color: #ffffff;
        box-shadow: none;
    }
`

export const Brand = styled.div`
    display: none;

    @media (min-width: 768px) {
        display: flex;
        order: 0;
        align-items: center;
        gap: 12px;
        padding: 0 4px 20px;
        font-size: 17px;
        line-height: 1.2;
    }
`

export const Item = styled.a`
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    margin-top: ${({ $main }) => ($main ? '-32px' : '0')};
    color: ${({ $active, $main, theme }) =>
        $main ? theme.textPrimary : $active ? theme.primary : theme.textSecondary};
    font-size: 13px;
    font-weight: ${({ $active, $main }) => ($active || $main ? 700 : 500)};

    @media (min-width: 768px) {
        order: ${({ $main }) => ($main ? 1 : 2)};
        flex: none;
        flex-direction: row;
        justify-content: ${({ $main }) => ($main ? 'center' : 'flex-start')};
        gap: 12px;
        min-height: 54px;
        margin: ${({ $main }) => ($main ? '0 0 12px' : '0')};
        padding: 0 14px;
        border-radius: 17px;
        background: ${({ $active, $main, theme }) =>
            $main ? theme.accent : $active ? 'rgba(255, 255, 255, 0.16)' : 'transparent'};
        color: ${({ $main, theme }) => ($main ? theme.textOnAccent : '#ffffff')};
        font-size: 17px;
    }
`

export const ItemIcon = styled.span`
    display: flex;
    align-items: center;
    justify-content: center;
    width: ${({ $main }) => ($main ? '66px' : '54px')};
    height: ${({ $main }) => ($main ? '66px' : '32px')};
    border: ${({ $main }) => ($main ? '5px solid #ffffff' : '0')};
    border-radius: ${({ theme }) => theme.radius.full};
    background: ${({ $active, $main, theme }) =>
        $main ? theme.accent : $active ? theme.primaryLight : 'transparent'};

    @media (min-width: 768px) {
        width: auto;
        height: auto;
        border: 0;
        background: transparent;
    }
`

export const Content = styled.main`
    flex: 1;
    min-width: 0;
    padding-bottom: ${({ $hideNav }) =>
        $hideNav ? '0' : 'calc(110px + env(safe-area-inset-bottom))'};

    @media (min-width: 768px) {
        padding-bottom: 0;
    }
`
