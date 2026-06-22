export default {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx,ts,tsx}",
    ],

    theme: {
        extend: {
            colors: {
                // Bảng màu hiện tại của bạn
                surface: "#fcf9f8",
                primary: "#000000",
                secondary: "#775a19",
                outline: "#7e7576",
                "on-surface": "#1c1b1b",

                // BỔ SUNG: Các biến thể để thiết kế có chiều sâu hơn
                surfaceVariant: {
                    DEFAULT: "#f2efee", // Dùng cho background phụ hoặc hover
                    dark: "#e8e5e4",    // Dùng cho border hoặc input field
                },
                outlineVariant: {
                    light: "#c4bebf",   // Dùng cho các đường viền mảnh (hairline)
                    DEFAULT: "#7e7576",
                },
                // Thêm màu trắng và đen an toàn
                white: "#ffffff",
                black: "#000000",
            },

            fontFamily: {
                body: ["Be Vietnam Pro", "sans-serif"],
                luxury: ['"Playfair Display"', 'serif'],
                display: ["Libre Caslon Text", "serif"],
            },

            // Thêm các khoảng cách (spacing) nếu cần thiết cho dự án cao cấp
            spacing: {
                'gutter': '24px',
                'container': '1440px',
            },
        },
    },
}