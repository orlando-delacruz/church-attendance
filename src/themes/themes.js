// src/themes/themes.js

export const breakpoints = {
    xs: '320px',
    sm: '480px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
}


export const media = {
    xs: `@media (max-width: 320px)`,
    sm: `@media (max-width: 480px)`,
    md: `@media (max-width: 768px)`,
    lg: `@media (max-width: 1024px)`,
    xl: `@media (max-width: 1280px)`,
}

export const typography = {
    fontHeading: `'Figtree', system-ui, sans-serif`,
    fontBody: `'Figtree', system-ui, sans-serif`,

    size: {
        xs: '13px',
        sm: '14px',
        base: '16px',
        md: '17px',
        lg: '18px',
        xl: '20px',
        '2xl': '22px',
        '3xl': '26px',
        '4xl': '30px',
    },

    weight: {
        regular: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
    },

    lineHeight: {
        tight: '1.2',
        normal: '1.5',
        relaxed: '1.75',
    },
}

export const themes = {
    gold: {
        name: 'Gold',

        // Brand colors: deep green leads, gold marks "present" and the main action.
        primary: '#004B3C',
        primaryHover: '#00362B',
        primaryLight: '#D3E9E0',
        primaryBorder: '#9DB3AA',
        secondary: '#004B3C',
        secondaryHover: '#00362B',
        secondaryLight: '#D3E9E0',
        accent: '#F9A825', // never put white text on this
        accentSoft: '#FFF3D9',
        accentInk: '#7A4B00',

        // Surfaces
        background: '#F4F7F5',
        surface: '#ffffff',
        surfaceHover: '#EDF3F0',

        // Borders
        border: '#DAE4DF',
        borderInput: '#8FA39B', // 3:1 against white
        borderCancel: '#B3261E',

        // Text (all at least 4.5:1 on the page and on white)
        textPrimary: '#10231D',
        textSecondary: '#4F625B',
        textMuted: '#5F716A',
        textOnPrimary: '#ffffff',
        textOnAccent: '#10231D',

        // Status
        danger: '#B3261E',
        dangerLight: '#FBE9E7',
        success: '#10b981',
        successLight: '#d1fae5',
        warning: '#f59e0b',
        warningLight: '#fef3c7',

        // Misc
        shadow: '0 2px 14px rgba(0,60,46,0.06)',
        shadowMd: '0 8px 28px rgba(0,60,46,0.14)',
        radius: {
            sm: '8px',
            md: '14px',
            lg: '18px',
            xl: '22px',
            full: '9999px',
        },

        typography,
        media,
        breakpoints,
    },
}

export const defaultTheme = 'gold'