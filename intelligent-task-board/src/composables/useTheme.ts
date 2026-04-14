import { ref, watch } from 'vue';
import { useLocalStorage } from './useLocalStorage';

export function useTheme() {
  const { getItem, setItem } = useLocalStorage();
  const theme = ref<'light' | 'dark'>(getItem('theme', 'light'));

  // 初始化主题
  const initTheme = () => {
    // 检查系统主题偏好
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedTheme = getItem('theme', prefersDark ? 'dark' : 'light');

    theme.value = savedTheme;
    applyTheme(savedTheme);
  };

  // 应用主题到文档
  const applyTheme = (themeName: 'light' | 'dark') => {
    document.documentElement.setAttribute('data-theme', themeName);

    // 更新CSS变量（如果需要）
    if (themeName === 'dark') {
      document.documentElement.classList.add('dark-theme');
      document.documentElement.classList.remove('light-theme');
    } else {
      document.documentElement.classList.add('light-theme');
      document.documentElement.classList.remove('dark-theme');
    }
  };

  // 切换主题
  const toggleTheme = () => {
    const newTheme = theme.value === 'light' ? 'dark' : 'light';
    theme.value = newTheme;
    setItem('theme', newTheme);
    applyTheme(newTheme);
  };

  // 设置特定主题
  const setTheme = (themeName: 'light' | 'dark') => {
    theme.value = themeName;
    setItem('theme', themeName);
    applyTheme(themeName);
  };

  // 监听系统主题变化
  if (typeof window !== 'undefined') {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      // 如果用户没有明确设置主题，跟随系统
      const savedTheme = getItem('theme', null);
      if (savedTheme === null) {
        const newTheme = e.matches ? 'dark' : 'light';
        theme.value = newTheme;
        applyTheme(newTheme);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
  }

  // 初始化
  initTheme();

  return {
    theme,
    toggleTheme,
    setTheme,
    initTheme
  };
}