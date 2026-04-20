// src/pages/MemberPage.styled.js
import styled from "styled-components";

// ─── Layout ──────────────────────────────────────────────────────────────────

export const PageWrapper = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #f8f9fa;
  font-family: ${({ theme }) => theme.typography.fontBody};
`;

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
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.7;
  }
`;

export const BackIconWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: ${({ theme }) => theme.primary};
  border-radius: 9999px;
  flex-shrink: 0;
`;

// ─── Page Header ─────────────────────────────────────────────────────────────

export const PageHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 25px 0;

  ${({ theme }) => theme.media.md} {
    padding: 20px 16px;
  }
`;

export const HeaderText = styled.div`
  display: flex;
  flex-direction: column;
`;

export const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size["2xl"]};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.secondary};
  margin: 0;

  ${({ theme }) => theme.media.md} {
    font-size: ${({ theme }) => theme.typography.size.xl};
  }
`;

export const PageSubtitle = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  color: ${({ theme }) => theme.secondary};
  margin: 0;
`;

// ─── Search ──────────────────────────────────────────────────────────────────

export const SearchRow = styled.div`
  padding: 0 0 25px;
`;

export const SearchWrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 10px 10px 30px;
  background: #ffffff;
  border-radius: 9999px;
  outline: 1px solid ${({ theme }) => theme.primary};
  box-shadow: 1px 1px 4px rgba(0, 0, 0, 0.25);
`;

export const SearchInput = styled.input`
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  color: ${({ theme }) => theme.textSecondary};
  min-width: 0;

  &::placeholder {
    color: ${({ theme }) => theme.textSecondary};
  }
`;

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

  &:hover {
    background: ${({ theme }) => theme.primaryHover};
  }
`;

// ─── Filter Pills ─────────────────────────────────────────────────────────────

export const FilterRow = styled.div`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 20px 25px;

  ${({ theme }) => theme.media.md} {
    padding: 0 0 25px;
  }
  ${({ theme }) => theme.media.sm} {
    gap: 6px;
  }
`;

export const FilterButton = styled.button`
  padding: 10px 20px;
  border-radius: 9999px;
  border: 1px solid ${({ theme }) => theme.primary};
  background: ${({ $active, theme }) =>
    $active ? theme.primary : "transparent"};
  color: ${({ $active, theme }) => ($active ? "#ffffff" : theme.primary)};
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;
  white-space: nowrap;

  &:hover {
    background: ${({ theme }) => theme.primary};
    color: #ffffff;
  }

  ${({ theme }) => theme.media.sm} {
    padding: 8px 14px;
  }
`;

// ─── Members Section ─────────────────────────────────────────────────────────

export const MembersSection = styled.div`
  flex: 1;
  padding: 25px 20px;
  background: #f8f9fa;
  display: flex;
  flex-direction: column;
  gap: 24px;

  ${({ theme }) => theme.media.md} {
    padding: 20px 16px;
    gap: 16px;
  }
`;

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 0 0 35px;
`;

export const SectionTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 25px 0;
`;

export const SectionTitle = styled.h2`
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.lg};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  color: ${({ theme }) => theme.secondary};
  margin: 0;
`;

export const AddRow = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: nowrap;

  ${({ theme }) => theme.media.sm} {
    width: 100%;
  }
`;

export const AddButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 20px;
  background: #22c55e;
  color: #ffffff;
  border: none;
  border-radius: 9999px;
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.medium};
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.2s,
    transform 0.15s;

  &:hover {
    background: #16a34a;
    transform: translateY(-1px);
  }
  &:active {
    transform: translateY(0);
  }

  ${({ theme }) => theme.media.sm} {
    justify-content: center;
    width: 100%;
  }
`;

// ─── Family Card ─────────────────────────────────────────────────────────────

export const MemberList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-bottom: 40px;

  ${({ theme }) => theme.media.md} {
    gap: 16px;
  }
`;

export const FamilyCard = styled.div`
  background: #ffffff;
  border-radius: 10px;
  outline: 1px solid ${({ theme }) => theme.primary};
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const FamilyCardHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

export const FamilyName = styled.span`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xl["2xl"]};
  font-weight: ${({ theme }) => theme.typography.weight.bold};
  line-height: 21px;
  color: ${({ theme }) => theme.textOnPrimary};
  background-color: ${({ theme }) => theme.primary};
  padding: 5px 10px;
  border-radius: 50px;
  margin: 0;
`;

export const CardActions = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
  flex-shrink: 0;
`;

export const IconBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  border: 1px solid
    ${({ $danger, theme }) => ($danger ? theme.danger : theme.primary)};
  background: transparent;
  color: ${({ $danger, theme }) => ($danger ? theme.danger : theme.primary)};
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;
  flex-shrink: 0;

  &:hover {
    background: ${({ $danger, theme }) =>
      $danger ? theme.dangerLight : theme.primaryLight};
  }
`;

