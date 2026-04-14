/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: ['class', '.dark-theme'], // 使用.dark-theme类作为暗黑模式选择器
  theme: {
    extend: {
      colors: {
        // 使用CSS变量定义颜色
        accent: 'var(--accent)',
        'accent-dark': 'var(--accent-border)',
        // 优先级颜色
        'priority-urgent': 'var(--priority-urgent)',
        'priority-high': 'var(--priority-high)',
        'priority-medium': 'var(--priority-medium)',
        'priority-low': 'var(--priority-low)',
        // 状态颜色
        'status-todo': 'var(--status-todo)',
        'status-in-progress': 'var(--status-in-progress)',
        'status-done': 'var(--status-done)',
        'status-blocked': 'var(--status-blocked)',
        // 毛玻璃背景
        'glass-bg-light': 'var(--glass-bg-light)',
        'glass-bg-dark': 'var(--glass-bg-dark)',
        'glass-border-light': 'var(--glass-border-light)',
        'glass-border-dark': 'var(--glass-border-dark)',
      },
      backgroundColor: {
        // 背景色变量映射
        'glass': 'var(--glass-bg-light)',
        'glass-dark': 'var(--glass-bg-dark)',
        'accent-bg': 'var(--accent-bg)',
        'accent': 'var(--accent)',
        'accent-dark': 'var(--accent-border)',
      },
      borderColor: {
        'glass': 'var(--glass-border-light)',
        'glass-dark': 'var(--glass-border-dark)',
        'accent-border': 'var(--accent-border)',
      },
      textColor: {
        'h': 'var(--text-h)', // 标题文本
        'accent': 'var(--accent)',
      },
      boxShadow: {
        'glass': 'var(--glass-shadow)',
        'card': 'var(--card-shadow)',
      },
      borderRadius: {
        'card': 'var(--card-radius)',
      },
      backdropBlur: {
        'glass': 'var(--glass-blur)',
      },
      fontFamily: {
        'sans': 'var(--font-sans)',
        'heading': 'var(--font-heading)',
        'mono': 'var(--font-mono)',
      },
      spacing: {
        'xs': 'var(--spacing-xs)',
        'sm': 'var(--spacing-sm)',
        'md': 'var(--spacing-md)',
        'lg': 'var(--spacing-lg)',
        'xl': 'var(--spacing-xl)',
        '2xl': 'var(--spacing-2xl)',
      },
      borderWidth: {
        '1': '1px',
      },
      borderOpacity: {
        '10': '0.1',
        '20': '0.2',
        '30': '0.3',
      },
    },
  },
  plugins: [],
}