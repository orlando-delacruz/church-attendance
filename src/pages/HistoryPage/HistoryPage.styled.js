// src/pages/HistoryPage.styles.js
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
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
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

  ${({ theme }) => theme.media.md} { padding: 20px 16px; }
`

export const HeaderIconWrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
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

export const PageSubtitle = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  color: ${({ theme }) => theme.secondary};
  line-height: 18px;
  margin: 0;
`

// ─── Content Section ─────────────────────────────────────────────────────────

export const ContentSection = styled.div`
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

// ─── Session List ─────────────────────────────────────────────────────────────

export const SessionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-bottom: 40px;

  ${({ theme }) => theme.media.md} { gap: 16px; }
`

export const SessionCard = styled.div`
  background: #ffffff;
  border-radius: 10px;
  outline: 1px solid ${({ theme }) => theme.primary};
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.15s;
  position: relative;

  &:hover {
    box-shadow: 0 4px 16px rgba(249, 168, 37, 0.15);
    transform: translateY(-1px);
  }

  &:active { transform: translateY(0); }
`

export const SessionCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`

export const SessionDate = styled.h3`
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.lg};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  color: ${({ theme }) => theme.secondary};
  line-height: 24px;
  margin: 0;
`

export const CardActions = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
  flex-shrink: 0;
`

export const IconBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  border: 1px solid ${({ $danger, theme }) => $danger ? theme.danger : theme.primary};
  background: transparent;
  color: ${({ $danger, theme }) => $danger ? theme.danger : theme.primary};
  cursor: pointer;
  transition: background 0.2s;
  flex-shrink: 0;

  &:hover {
    background: ${({ $danger, theme }) => $danger ? theme.dangerLight : theme.primaryLight};
  }
`

// ─── Session Stats ────────────────────────────────────────────────────────────

export const StatsDivider = styled.div`
  border-top: 1px solid ${({ theme }) => theme.primary};
  padding-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 0;
`

export const TotalRow = styled.div`
  padding: 5px 0;
`

export const TotalText = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size['3xl']};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.secondary};
  line-height: 36px;
  margin: 0;

  ${({ theme }) => theme.media.sm} {
    font-size: ${({ theme }) => theme.typography.size.xl};
  }
`

export const BreakdownList = styled.div`
  display: flex;
  width: 100%;
  justify-content: space-around;
`

export const BreakdownItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 2px 0;
`

export const BreakdownText = styled.p`
  flex: 1;
  text-align: center;
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  color: #000000;
  line-height: 21px;
  margin: 0;
`

// ─── Loading ──────────────────────────────────────────────────────────────────

export const LoadingText = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: ${({ theme }) => theme.textSecondary};
  text-align: center;
  padding: 40px 20px;
`