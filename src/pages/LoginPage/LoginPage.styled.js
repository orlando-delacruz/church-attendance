import styled from 'styled-components'

export const Container = styled.main`
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    background: ${({ theme }) => theme.surface};

    @media (min-width: 768px) {
        flex-direction: row;
    }
`

export const Art = styled.div`
    height: ${({ $short }) => ($short ? '220px' : 'clamp(230px, 38dvh, 340px)')};

    @media (min-width: 768px) {
        position: sticky;
        top: 0;
        flex: 3;
        height: 100dvh;
    }
`

export const Panel = styled.div`
    position: relative;
    display: flex;
    flex: 1;
    justify-content: center;
    margin-top: -26px;
    padding: 0 24px calc(24px + env(safe-area-inset-bottom));
    border-radius: 30px 30px 0 0;
    background: ${({ theme }) => theme.surface};

    @media (min-width: 768px) {
        flex: 2;
        align-items: center;
        margin: 0;
        padding: 40px 32px;
        border-radius: 0;
    }
`

export const Form = styled.form`
    display: flex;
    flex-direction: column;
    gap: 16px;
    width: 100%;
    max-width: 380px;
`

export const Badge = styled.div`
    align-self: center;
    margin-top: -50px;
    border-radius: 30px;
    box-shadow: 0 8px 26px rgba(0, 60, 46, 0.2);

    @media (min-width: 768px) {
        align-self: flex-start;
        margin: 0;
    }
`

export const Title = styled.div`
    text-align: center;

    h1 {
        color: ${({ theme }) => theme.primary};
        font-size: 32px;
    }

    p {
        margin-top: 5px;
        color: ${({ theme }) => theme.textSecondary};
        font-size: 17px;
    }

    @media (min-width: 768px) {
        text-align: left;
    }
`

export const Alert = styled.p`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.dangerLight};
    color: ${({ theme }) => theme.danger};
    font-weight: 600;
`
