// src/pages/TakeAttendancePage/TakeAttendancePage.styled.js
import styled, { keyframes } from 'styled-components'

/* ─── Animations ─────────────────────────────────────────── */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
`

/* ─── Back Button ────────────────────────────────────────── */
export const BackButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: none;
  border: none;
  cursor: pointer;
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  line-height: 18px;
  color: ${({ theme }) => theme.secondary};

  span.icon-bg {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    background: ${({ theme }) => theme.primary};
    border-radius: ${({ theme }) => theme.radius.full};
    flex-shrink: 0;
  }

  &:hover span.icon-bg {
    background: ${({ theme }) => theme.primaryHover};
  }
`

/* ─── Date Header ────────────────────────────────────────── */
export const DateHeader = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 25px 20px;
  align-self: stretch;
`

export const PageDate = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size['2xl']};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  line-height: 30px;
  color: ${({ theme }) => theme.secondary};
  text-align: center;

  /* Smaller font on very small screens */
  ${({ theme }) => theme.media.xs} {
    font-size: ${({ theme }) => theme.typography.size.xl};
  }
`

export const PageSubtitle = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  line-height: 18px;
  color: ${({ theme }) => theme.secondary};
  text-align: center;
`

/* ─── Section (New/Update Attendance) ───────────────────── */
export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`

export const SectionTitle = styled.span`
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.lg};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  line-height: 24px;
  color: ${({ theme }) => theme.secondary};
`

export const AttendanceSection = styled.div`
  align-self: stretch;
  padding: 25px 20px;
  background: #f8f9fa;
  display: flex;
  flex-direction: column;
  gap: 24px;
  animation: ${fadeUp} 0.35s ease both;
`

/* ─── Date picker row ────────────────────────────────────── */
export const DateRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`

export const DateLabel = styled.label`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: ${({ theme }) => theme.textSecondary};
  white-space: nowrap;
`

export const DateInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 8px 12px;
  border: 1px solid ${({ theme }) => theme.primaryBorder};
  border-radius: ${({ theme }) => theme.radius.md};
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: ${({ theme }) => theme.textPrimary};
  outline: none;
  background: ${({ theme }) => theme.surface};
  transition: border-color 0.18s;

  &:focus {
    border-color: ${({ theme }) => theme.primaryHover};
  }
`

/* ─── Search ─────────────────────────────────────────────── */
export const SearchRow = styled.div`
  align-self: stretch;
  padding: 25px 20px;
  display: flex;
  align-items: center;
  gap: 8px;
`

export const SearchWrapper = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 10px 10px 20px;
  background: ${({ theme }) => theme.surface};
  box-shadow: 1px 1px 4px rgba(0, 0, 0, 0.25);
  border-radius: ${({ theme }) => theme.radius.full};
  outline: 1px ${({ theme }) => theme.primaryBorder} solid;
  outline-offset: -1px;
  gap: 8px;

  /* More left padding on wider screens */
  @media (min-width: 480px) {
    padding-left: 30px;
  }
`

export const SearchInput = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  line-height: 18px;
  color: ${({ theme }) => theme.textPrimary};

  &::placeholder {
    color: ${({ theme }) => theme.textSecondary};
  }
`

export const SearchIconButton = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: ${({ theme }) => theme.primary};
  border-radius: ${({ theme }) => theme.radius.full};
  flex-shrink: 0;
  cursor: pointer;
  transition: background 0.18s ease;

  @media (min-width: 480px) {
    width: 40px;
    height: 40px;
  }

  &:hover {
    background: ${({ theme }) => theme.primaryHover};
  }
`

/* ─── Filter Pills ───────────────────────────────────────── */
export const FilterRow = styled.div`
  align-self: stretch;
  padding: 0 20px 25px;
  display: flex;
  align-items: center;
  gap: 6px;

  ${({ theme }) => theme.media.xs} {
    gap: 4px;
  }
