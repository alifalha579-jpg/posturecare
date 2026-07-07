export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans:    ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        display: ["'Sora'", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        primary: { 50:"#eef2ff",100:"#e0e7ff",200:"#c7d2fe",400:"#818cf8",500:"#6366f1",600:"#4f46e5",700:"#4338ca",900:"#1e1b4b" },
        accent:  { 400:"#2dd4bf",500:"#14b8a6",600:"#0d9488" },
        surface: { bg:"#f0f4ff",base:"#ffffff",card:"#ffffff",elevated:"#f8faff" },
      },
      screens: { xs: "375px" },
    },
  },
  plugins: [],
};
