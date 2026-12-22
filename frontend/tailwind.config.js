// Tailwind settings: which files to scan, plus the design colours, fonts, corner radii and no-shadow rule.
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Design tokens (see design/DESIGN.md). Use these names in new code, not raw hex values.
        espresso: "#241510",
        roast: "#3B251C",
        wall: "#4A2F24",
        mocha: "#6B4A3A",
        cocoa: "#5C3F31",
        counter: "#9A6443",
        counterTop: "#C48A5F",
        latte: "#EADFD6",
        line: "#D9C8BB",
        foam: "#F3ECE6",
        amber: "#F5B642",
        link: "#8A4B22",
        right: "#1F6B45",
        wrong: "#A32018",
        white: "#FFFFFF",
      },
      // Source Sans 3 is the body font; Inter is for headings and buttons (see index.css).
      fontFamily: {
        sans: ['"Source Sans 3"', "system-ui", "sans-serif"],
        heading: ["Inter", "system-ui", "sans-serif"],
      },
      // Panels use 10px corners and controls 6px.
      borderRadius: {
        panel: "10px",
        control: "6px",
      },
      // The design has no shadows.
      boxShadow: {
        DEFAULT: "none",
        sm: "none",
        md: "none",
        lg: "none",
        xl: "none",
        "2xl": "none",
      },
    },
  },
  plugins: [],
};