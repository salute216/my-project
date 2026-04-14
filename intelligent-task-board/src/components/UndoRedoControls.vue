<script setup lang="ts">
import { computed } from 'vue';
import { useTaskStore } from '../composables/useTaskStore';

const taskStore = useTaskStore();
const { performUndo, performRedo, canUndo, canRedo, state } = taskStore;

// 历史记录统计
const historyStats = computed(() => {
  const total = state.history?.length || 0;
  const currentIndex = state.currentHistoryIndex || -1;

  return {
    total,
    currentIndex,
    canUndo: canUndo(),
    canRedo: canRedo(),
    undoCount: currentIndex + 1,
    redoCount: total - currentIndex - 1
  };
});

// 最近的操作
const recentOperations = computed(() => {
  if (!state.history || state.history.length === 0) {
    return [];
  }

  const startIndex = Math.max(0, state.history.length - 5);
  return state.history.slice(startIndex).reverse().map(item => ({
    id: item.id,
    action: item.action,
    timestamp: new Date(item.timestamp),
    taskTitle: (item.data as any)?.title || '未知任务',
    isCurrent: item.id === state.history[state.currentHistoryIndex]?.id
  }));
});

// 操作类型文本
const getActionText = (action: string): string => {
  const texts: Record<string, string> = {
    'create': '创建任务',
    'update': '更新任务',
    'delete': '删除任务',
    'move': '移动任务',
    'status_change': '状态变更'
  };
  return texts[action] || action;
};

// 操作类型图标
const getActionIcon = (action: string): string => {
  const icons: Record<string, string> = {
    'create': '📝',
    'update': '✏️',
    'delete': '🗑️',
    'move': '📂',
    'status_change': '🔄'
  };
  return icons[action] || '📋';
};

// 操作类型颜色
const getActionColor = (action: string): string => {
  const colors: Record<string, string> = {
    'create': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    'update': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    'delete': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    'move': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    'status_change': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
  };
  return colors[action] || 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
};

// 格式化时间
const formatTime = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
};

// 处理撤销
const handleUndo = () => {
  if (canUndo()) {
    performUndo();
  }
};

// 处理重做
const handleRedo = () => {
  if (canRedo()) {
    performRedo();
  }
};

