// src/context/ThemeContext.jsx
import { createContext, useContext, useState } from 'react'
import { ThemeProvider } from 'styled-components'
import { themes, defaultTheme } from '../themes/themes'
import GlobalStyle from '../themes/GlobalStyle'

const ThemeContext = createContext()

export function AppThemeProvider({ children }) {
    const [themeName, setThemeName] = useState(
        () => localStorage.getItem('app-theme') || defaultTheme
    )

    const switchTheme = (name) => {
        if (themes[name]) {
            setThemeName(name)
            localStorage.setItem('app-theme', name)
        }
    }

    return (
        <ThemeContext.Provider value={{ themeName, switchTheme, themes }}>
            <ThemeProvider theme={themes[themeName]}>
                <GlobalStyle />
                {children}
            </ThemeProvider>
        </ThemeContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppTheme() {
    return useContext(ThemeContext)
}