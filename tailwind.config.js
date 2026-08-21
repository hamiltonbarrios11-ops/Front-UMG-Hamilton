/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#f3f2ff',
          100: '#e6e3ff',
          400: '#8b83c9',
          600: '#4a4374',
          800: '#211c3f',
          900: '#141127',
          950: '#0b0918',
        },
        violet: {
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
        },
        cyan: {
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
        },
        magenta: {
          400: '#e879f9',
          500: '#d946ef',
        },
        amber: {
          400: '#fbbf24',
          500: '#f59e0b',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'mesh-app': 'radial-gradient(at 15% 10%, rgba(217,70,239,0.35) 0px, transparent 55%), radial-gradient(at 85% 15%, rgba(34,211,238,0.30) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(124,58,237,0.45) 0px, transparent 60%), linear-gradient(160deg, #1b1440 0%, #2c1f5e 45%, #14276b 100%)',
        'accent-gradient': 'linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)',
        'accent-gradient-warm': 'linear-gradient(135deg, #d946ef 0%, #f59e0b 100%)',
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(11, 9, 24, 0.28)',
        'glow-violet': '0 0 24px 0 rgba(124, 58, 237, 0.45)',
        'glow-cyan': '0 0 24px 0 rgba(34, 211, 238, 0.35)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
