// src/themes/GlobalStyle.js
import { createGlobalStyle } from 'styled-components'

const GlobalStyle = createGlobalStyle`
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: ${({ theme }) => theme.typography.fontBody};
    font-size: ${({ theme }) => theme.typography.size.base};
    font-weight: ${({ theme }) => theme.typography.weight.regular};
    line-height: ${({ theme }) => theme.typography.lineHeight.normal};
    background-color: ${({ theme }) => theme.background};
    color: ${({ theme }) => theme.textPrimary};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: ${({ theme }) => theme.typography.fontHeading};
    font-weight: ${({ theme }) => theme.typography.weight.bold};
    line-height: ${({ theme }) => theme.typography.lineHeight.tight};
    color: ${({ theme }) => theme.textPrimary};
  }

  h1 { font-size: ${({ theme }) => theme.typography.size['4xl']}; }
  h2 { font-size: ${({ theme }) => theme.typography.size['3xl']}; }
  h3 { font-size: ${({ theme }) => theme.typography.size['2xl']}; }
  h4 { font-size: ${({ theme }) => theme.typography.size.xl}; }
  h5 { font-size: ${({ theme }) => theme.typography.size.lg}; }
  h6 { font-size: ${({ theme }) => theme.typography.size.md}; }

  p {
    font-family: ${({ theme }) => theme.typography.fontBody};
    line-height: ${({ theme }) => theme.typography.lineHeight.normal};
  }

  input, select, textarea, button {
    font-family: ${({ theme }) => theme.typography.fontBody};
    font-size: ${({ theme }) => theme.typography.size.base};
  }

  a {
    color: ${({ theme }) => theme.primary};
    text-decoration: none;
  }

  img {
    max-width: 100%;
    display: block;
  }

  body {
    font-variant-numeric: tabular-nums;
  }

  :focus-visible {
    outline: 3px solid ${({ theme }) => theme.accent};
    outline-offset: 2px;
  }

  /* Popups (sweetalert2) */
  .swal2-popup {
    border-radius: 26px;
    font-family: ${({ theme }) => theme.typography.fontBody};
    color: ${({ theme }) => theme.textPrimary};
  }

  .swal2-title {
    font-size: 24px;
    font-weight: 800;
  }

  .swal2-actions button {
    min-height: 48px;
    min-width: 128px;
    border-radius: 16px;
    font-size: 17px;
    font-weight: 700;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`

export default GlobalStyle