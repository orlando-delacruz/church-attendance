import styled from 'styled-components'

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

export const Folder = styled.button`
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 78px;
    padding: 10px 16px;
    border: 0;
    border-radius: ${({ theme }) => theme.radius.xl};
    background: ${({ theme }) => theme.surface};
    box-shadow: ${({ theme }) => theme.shadow};
    color: ${({ theme }) => theme.textPrimary};
    text-align: left;
    cursor: pointer;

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

export const Tally = styled.span`
    flex: none;
    padding: 4px 10px;
    border-radius: ${({ theme }) => theme.radius.full};
    background: ${({ $here, $all, theme }) =>
        $all > 0 && $here === $all ? theme.accent : $here ? theme.accentSoft : theme.primaryLight};
    color: ${({ $here, $all, theme }) =>
        $all > 0 && $here === $all ? theme.textOnAccent : $here ? theme.accentInk : theme.primary};
    font-size: 14px;
    font-weight: 800;
`

export const List = styled.div`
    overflow: hidden;
    border-radius: ${({ theme }) => theme.radius.xl};
    background: ${({ theme }) => theme.surface};
    box-shadow: ${({ theme }) => theme.shadow};

    > label + label {
        border-top: 1px solid ${({ theme }) => theme.border};
    }
`

export const DateButton = styled.button`
    display: flex;
    align-items: center;
    gap: 9px;
    width: 100%;
    max-width: 420px;
    min-height: 48px;
    margin-top: 12px;
    padding: 0 14px;
    border: 0;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.14);
    color: #ffffff;
    font-weight: 700;
    cursor: pointer;

    span {
        flex: 1;
        text-align: right;
        font-size: 15px;
        text-decoration: underline;
        text-underline-offset: 3px;
    }
`

export const Close = styled.button`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.14);
    color: #ffffff;
    cursor: pointer;
`

export const Hint = styled.p`
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 14px;
    border-radius: 15px;
    background: ${({ theme }) => theme.accentSoft};
    color: ${({ theme }) => theme.accentInk};
    font-weight: 600;
`

export const Note = styled.p`
    color: ${({ theme }) => theme.textSecondary};
    text-align: center;
    padding: 24px 0;
`

export const AllHere = styled.button`
    min-height: 44px;
    padding: 0 16px;
    border: 0;
    border-radius: 15px;
    background: ${({ $full, theme }) => ($full ? theme.surface : theme.accentSoft)};
    color: ${({ $full, theme }) => ($full ? theme.textSecondary : theme.accentInk)};
    font-weight: 700;
    cursor: pointer;
`

export const SaveBar = styled.div`
    position: fixed;
    z-index: 30;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 12px 16px calc(14px + env(safe-area-inset-bottom));
    background: ${({ theme }) => theme.surface};
    box-shadow: 0 -6px 24px rgba(0, 60, 46, 0.1);

    p {
        color: ${({ theme }) => theme.textSecondary};
        font-size: 15px;
        font-weight: 600;
        line-height: 1.1;
    }

    strong {
        display: block;
        color: ${({ theme }) => theme.textPrimary};
        font-size: 34px;
        line-height: 1;
    }

    button {
        flex: 1;
        max-width: 340px;
        margin-left: auto;
    }

    @media (min-width: 768px) {
        left: 240px;
        padding-inline: 32px;
    }
`

/* Keeps the last rows clear of the save bar. */
export const ListEnd = styled.div`
    height: 96px;
`

export const Calendar = styled.div`
    .react-datepicker {
        width: 100%;
        border: 0;
        font-family: inherit;
        font-size: 16px;
    }

    .react-datepicker__month-container {
        width: 100%;
    }

    .react-datepicker__header {
        background: transparent;
        border: 0;
    }

    .react-datepicker__current-month {
        font-size: 19px;
        line-height: 44px;
    }

    .react-datepicker__navigation {
        width: 44px;
        height: 44px;
        top: 4px;
    }

    .react-datepicker__day-names,
    .react-datepicker__week {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 4px;
        margin-bottom: 4px;
    }

    .react-datepicker__day-name,
    .react-datepicker__day {
        width: auto;
        margin: 0;
        line-height: 44px;
        border-radius: 14px;
    }

    .react-datepicker__day--highlighted {
        background: ${({ theme }) => theme.accentSoft};
        color: ${({ theme }) => theme.accentInk};
        font-weight: 800;
    }

    .react-datepicker__day--selected,
    .react-datepicker__day--keyboard-selected {
        background: ${({ theme }) => theme.primary};
        color: #ffffff;
    }

    .react-datepicker__day--disabled {
        color: ${({ theme }) => theme.textSecondary};
        text-decoration: line-through;
    }

    .react-datepicker__day--outside-month {
        visibility: hidden;
    }
`

export const Legend = styled.p`
    display: flex;
    align-items: center;
    gap: 9px;
    color: ${({ theme }) => theme.textSecondary};

    &::before {
        content: '';
        width: 20px;
        height: 20px;
        border: 1px solid #ebcb87;
        border-radius: 7px;
        background: ${({ theme }) => theme.accentSoft};
    }
`

export const Saved = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 24px;
    min-height: 100dvh;
    padding: 24px 20px;
    background: ${({ theme }) => theme.primary};
    color: #ffffff;
    text-align: center;

    h1 {
        color: inherit;
        font-size: 36px;
        outline: none;
    }

    p {
        margin-top: 8px;
        font-size: 20px;
    }

    > button {
        max-width: 420px;
    }
`

export const Tick = styled.span`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 124px;
    height: 124px;
    border-radius: 50%;
    background: ${({ theme }) => theme.accent};
    color: ${({ theme }) => theme.textOnAccent};
`

export const SavedTiles = styled.div`
    width: 100%;
    max-width: 420px;
    text-align: left;
`
