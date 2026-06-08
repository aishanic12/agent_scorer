import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        border: "hsl(var(--border))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",
        destructive: "hsl(var(--destructive))",
        card: "hsl(var(--card))",
      },
      boxShadow: {
        glow: "0 0 50px rgba(68, 191, 255, 0.16)",
        panel: "0 20px 80px rgba(0, 0, 0, 0.34)",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "IBM Plex Mono", "monospace"],
      },
      keyframes: {
        pulseGrid: {
          "0%, 100%": { opacity: "0.22" },
          "50%": { opacity: "0.42" },
        },
      },
      animation: {
        pulseGrid: "pulseGrid 8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
