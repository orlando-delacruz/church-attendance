// src/pages/HistoryDetailPage.styles.js
import styled from 'styled-components'

// ─── Layout ──────────────────────────────────────────────────────────────────

export const PageWrapper = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #F8F9FA;
  font-family: ${({ theme }) => theme.typography.fontBody};
`

// ─── Back Button ─────────────────────────────────────────────────────────────

export const BackButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: none;
  border: none;
  cursor: pointer;
  color: ${({ theme }) => theme.secondary};
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  line-height: 18px;
  transition: opacity 0.2s;

  &:hover { opacity: 0.7; }
`

export const BackIconWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: ${({ theme }) => theme.primary};
  border-radius: 9999px;
  flex-shrink: 0;
`

// ─── Page Header ─────────────────────────────────────────────────────────────

export const PageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 25px 20px;

  ${({ theme }) => theme.media.md} { 
    padding: 20px 16px; 
    gap: 24px;
    flex-direction: column;
  }


`

export const HeaderText = styled.div`
  display: flex;
  flex-direction: column;
`

export const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size['2xl']};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.secondary};
  line-height: 30px;
  margin: 0;

  ${({ theme }) => theme.media.md} {
    font-size: ${({ theme }) => theme.typography.size.xl};
  }
`

export const PageDate = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  color: ${({ theme }) => theme.secondary};
  line-height: 18px;
  margin: 0;
`

// ─── Search ──────────────────────────────────────────────────────────────────

export const SearchRow = styled.div`
  padding: 0 20px 25px;

  ${({ theme }) => theme.media.md} { padding: 0 16px 20px; }
`

export const SearchWrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 10px 10px 30px;
  background: #ffffff;
  border-radius: 9999px;
  outline: 1px solid ${({ theme }) => theme.primary};
  box-shadow: 1px 1px 4px rgba(0, 0, 0, 0.25);
`

export const SearchInput = styled.input`
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  color: ${({ theme }) => theme.textSecondary};
  min-width: 0;

  &::placeholder { color: ${({ theme }) => theme.textSecondary}; }
`

export const SearchIconBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: ${({ theme }) => theme.primary};
  border-radius: 9999px;
  border: none;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s;

  &:hover { background: ${({ theme }) => theme.primaryHover}; }
`

// ─── Filter Pills ─────────────────────────────────────────────────────────────

export const FilterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 20px 25px;

  ${({ theme }) => theme.media.md} { padding: 0 16px 20px; }
  ${({ theme }) => theme.media.sm} { gap: 6px; }
`

export const FilterButton = styled.button`
  padding: 10px 20px;
  border-radius: 9999px;
  border: 1px solid ${({ theme }) => theme.primary};
  background: ${({ $active, theme }) => $active ? theme.primary : 'transparent'};
  color: ${({ $active, theme }) => $active ? '#ffffff' : theme.primary};
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  font-weight: ${({ $active, theme }) => $active ? theme.typography.weight.medium : theme.typography.weight.regular};
  line-height: 18px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
  white-space: nowrap;

  &:hover {
    background: ${({ theme }) => theme.primary};
    color: #ffffff;
  }

  ${({ theme }) => theme.media.sm} { padding: 8px 14px; }
`

// ─── Members Section ─────────────────────────────────────────────────────────

export const MembersSection = styled.div`
  flex: 1;
  padding: 25px 20px;
  background: #F8F9FA;
  display: flex;
  flex-direction: column;
  gap: 24px;

  ${({ theme }) => theme.media.md} {
    padding: 20px 16px;
    gap: 16px;
  }
`

export const SectionTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`

export const SectionTitle = styled.h2`
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.lg};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  color: ${({ theme }) => theme.secondary};
  line-height: 24px;
  margin: 0;
`

// ─── Family Card ─────────────────────────────────────────────────────────────

export const MemberList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-bottom: 40px;

  ${({ theme }) => theme.media.md} { gap: 16px; }
`

export const FamilyCard = styled.div`
  background: #ffffff;
  border-radius: 10px;
  outline: 1px solid ${({ theme }) => theme.primary};
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`

export const FamilyName = styled.h3`
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.lg};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  color: ${({ theme }) => theme.secondary};
  line-height: 24px;
  margin: 0;
`

// ─── Member Rows ─────────────────────────────────────────────────────────────

export const MemberDivider = styled.div`
  border-top: 1px solid ${({ theme }) => theme.primary};
  padding-top: 24px;
  display: flex;
  flex-direction: column;
`

export const MemberItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 5px 0;
`

export const MemberInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  flex: 1;
  min-width: 0;

  ${({ theme }) => theme.media.sm} { gap: 8px; }
`

export const MemberName = styled.span`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  color: #000000;
  line-height: 21px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const MemberCategory = styled.span`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  color: ${({ theme }) => theme.textSecondary};
  line-height: 18px;
  white-space: nowrap;
  flex-shrink: 0;
`

export const PresentBadge = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 5px;
  outline: 1px solid ${({ theme }) => theme.primary};
  color: ${({ theme }) => theme.primary};
  flex-shrink: 0;
`

// ─── Empty / Loading ──────────────────────────────────────────────────────────

export const EmptyText = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: ${({ theme }) => theme.textMuted};
  text-align: center;
  padding: 40px 20px;
`

export const LoadingText = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: ${({ theme }) => theme.textSecondary};
  text-align: center;
  padding: 40px 20px;
`

export const ExportButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  padding: 8px 14px;
  background: #F9A825;
  color: #FFFFFF;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.85;
  }

  ${({ theme }) => theme.media.md} {
    margin: 0 auto;
  }
`