import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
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
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        roadmap: {
          amber: "hsl(var(--roadmap-amber))",
          "amber-foreground": "hsl(var(--roadmap-amber-foreground))",
          blue: "hsl(var(--roadmap-blue))",
          "blue-foreground": "hsl(var(--roadmap-blue-foreground))",
          green: "hsl(var(--roadmap-green))",
          "green-foreground": "hsl(var(--roadmap-green-foreground))",
          purple: "hsl(var(--roadmap-purple))",
          "purple-foreground": "hsl(var(--roadmap-purple-foreground))",
          red: "hsl(var(--roadmap-red))",
          "red-foreground": "hsl(var(--roadmap-red-foreground))",
          pink: "hsl(var(--roadmap-pink))",
          "pink-foreground": "hsl(var(--roadmap-pink-foreground))",
          orange: "hsl(var(--roadmap-orange))",
          "orange-foreground": "hsl(var(--roadmap-orange-foreground))",
          teal: "hsl(var(--roadmap-teal))",
          "teal-foreground": "hsl(var(--roadmap-teal-foreground))",
          indigo: "hsl(var(--roadmap-indigo))",
          "indigo-foreground": "hsl(var(--roadmap-indigo-foreground))",
          cyan: "hsl(var(--roadmap-cyan))",
          "cyan-foreground": "hsl(var(--roadmap-cyan-foreground))",
        },
        timeline: {
          header: "hsl(var(--timeline-header))",
          grid: "hsl(var(--timeline-grid))",
        },
        swimlane: {
          border: "hsl(var(--swimlane-border))",
        },
        header: "hsl(var(--header))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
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
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
