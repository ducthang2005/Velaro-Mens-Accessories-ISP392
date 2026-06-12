export default {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx,ts,tsx}",
    ],

    theme: {
        extend: {
            colors: {
                surface: "#fcf9f8",
                primary: "#000000",
                secondary: "#775a19",
                outline: "#7e7576",
                "on-surface": "#1c1b1b",
            },

            fontFamily: {
                body: ["Be Vietnam Pro"],
                display: ["Libre Caslon Text"],
            },
        },
    },
}