import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // SEDA dashboard palette
        seda: {
          forest: "#063B2B",
          dark: "#03271E",
          pine: "#0B4935",
          lime: "#8FEA20",
          green: "#19A65A",
          off: "#F7F9F6",
          grey: "#E7ECE8",
        },
        // Brand palette (kept under the legacy `dbc` name) — deep forest green + warm earth + gold accent
        dbc: {
          green: {
            50: "#f0f7f2",
            100: "#dcefe4",
            200: "#b9dfca",
            300: "#8cc7a8",
            400: "#5aa983",
            500: "#358c66",
            600: "#267052",
            700: "#1f5a43",
            800: "#1a4837",
            900: "#163c2e",
            950: "#0b211a",
          },
          earth: {
            50: "#faf6f0",
            100: "#f0e7d8",
            200: "#e0cdb0",
            300: "#cdae82",
            400: "#bd8f5c",
            500: "#b27a48",
            600: "#a4683f",
            700: "#885338",
            800: "#704532",
            900: "#5d3a2c",
          },
          gold: {
            300: "#f0d48a",
            400: "#e6bd55",
            500: "#d9a03a",
            600: "#b9852e",
          },
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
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
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};

export default config;
