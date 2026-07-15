/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#2563EB',
          secondary: '#10B981',
          accent: '#F59E0B',
          success: '#22C55E',
          danger: '#EF4444',
          bgLight: '#F8FAFC',
          bgDark: '#0F172A',
          cardLight: '#FFFFFF',
          cardDark: '#1E293B',
          textLightPrimary: '#111827',
          textLightSecondary: '#6B7280',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'glow-primary': '0 0 20px rgba(37, 99, 235, 0.25)',
        'glow-secondary': '0 0 20px rgba(16, 185, 129, 0.25)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.2)',
      }
    },
  },
  plugins: [],
}
