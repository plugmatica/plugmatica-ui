/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      /*
       * Keep these compatibility aliases aligned with the canonical Plugmatica
       * tokens. Tailwind v4 CSS entrypoints load this file explicitly with
       * @config; the CSS @theme/token declarations remain authoritative.
       */
      fontFamily: {
        sans: ["var(--pm-font-sans)"],
        mono: ["var(--pm-font-mono)"],
      },
      colors: {
        border: "hsl(var(--pm-border) / <alpha-value>)",
        input: "hsl(var(--pm-input) / <alpha-value>)",
        ring: "hsl(var(--pm-ring) / <alpha-value>)",
        background: "hsl(var(--pm-background) / <alpha-value>)",
        foreground: "hsl(var(--pm-foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--pm-primary) / <alpha-value>)",
          foreground: "hsl(var(--pm-primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--pm-secondary) / <alpha-value>)",
          foreground: "hsl(var(--pm-secondary-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--pm-destructive) / <alpha-value>)",
          foreground: "hsl(var(--pm-destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--pm-muted) / <alpha-value>)",
          foreground: "hsl(var(--pm-muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--pm-accent) / <alpha-value>)",
          foreground: "hsl(var(--pm-accent-foreground) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "hsl(var(--pm-popover) / <alpha-value>)",
          foreground: "hsl(var(--pm-popover-foreground) / <alpha-value>)",
        },
        card: {
          DEFAULT: "hsl(var(--pm-card) / <alpha-value>)",
          foreground: "hsl(var(--pm-card-foreground) / <alpha-value>)",
        },
        sidebar: {
          DEFAULT: "hsl(var(--pm-sidebar-background) / <alpha-value>)",
          foreground: "hsl(var(--pm-sidebar-foreground) / <alpha-value>)",
          primary: "hsl(var(--pm-sidebar-primary) / <alpha-value>)",
          "primary-foreground":
            "hsl(var(--pm-sidebar-primary-foreground) / <alpha-value>)",
          accent: "hsl(var(--pm-sidebar-accent) / <alpha-value>)",
          "accent-foreground":
            "hsl(var(--pm-sidebar-accent-foreground) / <alpha-value>)",
          border: "hsl(var(--pm-sidebar-border) / <alpha-value>)",
          ring: "hsl(var(--pm-sidebar-ring) / <alpha-value>)",
        },
      },
      borderRadius: {
        xl: "var(--pm-radius-lg)",
        lg: "var(--pm-radius-md)",
        md: "var(--pm-radius-sm)",
        sm: "var(--pm-radius-xs)",
      },
    },
  },
  // Tailwind v4 provides container-query utilities natively, and Plugmatica
  // ships its animation utilities from src/foundations/css/animations.css.
  // Keep this list empty rather than introducing legacy plugin dependencies.
  plugins: [],
};
