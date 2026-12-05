/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', md: '2rem', xl: '5rem' }, screens: { '2xl': '1440px' } },
    extend: {
      fontFamily: { sans: ['"Montserrat Variable"', 'Montserrat', 'system-ui', 'sans-serif'] },
      colors: {
        // Bateu brand manual v1.0
        brand: { black: '#000000', graphite: '#1A1E23', blue: '#0F7FFF', 'blue-dark': '#0A6FE6', sky: '#2FA8FF', silver: '#C9D1D8' },
        page: '#F6F7F9',
        elevated: '#F1F3F6',
        soft: '#E7F1FF',
        line: '#E2E6EB',
        ink: '#1A1E23',
        mute: '#5F6B76',
        success: '#1FA463',
        warning: '#D98A0B',
        danger: '#D93636',
      },
      borderRadius: { xl: '12px', '2xl': '16px', '3xl': '24px' },
      boxShadow: {
        card: '0 4px 16px rgba(15,23,36,.06)',
        'card-hover': '0 10px 28px rgba(15,23,36,.12)',
        pop: '0 12px 32px rgba(15,23,36,.12)',
      },
    },
  },
  plugins: [],
};
