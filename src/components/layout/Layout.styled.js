// src/components/Layout/Layout.styled.js
import styled, { keyframes } from 'styled-components'

/* ─── Animations ─────────────────────────────────────────── */
const fadeIn = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`

/* ─── Root Wrapper ───────────────────────────────────────── */
export const Wrapper = styled.div`
  min-height: 100vh;
  background-color: #f9fafb;
  display: flex;
  flex-direction: column;

  @media (min-width: 768px) {
    flex-direction: row;
  }
`

/* ─── Top Header (mobile only) ───────────────────────────── */
export const TopBar = styled.header`
  align-self: stretch;
  padding: 10px 20px;
  background: #ffffff;
  box-shadow: 1px 1px 10px rgba(0, 0, 0, 0.25);
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: fixed;
  width: 100%;
  top: 0;
  left: 0;
  z-index: 49;

  @media (min-width: 768px) {
    display: none;
  }
`

export const BrandGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`

export const LogoImg = styled.img`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
`

export const BrandText = styled.div`
  display: flex;
  flex-direction: column;
`

export const AppTitle = styled.span`
  font-family: 'Figtree', system-ui, sans-serif;
  font-size: 14px;
  font-weight: 600;
  line-height: 21px;
  color: #000000;
`

export const AppSubtitle = styled.span`
  font-family: 'Figtree', system-ui, sans-serif;
  font-size: 10px;
  font-weight: 400;
  line-height: 15px;
  color: #000000;
`

export const MenuButton = styled.button`
  width: 24px;
  height: 24px;
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;

  &:focus-visible {
    outline: 2px solid #f9a825;
    border-radius: 4px;
  }
`

/* ─── Mobile Drawer Overlay ──────────────────────────────── */
export const Overlay = styled.div`
  display: none;

  @media (max-width: 767px) {
    display: ${({ $open }) => ($open ? 'block' : 'none')};
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.35);
    z-index: 40;
    animation: ${fadeIn} 0.2s ease;
  }
`

/* ─── Sidebar ────────────────────────────────────────────── */
export const Sidebar = styled.nav`
  /* Mobile: slide-in drawer */
  @media (max-width: 767px) {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    width: 260px;
    z-index: 50;
    background: #ffffff;
    box-shadow: 4px 0 20px rgba(0, 0, 0, 0.12);
    display: flex;
    flex-direction: column;
    transform: ${({ $open }) => ($open ? 'translateX(0)' : 'translateX(-100%)')};
    transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  }

  /* Desktop: persistent sidebar */
  @media (min-width: 768px) {
    position: sticky;
    top: 0;
    height: 100vh;
    width: 240px;
    flex-shrink: 0;
    background: #ffffff;
    box-shadow: 1px 0 10px rgba(0, 0, 0, 0.08);
    display: flex;
    flex-direction: column;
  }
`

export const SidebarHeader = styled.div`
  padding: 20px 20px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid #f3f4f6;
`

export const SidebarLogo = styled.img`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
`

export const SidebarBrandText = styled.div`
  display: flex;
  flex-direction: column;
`

export const SidebarTitle = styled.span`
  font-family: 'Figtree', system-ui, sans-serif;
  font-size: 13px;
  font-weight: 600;
  line-height: 19px;
  color: #000000;
`

export const SidebarSubtitle = styled.span`
  font-family: 'Figtree', system-ui, sans-serif;
  font-size: 9px;
  font-weight: 400;
  line-height: 14px;
  color: #6b7280;
`

export const NavList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
`

export const NavItem = styled.li``

export const NavLink = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: none;
  background: ${({ $active }) => ($active ? '#FFF8E1' : 'transparent')};
  border-radius: 8px;
  cursor: pointer;
  font-family: 'Figtree', system-ui, sans-serif;
  font-size: 13px;
  font-weight: ${({ $active }) => ($active ? 600 : 400)};
  color: ${({ $active }) => ($active ? '#F9A825' : '#374151')};
  text-align: left;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover {
    background: #fff8e1;
    color: #f9a825;
  }

  &:focus-visible {
    outline: 2px solid #f9a825;
    outline-offset: 2px;
  }
`

export const SidebarFooter = styled.div`
  padding: 16px 12px;
  border-top: 1px solid #f3f4f6;
`

export const LogoutButton = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  font-family: 'Figtree', system-ui, sans-serif;
  font-size: 13px;
  font-weight: 400;
  color: #ef4444;
  text-align: left;
  transition: background 0.15s ease;

  &:hover {
    background: #fee2e2;
  }
`

/* ─── Main Content ───────────────────────────────────────── */
export const Content = styled.main`
  flex: 1;
  padding: 20px;
  padding-top: 80px;

  @media (min-width: 768px) {
    padding: 28px 32px;
  }
`