import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // SEDA brand palette (design.json), kept under the existing `dbc`
        // names so every page picks it up. Green and blue come from the logo;
        // the dark end of the green scale is SEDA's slate/navy for headings and
        // dark bands, "earth" is the cool neutral surfaces, and "gold" (the old
        // accent) is now the logo green.
        // Hero / header palette from the 2026 mockups.
        seda: {
          deep: "#063B2B",
          ink: "#04271D",
          lime: "#8FEA20",
          green: "#19A65A",
          sky: "#13A8E0",
        },
        // Site palette built on the four brand colours:
        // #063B2B deep green · #8FEA20 lime · #19A65A green · #13A8E0 sky.
        // Kept under the existing `dbc` names so every page picks it up.
        dbc: {
          green: {
            50: "#F2F8F4", // surface
            100: "#DDF0E4",
            200: "#B8E2C8",
            300: "#86CFA3",
            400: "#4FBB7D",
            500: "#19A65A", // brand green
            600: "#19A65A",
            700: "#147F47", // green text / white-text buttons (AA on white)
            800: "#0D5E3C",
            900: "#0A4A36",
            950: "#063B2B", // brand deep green: headings, dark bands
          },
          blue: {
            50: "#E6F6FC",
            500: "#13A8E0", // brand sky
            700: "#0B7AA6",
          },
          earth: {
            50: "#EEF6F1", // surface
            100: "#E3EFE7",
            200: "#C6DCCE",
            300: "#A3C2AE",
            400: "#7FA18C",
            500: "#5E7F6B",
            600: "#43614F",
            700: "#2F4D3D",
            800: "#0A4A36",
            900: "#063B2B",
          },
          // Accent (CTA fills, highlights): brand lime.
          gold: {
            300: "#B5F26A",
            400: "#A4F046",
            500: "#8FEA20",
            600: "#19A65A",
            700: "#147F47",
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
        // Inter for body text, Manrope for headings (design.json). Headings use
        // the existing `font-serif` class, which now maps to Manrope.
        sans: ["var(--font-sans)", "Inter", "Arial", "sans-serif"],
        serif: ["var(--font-display)", "Manrope", "Arial", "sans-serif"],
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
