import styled from 'styled-components'

export const Split = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 16px;
`

const panel = ({ theme }) => `
    border: 1px solid ${theme.border};
    border-radius: ${theme.radius.lg};
    background: ${theme.surface};
`

export const Families = styled.nav`
    ${panel}
    position: sticky;
    top: 16px;
    flex: 0 0 250px;
    max-height: calc(100dvh - 32px);
    overflow-y: auto;
    padding: 8px;

    ul {
        list-style: none;
    }
`

export const Family = styled.button`
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 46px;
    padding: 6px 12px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: ${({ theme }) => theme.textPrimary};
    font-weight: 700;
    text-align: left;
    cursor: pointer;

    span {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    &:hover {
        background: ${({ theme }) => theme.surfaceHover};
    }

    &[aria-pressed='true'] {
        background: ${({ theme }) => theme.primary};
        color: #ffffff;
    }
`

export const Panel = styled.section`
    ${panel}
    flex: 1;
    min-width: 0;
    overflow: hidden;
`

export const Title = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 68px;
    padding: 12px 20px;
    color: ${({ theme }) => theme.primary};

    h2 {
        flex: 1;
        color: inherit;
        font-size: 22px;
    }
`

export const Table = styled.table`
    width: 100%;
    border-collapse: collapse;
    text-align: left;

    th {
        padding: 10px 12px;
        background: ${({ theme }) => theme.surfaceHover};
        color: ${({ theme }) => theme.textSecondary};
        font-size: 14px;
    }

    td {
        padding: 6px 12px;
        border-top: 1px solid ${({ theme }) => theme.border};
    }

    th:last-child,
    td:last-child {
        width: 1%;
        padding-right: 20px;
        text-align: right;
    }

    th:first-child,
    td:first-child {
        padding-left: 20px;
    }

    /* A narrow computer window has no room for a group column, so the group goes under the name. */
    th.group,
    td.group {
        display: none;
    }

    @media (min-width: 1150px) {
        th.group,
        td.group {
            display: table-cell;
        }

        small.group {
            display: none;
        }
    }

    tbody tr:hover {
        background: ${({ theme }) => theme.background};
    }
`

export const Name = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    overflow-wrap: anywhere;

    > span:first-child {
        width: 38px;
        height: 38px;
        font-size: 14px;
    }

    b {
        display: block;
        font-weight: 600;
    }

    small {
        display: block;
        color: ${({ theme }) => theme.textSecondary};
        font-size: 14px;
    }
`

export const Tag = styled.span`
    display: inline-block;
    padding: 4px 12px;
    border-radius: ${({ theme }) => theme.radius.full};
    background: ${({ $soft }) => $soft};
    color: ${({ $color }) => $color};
    font-size: 14px;
    font-weight: 700;
`

export const Edit = styled.button`
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 44px;
    padding: 0 14px;
    border: 1px solid ${({ theme }) => theme.border};
    border-radius: 12px;
    background: ${({ theme }) => theme.surface};
    color: ${({ theme }) => theme.primary};
    font-weight: 700;
    cursor: pointer;
`

export const Empty = styled.p`
    padding: 24px 20px;
    border-top: 1px solid ${({ theme }) => theme.border};
    color: ${({ theme }) => theme.textSecondary};
`
