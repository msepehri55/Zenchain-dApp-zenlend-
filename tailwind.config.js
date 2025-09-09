/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        zenBg: "#0b0d10",
        zenPanel: "#12151a",
        zenText: "#dbe5e8",
        zenMuted: "#9aa5aa",
        zenBorder: "#1f232b",
        zenAccent: "#0be370",
        zenAccent2: "#e4f556"
      },
      boxShadow: {
        zen: "0 8px 28px rgba(11,227,112,0.08)"
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', 'Inter', 'Segoe UI', 'Helvetica', 'Arial', 'Apple Color Emoji', 'Segoe UI Emoji']
      }
    }
  },
  plugins: []
}