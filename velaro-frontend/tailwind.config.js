export default {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    darkMode: 'class',

    theme: {
        extend: {
            colors: {
                primary: "var(--bg-primary)",
                secondary: "var(--bg-secondary)",
                tertiary: "var(--bg-tertiary)",
                textPrimary: "var(--text-primary)",
                textSecondary: "var(--text-secondary)",
                textMuted: "var(--text-muted)",
                borderColor: "var(--border-color)",
                borderHover: "var(--border-hover)",
                accentGold: "var(--accent-gold)",
                accentHover: "var(--accent-hover)",
                white: "#ffffff",
                black: "#000000",
            },

            fontFamily: {
                body: ["Be Vietnam Pro", "sans-serif"],
                luxury: ['"Playfair Display"', 'serif'],
                display: ["Libre Caslon Text", "serif"],
            },

            spacing: {
                'gutter': '24px',
                'container': '1440px',
            },
        },
    },
}