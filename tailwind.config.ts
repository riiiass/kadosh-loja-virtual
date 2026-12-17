import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#080808",
        gold: "#C9A15A",
        bone: "#F5F1E8",
        bronze: "#8C7655",
        // painel administrativo: tokens trocam entre claro e escuro (ver globals.css, .admin)
        adm: {
          bg: "rgb(var(--adm-bg) / <alpha-value>)",
          surface: "rgb(var(--adm-surface) / <alpha-value>)",
          surface2: "rgb(var(--adm-surface2) / <alpha-value>)",
          text: "rgb(var(--adm-text) / <alpha-value>)",
          muted: "rgb(var(--adm-muted) / <alpha-value>)",
          line: "rgb(var(--adm-line) / <alpha-value>)",
          series: "rgb(var(--adm-series) / <alpha-value>)",
          sidefrom: "rgb(var(--adm-side-from) / <alpha-value>)",
          sideto: "rgb(var(--adm-side-to) / <alpha-value>)",
        },
      },
      boxShadow: { adm: "0 10px 30px -14px rgb(var(--adm-shadow) / 0.28)" },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: { DEFAULT: "2px", md: "3px", lg: "4px" },
    },
  },
  plugins: [],
} satisfies Config;
