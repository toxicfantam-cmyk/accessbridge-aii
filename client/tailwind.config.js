/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: 'var(--bg-main)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        'surface-3': 'var(--surface-3)',
        ink: 'var(--text-primary)',
        'ink-muted': 'var(--text-secondary)',
        rule: 'var(--border-color)',
        'rule-strong': 'var(--border-strong)',
        accent: 'var(--accent)',
        'accent-hover': 'var(--accent-hover)',
        'accent-soft': 'var(--accent-soft)',
        'accent-ink': 'var(--accent-ink)',
        'accent-contrast': 'var(--accent-contrast)',
        warm: 'var(--signal-warm)',
        'warm-soft': 'var(--signal-warm-soft)',
        danger: 'var(--signal-danger)',
        'danger-soft': 'var(--signal-danger-soft)',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-body)'],
        dyslexic: ['Atkinson Hyperlegible', 'Verdana', 'sans-serif'],
      },
      borderRadius: {
        shell: '1.25rem',
        control: '0.75rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(17, 25, 24, 0.04), 0 12px 32px -12px rgba(17, 25, 24, 0.09)',
        lifted: '0 2px 6px rgba(17, 25, 24, 0.06), 0 24px 48px -18px rgba(17, 25, 24, 0.14)',
        overlay: '0 8px 24px -8px rgba(17, 25, 24, 0.18), 0 32px 64px -24px rgba(17, 25, 24, 0.24)',
      },
    },
  },
  plugins: [],
};
