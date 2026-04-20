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
    fontHeading: `'Poppins', sans-serif`,
    fontBody: `'Inter', sans-serif`,

    size: {
        xs: '11px',
        sm: '13px',
        base: '14px',
        md: '15px',
        lg: '16px',
        xl: '18px',
        '2xl': '20px',
        '3xl': '24px',
        '4xl': '28px',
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

        // Brand colors
        primary: '#F9A825',
        primaryHover: '#B8870D',
        primaryLight: '#F3D98B',
        primaryBorder: '#F9A825',
        secondary: '#0C3C26',
        secondaryHover: '#0a2e1e',
        secondaryLight: '#d1e8dc',

        // Surfaces
        background: '#f9fafb',
        surface: '#ffffff',
        surfaceHover: '#f5f5f0',

        // Borders
        border: '#e5e7eb',
        borderInput: '#d1d5db',
        borderCancel: '#ef4444',

        // Text
        textPrimary: '#1a1a2e',
        textSecondary: '#6b7280',
        textMuted: '#9ca3af',
        textOnPrimary: '#ffffff',

        // Status
        danger: '#ef4444',
        dangerLight: '#fee2e2',
        success: '#10b981',
        successLight: '#d1fae5',
        warning: '#f59e0b',
        warningLight: '#fef3c7',

        // Misc
        shadow: '0 2px 8px rgba(0,0,0,0.06)',
        shadowMd: '0 4px 16px rgba(0,0,0,0.10)',
        radius: {
            sm: '6px',
            md: '8px',
            lg: '12px',
            xl: '16px',
            full: '9999px',
        },

        typography,
        media,
        breakpoints,
    },
}

export const defaultTheme = 'gold'