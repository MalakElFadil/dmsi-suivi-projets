/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // ---- Fond & surfaces (thème sombre style Jira) ----
        canvas: '#0A1424',       // fond de page (le plus sombre)
        surface: '#0F1D33',      // cartes, tableaux, formulaires
        'surface-raised': '#152540', // hover / éléments surélevés
        'surface-sunken': '#081020',  // pistes de progression, inputs

        // ---- Navy (identité DMSI / ministères marocains) ----
        navy: {
          50: '#EAF0FB',
          100: '#CBDAF0',
          200: '#9EBBE0',
          300: '#6C97CC',
          400: '#3E6FAE',
          500: '#254E85',
          600: '#1B3B69',
          700: '#152D51',
          800: '#0F2140',
          900: '#0B2A4A', // navy institutionnelle (token existant)
          950: '#081627',
        },

        // ---- Gold (accent, actions primaires, focus) ----
        gold: {
          50: '#FCF6E4',
          100: '#F7E7B8',
          200: '#EFD182',
          300: '#DDBB4F',
          400: '#C9A227', // token existant
          500: '#B08D1F',
          600: '#8C6F18',
        },

        // ---- Bordures / texte sur fond sombre ----
        line: {
          DEFAULT: '#22335A',
          soft: '#182746',
        },
        ink: {
          primary: '#E8EDF7',
          secondary: '#9AAAC7',
          muted: '#64769A',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 1px 2px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.03)',
      },
      borderRadius: {
        DEFAULT: '4px',
      },
    },
  },
  plugins: [],
};
