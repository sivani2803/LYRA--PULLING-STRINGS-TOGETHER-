/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Manrope', 'Inter', 'system-ui', 'sans-serif'],
        editorial: ['Playfair Display', 'Georgia', 'serif'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        lyra: {
          forest: '#12372A',
          midnight: '#101C24',
          emerald: '#168C72',
          ivory: '#F8F5EE',
          sand: '#DCCCB5',
          amber: '#F4B942',
          sage: '#A8BBA8',
          critical: '#C73D3D',
          /* Semantic aliases preserving compatibility across modules */
          navy: '#12372A',
          teal: '#168C72',
          'soft-teal': '#DCF3EC',
          bg: '#F8F5EE',
          surface: '#FFFFFF',
          text: '#101C24',
          muted: '#5D6C65',
          warning: '#D98A16',
          success: '#168C72',
          info: '#236B8E',
        },
      },
      borderRadius: {
        lg: '12px',
        xl: '14px',
        '2xl': '16px',
        '3xl': '24px',
        md: '10px',
        sm: '8px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 28, 36, 0.04), 0 4px 14px -4px rgba(18, 55, 42, 0.05)',
        elevated: '0 14px 36px -8px rgba(16, 28, 36, 0.14), 0 4px 12px -2px rgba(18, 55, 42, 0.06)',
        editorial: '0 24px 60px -15px rgba(16, 28, 36, 0.22)',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.65', transform: 'scale(1.06)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'pulse-soft': 'pulse-soft 3s ease-in-out infinite',
        'float-slow': 'float-slow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
