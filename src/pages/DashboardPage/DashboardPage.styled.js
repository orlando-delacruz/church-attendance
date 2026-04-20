// src/pages/DashboardPage/DashboardPage.styled.js
import styled, { keyframes } from "styled-components";

/* ─── Animations ─────────────────────────────────────────── */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

/* ─── Page Title ─────────────────────────────────────────── */
export const PageTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: 10px;
  align-self: stretch;
  padding: 25px 0;
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size["2xl"]};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  line-height: 30px;
  color: ${({ theme }) => theme.secondary};
  margin: 0;
  animation: ${fadeUp} 0.35s ease both;
`;

/* ─── Summary Section ────────────────────────────────────── */
export const SummarySection = styled.div`
  align-self: stretch;
  padding: 25px 0;
  background: #f8f9fa;
  display: flex;
  flex-direction: column;
  gap: 24px;
  animation: ${fadeUp} 0.4s ease both;
`;
export const LatestDateText = styled.p`
  text-align: start;
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.sm};
  color: ${({ theme }) => theme.textSecondary};
`;
export const SectionHeading = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
`;

export const SectionHeadingText = styled.span`
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.lg};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  line-height: 24px;
  color: ${({ theme }) => theme.secondary};
`;

/* ─── Stat Cards Grid ────────────────────────────────────── */
export const StatCardsWrapper = styled.div`
  align-self: stretch;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;

  ${({ theme }) =>
    theme.media.sm
      .replace("@media", "@media")
      .replace("max-width: 480px", "min-width: 480px")} {
    grid-template-columns: repeat(4, 1fr);
  }

  @media (min-width: 480px) {
    grid-template-columns: repeat(4, 1fr);
  }
`;

export const StatCard = styled.div`
  padding: 16px;
  background: ${({ $gradient }) => $gradient};
  box-shadow: 1px 1px 4px rgba(0, 0, 0, 0.2);
  border-radius: ${({ theme }) => theme.radius.lg};
  outline: 1px rgba(0, 0, 0, 0.1) solid;
  outline-offset: -1px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
`;

export const StatLabel = styled.span`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  line-height: 18px;
  color: ${({ theme }) => theme.textSecondary};
  text-align: center;
`;

export const StatNumber = styled.span`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size["3xl"]};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  line-height: 36px;
  color: ${({ theme }) => theme.textPrimary};
  text-align: center;
`;

/* ─── Take Attendance Button ─────────────────────────────── */
export const TakeAttendanceButton = styled.button`
  padding: 10px 20px;
  background: ${({ theme }) => theme.primary};
  border: 1px solid ${({ theme }) => theme.primaryBorder};
  border-radius: ${({ theme }) => theme.radius.full};
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  line-height: 21px;
  color: ${({ theme }) => theme.textOnPrimary};
  cursor: pointer;
  align-self: center;
  transition:
    background 0.18s ease,
    border-color 0.18s ease;

  &:hover {
    background: ${({ theme }) => theme.primaryHover};
    border-color: ${({ theme }) => theme.primaryHover};
  }
`;

/* ─── Recent Attendance Section ──────────────────────────── */
export const RecentSection = styled.div`
  align-self: stretch;
  padding: 25px 0;
  display: flex;
  flex-direction: column;
  gap: 24px;
  animation: ${fadeUp} 0.45s ease both;
`;

/* ─── Table ──────────────────────────────────────────────── */
export const Table = styled.div`
  align-self: stretch;
  background: ${({ theme }) => theme.surface};
  border-radius: ${({ theme }) => theme.radius.sm};
  outline: 1px #5b5b5b solid;
  outline-offset: -1px;
  overflow: hidden;
  overflow-x: auto;
`;

export const TableRow = styled.div`
  display: flex;
  background: ${({ $striped, theme }) =>
    $striped ? theme.border : "transparent"};
  cursor: ${({ $clickable }) => ($clickable ? "pointer" : "default")};

  &:hover {
    background: ${({ $clickable, theme }) =>
      $clickable ? theme.surfaceHover : undefined};
  }
`;

export const TableCell = styled.div`
  flex: 1 1 0;
  padding: 10px 12px;
  border-left: 1px solid #5b5b5b;
  border-top: 1px solid #5b5b5b;
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ $header, theme }) =>
    $header ? theme.typography.size.lg : theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.regular};
  line-height: ${({ $header }) => ($header ? "24px" : "21px")};
  color: ${({ theme }) => theme.textPrimary};
  text-align: center;
  background: ${({ $header, theme }) =>
    $header ? theme.border : "transparent"};

  &:first-child {
    border-left: none;
  }
`;

/* ─── View All History Button ────────────────────────────── */
export const ViewAllButton = styled.button`
  padding: 10px 20px;
  background: ${({ theme }) => theme.secondary};
  border: none;
  border-radius: ${({ theme }) => theme.radius.full};
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  line-height: 21px;
  color: ${({ theme }) => theme.textOnPrimary};
  cursor: pointer;
  align-self: center;
  transition: background 0.18s ease;

  &:hover {
    background: ${({ theme }) => theme.secondaryHover};
  }
`;

/* ─── Loading / Empty ────────────────────────────────────── */
export const LoadingText = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: ${({ theme }) => theme.textSecondary};
  text-align: center;
  padding: 20px;
`;
