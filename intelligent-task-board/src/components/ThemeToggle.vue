<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useTheme } from '../composables/useTheme';

const { theme, toggleTheme, setTheme, initTheme } = useTheme();

// 初始化主题
onMounted(() => {
  initTheme();
});

// 主题图标
const themeIcon = computed(() => {
  return theme.value === 'light' ? '🌙' : '☀️';
});

// 主题标签
const themeLabel = computed(() => {
  return theme.value === 'light' ? '深色模式' : '浅色模式';
});

// 主题描述
const themeDescription = computed(() => {
  return theme.value === 'light'
    ? '切换到深色主题，适合夜间使用'
    : '切换到浅色主题，适合白天使用';
});

// 处理主题切换
const handleThemeToggle = () => {
  toggleTheme();
};

// 跟随系统主题
const handleSystemTheme = () => {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(prefersDark ? 'dark' : 'light');
};
</script>

<template>
  <div class="theme-toggle">
    <!-- 主题切换按钮 -->
    <div class="flex items-center gap-3">
      <!-- 主题图标 -->
      <button
        @click="handleThemeToggle"
        :class="[
          'theme-toggle-button',
          'w-12 h-12 rounded-full flex items-center justify-center',
          'transition-all duration-300',
          'bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900',
          'border border-gray-300 dark:border-gray-700',
          'hover:shadow-lg hover:scale-105',
          'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-opacity-50',
          'relative overflow-hidden'
        ]"
        :aria-label="themeLabel"
        :title="themeDescription"
      >
        <!-- 图标 -->
        <span class="text-2xl transition-all duration-500" :class="{ 'rotate-180': theme === 'dark' }">
          {{ themeIcon }}
        </span>

        <!-- 光环效果 -->
        <div
          v-if="theme === 'dark'"
          class="absolute inset-0 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 opacity-20 animate-pulse"
        ></div>
      </button>

      <!-- 主题信息 -->
      <div class="flex-1">
        <div class="text-sm font-medium text-gray-900 dark:text-white">{{ themeLabel }}</div>
        <div class="text-xs text-gray-500 dark:text-gray-400">{{ themeDescription }}</div>
      </div>

      <!-- 系统主题按钮 -->
      <button
        @click="handleSystemTheme"
        class="text-xs px-3 py-1 rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        title="跟随系统主题"
      >
        跟随系统
      </button>
    </div>

    <!-- 主题预览 -->
    <div class="mt-4 p-4 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">主题预览</div>
      <div class="grid grid-cols-2 gap-4">
        <!-- 浅色主题预览 -->
        <div
          class="theme-preview light-preview p-3 rounded-lg bg-white border border-gray-300 cursor-pointer transition-all"
          :class="{ 'ring-2 ring-accent': theme === 'light' }"
          @click="setTheme('light')"
        >
          <div class="flex items-center gap-2 mb-2">
            <div class="w-3 h-3 rounded-full bg-gray-400"></div>
            <div class="w-8 h-2 rounded bg-gray-300"></div>
          </div>
          <div class="space-y-2">
            <div class="w-full h-2 rounded bg-gray-200"></div>
            <div class="w-3/4 h-2 rounded bg-gray-200"></div>
            <div class="w-1/2 h-2 rounded bg-gray-300"></div>
          </div>
          <div class="text-xs text-gray-500 text-center mt-2">浅色</div>
        </div>

        <!-- 深色主题预览 -->
        <div
          class="theme-preview dark-preview p-3 rounded-lg bg-gray-900 border border-gray-700 cursor-pointer transition-all"
          :class="{ 'ring-2 ring-accent': theme === 'dark' }"
          @click="setTheme('dark')"
        >
          <div class="flex items-center gap-2 mb-2">
            <div class="w-3 h-3 rounded-full bg-gray-600"></div>
            <div class="w-8 h-2 rounded bg-gray-700"></div>
          </div>
          <div class="space-y-2">
            <div class="w-full h-2 rounded bg-gray-800"></div>
            <div class="w-3/4 h-2 rounded bg-gray-800"></div>
            <div class="w-1/2 h-2 rounded bg-gray-700"></div>
          </div>
          <div class="text-xs text-gray-400 text-center mt-2">深色</div>
        </div>
      </div>
    </div>

    <!-- CSS变量展示 -->
    <div class="mt-4 p-4 rounded-xl bg-gradient-to-r from-accent to-purple-500 text-white">
      <div class="text-sm font-medium mb-2">当前CSS变量</div>
      <div class="text-xs font-mono bg-black bg-opacity-30 p-2 rounded-lg overflow-x-auto">
        <div>--accent: <span class="text-yellow-300">#{{ theme === 'light' ? 'aa3bff' : 'c084fc' }}</span></div>
        <div>--bg: <span class="text-yellow-300">{{ theme === 'light' ? '#fff' : '#16171d' }}</span></div>
        <div>--text: <span class="text-yellow-300">{{ theme === 'light' ? '#6b6375' : '#9ca3af' }}</span></div>
      </div>
    </div>

    <!-- 键盘快捷键提示 -->
    <div class="mt-4 text-xs text-gray-500 dark:text-gray-400">
      <div class="flex items-center gap-2">
        <kbd class="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700">Ctrl</kbd>
        <span>+</span>
        <kbd class="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700">Shift</kbd>
        <span>+</span>
        <kbd class="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700">T</kbd>
        <span>切换主题</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.theme-toggle {
  padding: 1rem;
}

.theme-toggle-button {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.dark-theme .theme-toggle-button {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 0.2;
  }
  50% {
    opacity: 0.4;
  }
}

.rotate-180 {
  transform: rotate(180deg);
}

/* 主题预览悬停效果 */
.theme-preview {
  transition: all 0.3s ease;
}

.theme-preview:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.dark-theme .theme-preview:hover {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3);
}

/* 响应式调整 */
@media (max-width: 640px) {
  .theme-toggle-button {
    width: 10rem;
    height: 10rem;
  }

  .theme-preview {
    padding: 0.75rem;
  }
}
</style>