// ─── Member Rows ─────────────────────────────────────────────────────────────

export const MemberDivider = styled.div`
  border-top: 1px solid ${({ theme }) => theme.primary};
  padding-top: 24px;
  display: flex;
  flex-direction: column;
`;

export const MemberItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 5px 0;
`;

export const MemberInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  flex: 1;
  min-width: 0;

  ${({ theme }) => theme.media.sm} {
    gap: 8px;
  }
`;

export const MemberName = styled.span`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: #000000;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const MemberCategory = styled.span`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.xs};
  color: ${({ theme }) => theme.textSecondary};
  white-space: nowrap;
  flex-shrink: 0;
`;

export const MemberActions = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
  flex-shrink: 0;
`;

export const SmallIconBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 5px;
  border: 1px solid
    ${({ $danger, theme }) => ($danger ? theme.danger : theme.primary)};
  background: transparent;
  color: ${({ $danger, theme }) => ($danger ? theme.danger : theme.primary)};
  cursor: pointer;
  transition: background 0.2s;
  flex-shrink: 0;

  &:hover {
    background: ${({ $danger, theme }) =>
      $danger ? theme.dangerLight : theme.primaryLight};
  }
`;

// ─── Modal ───────────────────────────────────────────────────────────────────

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 24px;
`;

export const ModalCard = styled.div`
  background: #ffffff;
  border-radius: ${({ theme }) => theme.radius.xl};
  padding: 24px;
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: ${({ theme }) => theme.shadowMd};

  ${({ theme }) => theme.media.sm} {
    padding: 20px 16px;
  }
`;

export const ModalTitle = styled.h3`
  font-family: ${({ theme }) => theme.typography.fontHeading};
  font-size: ${({ theme }) => theme.typography.size.lg};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  color: ${({ theme }) => theme.secondary};
  margin: 0;
`;

export const ModalInput = styled.input`
  width: 100%;
  padding: 11px 14px;
  border: 1.5px solid ${({ theme }) => theme.borderInput};
  border-radius: ${({ theme }) => theme.radius.md};
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  outline: none;
  color: ${({ theme }) => theme.textPrimary};
  background: #ffffff;
  box-sizing: border-box;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;

  &::placeholder {
    color: ${({ theme }) => theme.textMuted};
  }

  &:focus {
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.primaryLight}55;
  }
`;

// ─── Custom Select wrapper ────────────────────────────────────────────────────
// Wraps the native <select> to allow full custom styling of the chevron arrow

export const SelectWrapper = styled.div`
  position: relative;
  width: 100%;

  /* Custom chevron arrow rendered via pseudo-element */
  &::after {
    content: "";
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%);
    width: 0;
    height: 0;
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 6px solid ${({ theme }) => theme.primary};
    pointer-events: none;
  }
`;

export const ModalSelect = styled.select`
  width: 100%;
  padding: 11px 40px 11px 14px; /* right padding leaves room for the custom arrow */
  border: 1.5px solid ${({ theme }) => theme.borderInput};
  border-radius: ${({ theme }) => theme.radius.md};
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: ${({ theme }) => theme.textPrimary};
  background: #ffffff;
  box-sizing: border-box;
  outline: none;
  cursor: pointer;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;

  /* Hide the native browser arrow on all major browsers */
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;

  &:focus {
    border-color: ${({ theme }) => theme.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.primaryLight}55;
  }

  /* Style the placeholder option */
  option[value=""] {
    color: ${({ theme }) => theme.textMuted};
  }

  option {
    color: ${({ theme }) => theme.textPrimary};
    background: #ffffff;
    padding: 8px 14px;
  }
`;

export const ModalButtons = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 4px;
`;

export const ModalCancel = styled.button`
  flex: 1;
  padding: 11px;
  border: 1.5px solid ${({ theme }) => theme.borderInput};
  background: #ffffff;
  border-radius: ${({ theme }) => theme.radius.md};
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: ${({ theme }) => theme.textSecondary};
  cursor: pointer;
  transition:
    background 0.2s,
    border-color 0.2s;

  &:hover {
    background: #f3f4f6;
    border-color: #9ca3af;
  }
`;

export const ModalConfirm = styled.button`
  flex: 1;
  padding: 11px;
  background: ${({ theme }) => theme.primary};
  color: #ffffff;
  border: none;
  border-radius: ${({ theme }) => theme.radius.md};
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  font-weight: ${({ theme }) => theme.typography.weight.semibold};
  cursor: pointer;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.primaryHover};
  }
  &:disabled {
    background: ${({ theme }) => theme.textMuted};
    cursor: not-allowed;
  }
`;

// ─── Misc ─────────────────────────────────────────────────────────────────────

export const LoadingText = styled.p`
  font-family: ${({ theme }) => theme.typography.fontBody};
  font-size: ${({ theme }) => theme.typography.size.base};
  color: ${({ theme }) => theme.textSecondary};
  text-align: center;
  padding: 40px 20px;
`;
