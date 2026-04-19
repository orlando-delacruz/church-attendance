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

  /* Mobile base */
  html {
    font-size: 16px;

    ${({ theme }) => theme.media.sm} {
      font-size: 15px;
    }

    ${({ theme }) => theme.media.xs} {
      font-size: 14px;
    }
  }
`

export default GlobalStyle