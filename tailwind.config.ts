import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/app/**/*.{ts,tsx}",
        "./src/components/**/*.{ts,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                maroon: "#800000",
                amber: "#f87309",
                cream: "#eaddbb",
                "maroon-dark": "#5c0000",
                "maroon-light": "#a81a1a",
                "amber-dark": "#c95e00",
                "amber-light": "#ffa04d",
                "cream-dark": "#d9c99a",
                "cream-light": "#f5f0e4",
            },
            fontFamily: {
                serif: ["'Playfair Display'", "Georgia", "serif"],
                sans: ["'DM Sans'", "system-ui", "sans-serif"],
            },
            backgroundImage: {
                "maroon-radial": "radial-gradient(ellipse 70% 55% at 30% 50%, #a81a1a 0%, #800000 40%, #5c0000 100%)",
            },
            keyframes: {
                fadeUp: {
                    "0%": { opacity: "0", transform: "translateY(20px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
                fadeIn: {
                    "0%": { opacity: "0" },
                    "100%": { opacity: "1" },
                },
                slideIn: {
                    "0%": { opacity: "0", transform: "translateX(-16px)" },
                    "100%": { opacity: "1", transform: "translateX(0)" },
                },
                spin: {
                    to: { transform: "rotate(360deg)" },
                },
            },
            animation: {
                "fade-up": "fadeUp .7s cubic-bezier(.22,1,.36,1) both",
                "fade-up-1": "fadeUp .7s .1s cubic-bezier(.22,1,.36,1) both",
                "fade-up-2": "fadeUp .7s .2s cubic-bezier(.22,1,.36,1) both",
                "fade-up-3": "fadeUp .7s .3s cubic-bezier(.22,1,.36,1) both",
                "fade-up-4": "fadeUp .7s .4s cubic-bezier(.22,1,.36,1) both",
                "fade-in": "fadeIn .5s ease both",
                "slide-in": "slideIn .5s cubic-bezier(.22,1,.36,1) both",
                "spin-slow": "spin .7s linear infinite",
            },
        },
    },
    plugins: [],
};

export default config;