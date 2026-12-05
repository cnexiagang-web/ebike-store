import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sf: {
          bg: "rgb(var(--sf-bg-rgb) / <alpha-value>)",
          surface: "rgb(var(--sf-surface-rgb) / <alpha-value>)",
          "surface-alt": "rgb(var(--sf-surface-alt-rgb) / <alpha-value>)",
          primary: "rgb(var(--sf-primary-rgb) / <alpha-value>)",
          "primary-hover": "rgb(var(--sf-primary-hover-rgb) / <alpha-value>)",
          accent: "rgb(var(--sf-accent-rgb) / <alpha-value>)",
          "accent-hover": "rgb(var(--sf-accent-hover-rgb) / <alpha-value>)",
          "accent-text": "rgb(var(--sf-accent-text-rgb) / <alpha-value>)",
          "hero-cta": "rgb(var(--sf-hero-cta-rgb) / <alpha-value>)",
          "accent-on-dark": "rgb(var(--sf-accent-on-dark-rgb) / <alpha-value>)",
          secondary: "rgb(var(--sf-secondary-rgb) / <alpha-value>)",
          "secondary-soft": "rgb(var(--sf-secondary-soft-rgb) / <alpha-value>)",
          ink: "rgb(var(--sf-text-rgb) / <alpha-value>)",
          muted: "rgb(var(--sf-text-muted-rgb) / <alpha-value>)",
          "on-dark-muted": "rgb(var(--sf-text-on-dark-muted-rgb) / <alpha-value>)",
          border: "rgb(var(--sf-border-rgb) / <alpha-value>)",
          "border-input": "rgb(var(--sf-border-input-rgb) / <alpha-value>)",
          "sale-bg": "rgb(var(--sf-sale-bg-rgb) / <alpha-value>)",
          "sale-text": "rgb(var(--sf-sale-text-rgb) / <alpha-value>)",
        },
      },
    },
  },
  plugins: [],
};

export default config;
