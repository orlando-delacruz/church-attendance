import styled from 'styled-components'
import Icon from './Icon'

const Card = styled.section`
    overflow: hidden;
    border-radius: ${({ theme }) => theme.radius.xl};
    background: ${({ theme }) => theme.surface};
    box-shadow: ${({ theme }) => theme.shadow};
`

const Head = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 60px;
    padding: 8px 10px 8px 14px;
    border-bottom: 1px solid ${({ theme }) => theme.border};
    color: ${({ theme }) => theme.primary};

    h2 {
        color: inherit;
        font-size: 19px;
    }

    span {
        flex: 1;
        color: ${({ theme }) => theme.textSecondary};
        font-size: 15px;
    }
`

function FamilyCard({ name, detail, action, children }) {
    return (
        <Card aria-label={`${name} family`}>
            <Head>
                <Icon name="house" />
                <h2>{name}</h2>
                <span>{detail}</span>
                {action}
            </Head>
            {children}
        </Card>
    )
}

export default FamilyCard
