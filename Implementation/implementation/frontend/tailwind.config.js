/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        page: '#F5F7FA',
        surface: '#FFFFFF',
        brand: {
          dark: '#111827',
          blue: '#007AFF',
          cyan: '#00D4FF',
          violet: '#7C3AED',
          pink: '#FF3366',
          emerald: '#10B981',
          amber: '#F59E0B',
          muted: '#64748B',
          subtle: '#94A3B8',
          border: '#EBF0F5'
        }
      },
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
        display: ['"Bebas Neue"', 'sans-serif'],
      },
      boxShadow: {
        'soft-card': '0 8px 30px rgba(0, 0, 0, 0.035), 0 2px 8px rgba(0, 0, 0, 0.02)',
        'soft-card-hover': '0 16px 40px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.03)',
        'pill': '0 4px 14px rgba(17, 24, 39, 0.15)',
        'glow-cyan': '0 0 30px rgba(0, 212, 255, 0.25)',
        'glow-pulse': '0 0 25px rgba(255, 51, 102, 0.35)',
      },
      borderRadius: {
        '2.5xl': '20px',
        '3xl': '24px',
        '4xl': '32px'
      }
    },
  },
  plugins: [],
}
