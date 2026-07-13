/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
    theme: {
        extend: {
            colors: {
                ink: {
                    900: "#0F1C3F",
                    700: "#1E2F5C",
                    500: "#2E4374",
                    100: "#E7E9F0",
                },
                amber: {
                    600: "#C98A1F",
                    500: "#E8A93A",
                    100: "#FCEFD8",
                },
                verified: {
                    600: "#1E8E6E",
                    100: "#DFF4EC",
                },
                urgent: {
                    500: "#D9534F",
                    100: "#FBE7E6",
                },
                cork: {
                    700: "#7A5432",
                },
                paper: {
                    0: "#FAF9F6",
                    100: "#F1EFEA",
                },
                slate: {
                    600: "#5B6478",
                    900: "#1A1D26",
                },
            },
            fontFamily: {
                heading: ["Fraunces", "Georgia", "serif"],
                body: ["Inter", "system-ui", "sans-serif"],
                mono: ["Space Mono", "Courier New", "monospace"],
            },
            borderRadius: {
                lg: "0.75rem",
                md: "0.5rem",
            },
            boxShadow: {
                card: "0 1px 3px rgba(122, 84, 50, 0.08), 0 4px 12px rgba(15, 28, 63, 0.06)",
                "card-hover":
                    "0 2px 6px rgba(122, 84, 50, 0.12), 0 8px 24px rgba(15, 28, 63, 0.08)",
                stamp: "0 0 0 2px rgba(30, 142, 110, 0.15)",
            },
            animation: {
                "stamp-down": "stampDown 250ms ease-out forwards",
                "card-drop": "cardDrop 400ms ease-out forwards",
                "fade-in": "fadeIn 300ms ease-out forwards",
            },
            keyframes: {
                stampDown: {
                    "0%": {
                        transform: "scale(1.4) rotate(-8deg)",
                        opacity: "0",
                    },
                    "60%": {
                        transform: "scale(0.95) rotate(1deg)",
                        opacity: "1",
                    },
                    "100%": {
                        transform: "scale(1) rotate(-3deg)",
                        opacity: "1",
                    },
                },
                cardDrop: {
                    "0%": {
                        transform: "translateY(-20px) rotate(var(--card-rotation, 0deg))",
                        opacity: "0",
                    },
                    "100%": {
                        transform: "translateY(0) rotate(var(--card-rotation, 0deg))",
                        opacity: "1",
                    },
                },
                fadeIn: {
                    "0%": { opacity: "0" },
                    "100%": { opacity: "1" },
                },
            },
        },
    },
    plugins: [],
};