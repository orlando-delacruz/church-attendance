import styled from 'styled-components'
import Logo from '../Logo'

const Header = styled.header`
    position: relative;
    overflow: hidden;
    border-radius: 0 0 26px 26px;
    background:
        radial-gradient(circle at calc(100% - 56px) 100%, #1f7a60 0 54px, #136850 54.5px 100px,
            #0a5845 100.5px 150px, transparent 150.5px),
        ${({ theme }) => theme.primary};
    color: #ffffff;
    padding: calc(20px + env(safe-area-inset-top)) 16px 18px 20px;

    @media (min-width: 768px) {
        margin: 24px 32px 0;
        border-radius: 26px;
        /* Same right edge as the body below it (1100px less its padding). */
        max-width: 1036px;
    }
`

const Row = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;

    h1 {
        color: inherit;
        font-size: 28px;
        line-height: 1.1;
    }

    p {
        margin-top: 3px;
        color: #d5e8e0;
        font-size: 15px;
        overflow-wrap: anywhere;
    }

    > div {
        flex: 1;
        min-width: 0;
    }

    /* The side bar already shows the logo on wider screens. */
    @media (min-width: 768px) {
        .logo {
            display: none;
        }
    }
`

export function PageHeader({ title, subtitle, action, top, children }) {
    return (
        <Header>
            {top}
            <Row>
                <Logo size={50} className="logo" />
                <div>
                    <h1>{title}</h1>
                    {subtitle && <p>{subtitle}</p>}
                </div>
                {action}
            </Row>
            {children}
        </Header>
    )
}