`

export const FilterButton = styled.button`
  flex: 1;
  padding: 8px 4px;
  border-radius: ${({ theme }) => theme.radius.full};
  border: 1px solid ${({ theme }) => theme.primaryBorder};
  background: ${({ $active, theme }) => ($active ? theme.primary : 'transparent')};
  color: ${({ $active, theme }) => ($active ? theme.textOnPrimary : theme.primary)};
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  line-height: 18px;
  cursor: pointer;
  text-align: center;
  transition: background 0.15s ease, color 0.15s ease;
  white-space: nowrap;

  @media (min-width: 480px) {
    padding: 10px 8px;
    font-size: ${({ theme }) => theme.typography.size.sm};
  }

  &:hover {
    background: ${({ theme }) => theme.primary};
    color: ${({ theme }) => theme.textOnPrimary};
  }
`

/* ─── Family Group ───────────────────────────────────────── */
export const MemberList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 0 20px;
  /* Reserve space for the sticky summary bar */
  padding-bottom: 110px;

  @media (min-width: 768px) {
    /* Two-column grid on tablet+ */
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    align-items: start;
  }

  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
`

export const FamilyGroup = styled.div`
  background: ${({ theme }) => theme.surface};
  border-radius: 10px;
  outline: 1px ${({ theme }) => theme.primaryBorder} solid;
  outline-offset: -1px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  animation: ${fadeUp} 0.3s ease both;
`

export const FamilyHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
`

export const FamilyName = styled.span`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  line-height: 21px;
  color: #111827;