// 键盘快捷键支持
const setupKeyboardShortcuts = () => {
  const handleKeyDown = (event: KeyboardEvent) => {
    // Ctrl+Z 撤销
    if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
      event.preventDefault();
      handleUndo();
    }
    // Ctrl+Shift+Z 或 Ctrl+Y 重做
    if (((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'z') ||
        ((event.ctrlKey || event.metaKey) && event.key === 'y')) {
      event.preventDefault();
      handleRedo();
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
};

// 初始化键盘快捷键
import { onMounted, onUnmounted } from 'vue';
onMounted(() => {
  const cleanup = setupKeyboardShortcuts();
  onUnmounted(cleanup);
});

// 清空历史
const handleClearHistory = () => {
  if (confirm('确定要清空所有历史记录吗？此操作不可撤销。')) {
    // 这里需要添加清空历史的逻辑
    console.log('清空历史记录');
  }
};
</script>

<template>
  <div class="undo-redo-controls">
    <!-- 控制按钮 -->
    <div class="mb-6">
      <div class="flex items-center gap-4">
        <!-- 撤销按钮 -->
        <button
          @click="handleUndo"
          :disabled="!historyStats.canUndo"
          :class="[
            'undo-button px-4 py-2 rounded-lg font-medium transition-all duration-300',
            'flex items-center gap-2',
            historyStats.canUndo
              ? 'bg-gray-800 text-white hover:bg-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600'
              : 'bg-gray-200 text-gray-400 dark:bg-gray-800 dark:text-gray-600 cursor-not-allowed'
          ]"
          :title="historyStats.canUndo ? `撤销 (${historyStats.undoCount} 步可用)` : '无法撤销'"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
          撤销
          <span v-if="historyStats.canUndo" class="text-xs opacity-75">
            ({{ historyStats.undoCount }})
          </span>
        </button>

        <!-- 重做按钮 -->
        <button
          @click="handleRedo"
          :disabled="!historyStats.canRedo"
          :class="[
            'redo-button px-4 py-2 rounded-lg font-medium transition-all duration-300',
            'flex items-center gap-2',
            historyStats.canRedo
              ? 'bg-gray-800 text-white hover:bg-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600'
              : 'bg-gray-200 text-gray-400 dark:bg-gray-800 dark:text-gray-600 cursor-not-allowed'
          ]"
          :title="historyStats.canRedo ? `重做 (${historyStats.redoCount} 步可用)` : '无法重做'"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10l6-6m0 0l-6-6m6 6h-10a8 8 0 00-8 8v2" />
          </svg>
          重做
          <span v-if="historyStats.canRedo" class="text-xs opacity-75">
            ({{ historyStats.redoCount }})
          </span>
        </button>

        <!-- 分隔线 -->
        <div class="flex-1"></div>

        <!-- 历史统计 -->
        <div class="text-sm text-gray-600 dark:text-gray-400">
          <div class="flex items-center gap-3">
            <div class="text-center">
              <div class="text-2xl font-bold text-gray-900 dark:text-white">{{ historyStats.total }}</div>
              <div class="text-xs">总操作</div>
            </div>
            <div class="h-8 w-px bg-gray-300 dark:bg-gray-700"></div>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600 dark:text-green-400">{{ historyStats.undoCount }}</div>
              <div class="text-xs">可撤销</div>
            </div>
            <div class="h-8 w-px bg-gray-300 dark:bg-gray-700"></div>
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600 dark:text-blue-400">{{ historyStats.redoCount }}</div>
              <div class="text-xs">可重做</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 键盘快捷键提示 -->
      <div class="mt-4 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-1">
            <kbd class="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700">Ctrl</kbd>
            <span>+</span>
            <kbd class="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700">Z</kbd>
            <span>撤销</span>
          </div>
          <div class="flex items-center gap-1">
            <kbd class="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700">Ctrl</kbd>
            <span>+</span>
            <kbd class="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700">Shift</kbd>
            <span>+</span>
            <kbd class="px-2 py-1 rounded bg-gray-200 dark:bg-gray-700">Z</kbd>
            <span>重做</span>
          </div>
        </div>
        <button
          @click="handleClearHistory"
          class="text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 transition-colors"
        >
          清空历史
        </button>
      </div>
    </div>

    <!-- 最近操作历史 -->
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
      <!-- 标题 -->
      <div class="p-4 border-b border-gray-200 dark:border-gray-700">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">最近操作</h3>
          <span class="text-sm text-gray-500 dark:text-gray-400">
            最近 {{ recentOperations.length }} 条记录
          </span>
        </div>
      </div>

      <!-- 操作列表 -->
      <div class="divide-y divide-gray-200 dark:divide-gray-700">
        <!-- 空状态 -->
        <div
          v-if="recentOperations.length === 0"
          class="text-center py-12 text-gray-500 dark:text-gray-400"
        >
          <svg class="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p class="text-lg font-medium mb-2">暂无操作历史</p>
          <p class="text-sm">开始操作任务后，这里会显示历史记录</p>
        </div>

        <!-- 操作项 -->
        <div
          v-for="op in recentOperations"
          :key="op.id"
          :class="[
            'p-4 transition-all duration-300',
            op.isCurrent ? 'bg-accent bg-opacity-5 border-l-4 border-accent' : 'hover:bg-gray-50 dark:hover:bg-gray-750'
          ]"
        >
          <div class="flex items-start gap-3">
            <!-- 操作图标 -->
            <div class="flex-shrink-0">
              <div class="text-2xl">{{ getActionIcon(op.action) }}</div>
            </div>

            <!-- 操作详情 -->
            <div class="flex-grow">
              <div class="flex items-center justify-between mb-1">
                <h4 class="font-medium text-gray-900 dark:text-white">{{ getActionText(op.action) }}</h4>
                <span :class="['px-2 py-1 rounded-full text-xs font-medium', getActionColor(op.action)]">
                  {{ getActionText(op.action) }}
                </span>
              </div>
              <p class="text-sm text-gray-600 dark:text-gray-400 mb-1">
                {{ op.taskTitle }}
              </p>
              <div class="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-500">
                <span>{{ formatTime(op.timestamp) }}</span>
                <span>{{ op.timestamp.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) }}</span>
                <span v-if="op.isCurrent" class="text-accent font-medium">当前状态</span>
              </div>
            </div>

            <!-- 时间线指示器 -->
            <div class="flex-shrink-0 relative">
              <div class="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-600"></div>
              <div
                v-if="op.isCurrent"
                class="absolute -inset-1 rounded-full bg-accent animate-ping opacity-30"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 历史时间线 -->
      <div
        v-if="recentOperations.length > 0"
        class="p-4 border-t border-gray-200 dark:border-gray-700"
      >
        <div class="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-green-500"></div>
            <span>可撤销操作</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-blue-500"></div>
            <span>当前状态</span>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-gray-400"></div>
            <span>可重做操作</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 历史状态指示器 -->
    <div class="mt-4">
      <div class="relative h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <!-- 可撤销部分 -->
        <div
          class="absolute left-0 top-0 h-full bg-green-500 transition-all duration-300"
          :style="{ width: `${(historyStats.undoCount / Math.max(historyStats.total, 1)) * 100}%` }"
        ></div>

        <!-- 当前位置指示器 -->
        <div
          class="absolute top-1/2 transform -translate-y-1/2 w-3 h-3 rounded-full bg-accent border-2 border-white dark:border-gray-800 shadow-lg transition-all duration-300"
          :style="{ left: `${((historyStats.currentIndex + 1) / Math.max(historyStats.total, 1)) * 100}%` }"
        ></div>

        <!-- 可重做部分 -->
        <div
          class="absolute right-0 top-0 h-full bg-gray-400 transition-all duration-300"
          :style="{ width: `${(historyStats.redoCount / Math.max(historyStats.total, 1)) * 100}%` }"
        ></div>
      </div>
      <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-2">
        <span>历史开始</span>
        <span>当前位置</span>
        <span>最新状态</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.undo-redo-controls {
  padding: 1rem;
}

.animate-ping {
  animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
}

@keyframes ping {
  0% {
    transform: scale(1);
    opacity: 0.3;
  }
  75%, 100% {
    transform: scale(2);
    opacity: 0;
  }
}

/* 按钮悬停效果 */
.undo-button:hover:not(:disabled),
.redo-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* 响应式调整 */
@media (max-width: 640px) {
  .undo-redo-controls {
    padding: 0.75rem;
  }

  .flex.items-center.gap-4 {
    flex-direction: column;
    gap: 1rem;
  }

  .flex.items-center.justify-between {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
}
</style>