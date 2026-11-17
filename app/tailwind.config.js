/** @type {import('tailwindcss').Config} */

module.exports = {
    content: ["./src/**/*.{js,ts,jsx,tsx,mdx,css}"],
    darkMode: true,
    theme: {
        extend: {
            colors: {
                "blue-primary": "#357BF6",
                "blue-secondary": "#40A8F7",
                "blue-deep": "#0c0d1c",
                pastel: {
                    blue: {
                        DEFAULT: "#a8c7fa",
                        foreground: "#1a365d",
                    },
                    purple: {
                        DEFAULT: "#d0a8fa",
                        foreground: "#322659",
                    },
                    green: {
                        DEFAULT: "#a8fad0",
                        foreground: "#1c4532",
                    },
                    amber: {
                        DEFAULT: "#fad0a8",
                        foreground: "#652b19",
                    },
                    pink: {
                        DEFAULT: "#faa8d0",
                        foreground: "#521b41",
                    },
                    cyan: {
                        DEFAULT: "#a8faed",
                        foreground: "#155e75",
                    },
                },
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                warning: {
                    DEFAULT: "hsl(var(--warning))",
                    foreground: "hsl(var(--warning-foreground))",
                },
                success: {
                    DEFAULT: "hsl(var(--success))",
                    foreground: "hsl(var(--success-foreground))",
                },
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                chart: {
                    1: "hsl(var(--chart-1))",
                    2: "hsl(var(--chart-2))",
                    3: "hsl(var(--chart-3))",
                    4: "hsl(var(--chart-4))",
                    5: "hsl(var(--chart-5))",
                },
            },
            screens: {
                "chakra-lg": "992px", // To maintain Chakra UI breakpoints. Should be replaced with tailwind breakpoints.
                "chakra-2xl": "1536px", // To maintain Chakra UI breakpoints. Should be replaced with tailwind breakpoints.
                "2xl": "1500px",
                xlLg: "1441px",
            },
            maxWidth: {
                "8xl": "92rem",
                "9xl": "102rem",
            },
            backgroundImage: {
                gradient:
                    "linear-gradient(60deg, #f79533, #f37055, #ef4e7b, #a166ab, #5073b8, #1098ad, #07b39b, #6fba82)",
            },
            animation: {
                opacity: "opacity 0.25s ease-in-out",
                appearFromRight: "appearFromRight 300ms ease-in-out",
                wiggle: "wiggle 1.5s ease-in-out infinite",
                popup: "popup 0.25s ease-in-out",
                shimmer: "shimmer 3s ease-out infinite alternate",
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
                glow: "glow 4s infinite ease-in-out",
            },
            keyframes: {
                glow: {
                    "0%, 100%": {
                        boxShadow:
                            "0 25px 60px rgba(0, 0, 0, 0.95), 0 0 0 1px rgba(255, 255, 255, 0.1), 0 0 15px rgba(255, 255, 255, 0.03)",
                    },
                    "50%": {
                        boxShadow:
                            "0 25px 60px rgba(0, 0, 0, 0.95), 0 0 0 1px rgba(255, 255, 255, 0.15), 0 0 20px rgba(255, 255, 255, 0.05)",
                    },
                },
                opacity: {
                    "0%": {
                        opacity: 0,
                    },
                    "100%": {
                        opacity: 1,
                    },
                },
                appearFromRight: {
                    "0%": {
                        opacity: 0.3,
                        transform: "translate(15%, 0px);",
                    },
                    "100%": {
                        opacity: 1,
                        transform: "translate(0);",
                    },
                },
                wiggle: {
                    "0%, 20%, 80%, 100%": {
                        transform: "rotate(0deg)",
                    },
                    "30%, 60%": {
                        transform: "rotate(-2deg)",
                    },
                    "40%, 70%": {
                        transform: "rotate(2deg)",
                    },
                    "45%": {
                        transform: "rotate(-4deg)",
                    },
                    "55%": {
                        transform: "rotate(4deg)",
                    },
                },
                popup: {
                    "0%": {
                        transform: "scale(0.8)",
                        opacity: 0.8,
                    },
                    "50%": {
                        transform: "scale(1.1)",
                        opacity: 1,
                    },
                    "100%": {
                        transform: "scale(1)",
                        opacity: 1,
                    },
                },
                shimmer: {
                    "0%": {
                        backgroundPosition: "0 50%",
                    },
                    "50%": {
                        backgroundPosition: "100% 50%",
                    },
                    "100%": {
                        backgroundPosition: "0% 50%",
                    },
                },
                "accordion-down": {
                    from: {
                        height: "0",
                    },
                    to: {
                        height: "var(--radix-accordion-content-height)",
                    },
                },
                "accordion-up": {
                    from: {
                        height: "var(--radix-accordion-content-height)",
                    },
                    to: {
                        height: "0",
                    },
                },
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
};