`

export const FamilyCheckbox = styled.div`
  width: 20px;
  height: 20px;
  border-radius: 5px;
  border: 1px solid ${({ theme }) => theme.primaryBorder};
  background: ${({ $allPresent, $partial, theme }) =>
    $allPresent ? theme.primary : $partial ? theme.primaryLight : 'transparent'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: ${({ $allPresent, theme }) => ($allPresent ? theme.textOnPrimary : theme.primary)};
  box-sizing: content-box;
  transition: background 0.15s ease;
  flex-shrink: 0;
`

/* ─── Member rows ────────────────────────────────────────── */
export const MemberRows = styled.div`
  border-top: 1px solid ${({ theme }) => theme.primaryBorder};
  padding-top: 24px;
  display: flex;
  flex-direction: column;
`

export const MemberItem = styled.div`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 16px;
  padding: 5px 0;
  cursor: pointer;

  @media (min-width: 480px) {
    gap: 24px;
  }
`

export const MemberCheckbox = styled.div`
  width: 20px;
  height: 20px;
  border-radius: 5px;
  border: 1px solid ${({ theme }) => theme.primaryBorder};
  background: ${({ $present, theme }) => ($present ? theme.primary : 'transparent')};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: ${({ theme }) => theme.textOnPrimary};
  box-sizing: content-box;
  flex-shrink: 0;
  transition: background 0.15s ease;
`

export const MemberName = styled.span`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  line-height: 21px;
  color: #000000;
  flex: 1;
  min-width: 0;
  word-break: break-word;
`

export const MemberCategory = styled.span`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  line-height: 18px;
  color: ${({ theme }) => theme.textSecondary};
  white-space: nowrap;
  flex-shrink: 0;
`

/* ─── Summary Bar ────────────────────────────────────────── */
export const SummaryBar = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px 16px;
  background: ${({ theme }) => theme.surface};
  box-shadow: 1px 1px 4px 1px rgba(0, 0, 0, 0.25);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  z-index: 100;

  /* Offset for desktop sidebar */
  @media (min-width: 768px) {
    left: 240px;
    padding: 10px 32px;
  }
`

export const SummaryStats = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;

  /* Side-by-side on wider screens */
  @media (min-width: 480px) {
    flex-direction: row;
    align-items: center;
    gap: 16px;
  }
`

export const SummaryLine = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.sm};
  line-height: 21px;
  white-space: nowrap;
width: 100%;
display: flex;
gap: 16px;

  @media (min-width: 480px) {
    font-size: ${({ theme }) => theme.typography.size.base};
  }

  .label {
    color: ${({ theme }) => theme.textSecondary};
    font-weight: ${({ theme }) => theme.typography.weight.regular};
  }

  .value {
    font-family: ${({ theme }) => theme.typography.fontHeading};
    font-size: ${({ theme }) => theme.typography.size.lg};
    font-weight: ${({ theme }) => theme.typography.weight.medium};
    color: #111827;
  }
`

export const SubmitButton = styled.button`
  padding: 10px 20px;
  background: ${({ theme }) => theme.primary};
  border: none;
  border-radius: ${({ theme }) => theme.radius.full};
  outline: 1px ${({ theme }) => theme.primaryHover} solid;
  outline-offset: -1px;
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  line-height: 21px;
  color: ${({ theme }) => theme.textOnPrimary};
  cursor: pointer;
  transition: background 0.18s ease;
  white-space: nowrap;
  flex-shrink: 0;

  @media (min-width: 480px) {
    padding: 10px 25px;
  }

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.primaryHover};
  }

  &:disabled {
    background: ${({ theme }) => theme.textMuted};
    outline-color: ${({ theme }) => theme.textMuted};
    cursor: not-allowed;
  }
`

/* ─── Loading ────────────────────────────────────────────── */
export const LoadingText = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: ${({ theme }) => theme.textSecondary};
  text-align: center;
  padding: 20px;
`

// Inside TakeAttendancePage.styled.js
export const StyledDatePickerWrapper = styled.div`
  flex: 1;
  position: relative; /* Ensures dropdown positions relative to this container */
  
  .custom-datepicker-input {
    width: 100%;
    padding: 12px 16px;
    background: #2d2d3a;   /* Keep input dark to match app theme, but you can change to white if desired */
    border: 1px solid #3e3e4a;
    border-radius: 12px;
    color: #f5f5f5;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      border-color: #F9A825;
    }
    
    &:focus {
      outline: none;
      border-color: #F9A825;
      box-shadow: 0 0 0 2px rgba(249, 168, 37, 0.2);
    }
  }

  /* Make the calendar popup white with black text */
  .react-datepicker {
    background: white !important;
    border: 1px solid #ddd !important;
    border-radius: 12px !important;
    font-family: inherit;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 9999 !important; /* Ensure it appears above other elements */
  }

  /* Header area */
  .react-datepicker__header {
    background: white !important;
    border-bottom: 1px solid #e0e0e0 !important;
    border-top-left-radius: 12px !important;
    border-top-right-radius: 12px !important;
  }

  .react-datepicker__current-month,
  .react-datepicker__day-name {
    color: #333 !important;
    font-weight: 500;
  }

  /* Navigation arrows */
  .react-datepicker__navigation-icon::before {
    border-color: #666 !important;
  }
  .react-datepicker__navigation:hover .react-datepicker__navigation-icon::before {
    border-color: #F9A825 !important;
  }

  /* Days */
  .react-datepicker__month {
    background: white !important;
  }

  .react-datepicker__day {
    color: #222 !important;
    background: transparent !important;
    
    &:hover {
      background: #F9A825 !important;
      color: white !important;
      border-radius: 8px;
    }
  }

  /* Selected / highlighted day (yellow) */
  .react-datepicker__day--selected,
  .react-datepicker__day--keyboard-selected {
    background: #F9A825 !important;
    color: #1e1e2a !important;
    font-weight: bold;
    border-radius: 8px;
  }

  /* Today’s date – subtle border */
  .react-datepicker__day--today {
    border: 1px solid #F9A825 !important;
    background: transparent !important;
    color: #222 !important;
  }

  /* Outside month days */
  .react-datepicker__day--outside-month {
    color: #aaa !important;
  }

  /* Ensure dropdown is not cut off by parent overflow */
  .react-datepicker-popper {
    z-index: 9999 !important;
  }
`;