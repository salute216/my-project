<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import TaskBoard from './components/TaskBoard.vue';
import PriorityQueue from './components/PriorityQueue.vue';
import StatisticsPanel from './components/StatisticsPanel.vue';
import UndoRedoControls from './components/UndoRedoControls.vue';
import ThemeToggle from './components/ThemeToggle.vue';
import { useTaskStore } from './composables/useTaskStore';
import { useTheme } from './composables/useTheme';
import { TaskPriority, TaskStatus } from './types/task';

// 使用状态管理
const taskStore = useTaskStore();
const { theme } = useTheme();

// 当前视图
const currentView = ref<'board' | 'queue' | 'stats' | 'settings'>('board');

// 视图配置
const views = [
  { id: 'board', label: '任务看板', icon: '📋', component: TaskBoard },
  { id: 'queue', label: '优先级队列', icon: '🎯', component: PriorityQueue },
  { id: 'stats', label: '统计面板', icon: '📊', component: StatisticsPanel },
  { id: 'settings', label: '设置', icon: '⚙️', component: null }
] as const;

// 当前视图组件
const currentComponent = computed(() => {
  const view = views.find(v => v.id === currentView.value);
  return view?.component || TaskBoard;
});

// 是否显示侧边栏
const showSidebar = ref(true);

// 键盘快捷键
const setupKeyboardShortcuts = () => {
  const handleKeyDown = (event: KeyboardEvent) => {
    // Ctrl+1,2,3,4 切换视图
    if ((event.ctrlKey || event.metaKey) && event.key >= '1' && event.key <= '4') {
      event.preventDefault();
      const index = parseInt(event.key) - 1;
      if (index < views.length) {
        currentView.value = views[index].id;
      }
    }

    // Ctrl+B 切换侧边栏
    if ((event.ctrlKey || event.metaKey) && event.key === 'b') {
      event.preventDefault();
      showSidebar.value = !showSidebar.value;
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
};

// 初始化键盘快捷键
onMounted(() => {
  const cleanup = setupKeyboardShortcuts();
  return cleanup;
});

// 添加示例数据（仅用于演示）
const addSampleData = () => {
  if (taskStore.state.tasks.length > 0) {
    if (!confirm('系统中已有任务，确定要添加示例数据吗？')) {
      return;
    }
  }

  const sampleTasks = [
    {
      title: '完成智能任务看板开发',
      description: '实现树形结构、撤销重做和优先级队列功能',
      priority: TaskPriority.URGENT,
      status: TaskStatus.IN_PROGRESS,
      tags: ['开发', 'Vue', '重要'],
      estimatedTime: 20,
      actualTime: 15,
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    },
    {
      title: '编写项目文档',
      description: '记录系统架构和使用说明',
      priority: TaskPriority.HIGH,
      status: TaskStatus.TODO,
      tags: ['文档', '维护'],
      estimatedTime: 8,
      deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
    },
    {
      title: '设计用户界面',
      description: '优化毛玻璃效果和动画',
      priority: TaskPriority.MEDIUM,
      status: TaskStatus.DONE,
      tags: ['设计', 'UI/UX'],
      estimatedTime: 12,
      actualTime: 10
    },
    {
      title: '测试撤销重做功能',
      description: '确保历史记录功能正常工作',
      priority: TaskPriority.MEDIUM,
      status: TaskStatus.TODO,
      tags: ['测试', '质量保证'],
      estimatedTime: 6
    },
    {
      title: '学习新的Vue特性',
      description: '研究Vue 3的最新功能',
      priority: TaskPriority.LOW,
      status: TaskStatus.TODO,
      tags: ['学习', '自我提升'],
      estimatedTime: 10
    }
  ];

  sampleTasks.forEach(taskData => {
    taskStore.addTask({
      ...taskData,
      tags: taskData.tags || []
    });
  });

  // 添加一些子任务
  const parentTask = taskStore.state.tasks[0];
  if (parentTask) {
    taskStore.addSubTask(parentTask.id, {
      title: '实现树形结构算法',
      description: '深度优先遍历和节点查找',
      priority: TaskPriority.HIGH,
      status: TaskStatus.DONE,
      tags: ['算法', '数据结构'],
      estimatedTime: 5,
      actualTime: 4
    });

    taskStore.addSubTask(parentTask.id, {
      title: '集成拖拽功能',
      description: '使用HTML5 Drag and Drop API',
      priority: TaskPriority.HIGH,
      status: TaskStatus.IN_PROGRESS,
      tags: ['交互', '用户体验'],
      estimatedTime: 8,
      actualTime: 3
    });
  }

  alert('示例数据添加完成！');
};

// 导出数据
const exportData = () => {
  const data = {
    tasks: taskStore.state.tasks,
    exportedAt: new Date().toISOString(),
    version: '1.0.0'
  };

  const dataStr = JSON.stringify(data, null, 2);
  const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;

  const link = document.createElement('a');
  link.setAttribute('href', dataUri);
  link.setAttribute('download', `task-board-export-${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// 导入数据
const importData = () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json';

  input.onchange = (event) => {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.tasks && Array.isArray(data.tasks)) {
          if (confirm(`确定要导入 ${data.tasks.length} 个任务吗？这将覆盖现有数据。`)) {
            taskStore.resetState();

            // 导入任务，保留原始ID和日期
            const importedTasks = data.tasks.map((task: any) => {
              // 确保所有必需属性都存在
              return {
                ...task,
                id: task.id || taskStore.generateId(),
                createdAt: new Date(task.createdAt || Date.now()),
                updatedAt: new Date(task.updatedAt || Date.now()),
                deadline: task.deadline ? new Date(task.deadline) : undefined,
                children: task.children || [],
                order: task.order || 0,
                tags: task.tags || [],
                // 确保优先级和状态是有效的枚举值
                priority: Object.values(TaskPriority).includes(task.priority) ? task.priority : TaskPriority.MEDIUM,
                status: Object.values(TaskStatus).includes(task.status) ? task.status : TaskStatus.TODO
              };
            });

            // 直接设置状态（不会触发历史记录）
            taskStore.state.tasks = importedTasks;
            taskStore.saveState();
            alert('数据导入成功！');
          }
        } else {
          alert('无效的数据格式');
        }
      } catch (error) {
        alert('导入失败：文件格式错误');
      }
    };
    reader.readAsText(file);
  };

  input.click();
};
</script>

<template>
  <div class="app" :class="[theme, showSidebar ? 'with-sidebar' : 'without-sidebar']">
    <!-- 顶部导航栏 -->
    <header class="app-header glass-panel">
      <div class="header-left">
        <button
          @click="showSidebar = !showSidebar"
          class="sidebar-toggle"
          :title="showSidebar ? '隐藏侧边栏' : '显示侧边栏'"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div class="logo">
          <span class="logo-icon">📋</span>
          <h1 class="logo-text">智能任务看板</h1>
        </div>
      </div>

      <div class="header-center">
        <!-- 视图切换 -->
        <nav class="view-tabs">
          <button
            v-for="view in views"
            :key="view.id"
            @click="currentView = view.id"
            :class="[
              'view-tab',
              currentView === view.id ? 'active' : ''
            ]"
            :title="`${view.label} (Ctrl+${views.indexOf(view) + 1})`"
          >
            <span class="tab-icon">{{ view.icon }}</span>
            <span class="tab-label">{{ view.label }}</span>
          </button>
        </nav>
      </div>

      <div class="header-right">
        <!-- 操作按钮 -->
        <div class="action-buttons">
          <button
            @click="taskStore.performUndo"
            :disabled="!taskStore.canUndo()"
            class="action-button"
            title="撤销 (Ctrl+Z)"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
            </svg>
          </button>
          <button
            @click="taskStore.performRedo"
            :disabled="!taskStore.canRedo()"
            class="action-button"
            title="重做 (Ctrl+Shift+Z)"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10l6-6m0 0l-6-6m6 6h-10a8 8 0 00-8 8v2" />
            </svg>
          </button>
          <button
            @click="exportData"
            class="action-button"
            title="导出数据"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </button>
        </div>

        <!-- 统计信息 -->
        <div class="stats-badge">
          <span class="stat-item">
            <span class="stat-value">{{ taskStore.completionRate }}%</span>
            <span class="stat-label">完成率</span>
          </span>
          <span class="stat-divider">|</span>
          <span class="stat-item">
            <span class="stat-value">{{ taskStore.state.tasks.length }}</span>
            <span class="stat-label">任务</span>
          </span>
        </div>

        <!-- 主题切换 -->
        <ThemeToggle />
      </div>
    </header>

    <div class="app-main">
      <!-- 侧边栏 -->
      <aside v-if="showSidebar" class="app-sidebar glass-panel">
        <div class="sidebar-header">
          <h3 class="sidebar-title">控制面板</h3>
          <button
            @click="showSidebar = false"
            class="sidebar-close"
            title="关闭侧边栏"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- 撤销重做控制 -->
        <div class="sidebar-section">
          <UndoRedoControls />
        </div>

        <!-- 数据管理 -->
        <div class="sidebar-section">
          <h4 class="sidebar-section-title">数据管理</h4>
          <div class="sidebar-actions">
            <button @click="addSampleData" class="sidebar-button">
              <span class="button-icon">🎲</span>
              <span class="button-text">添加示例数据</span>
            </button>
            <button @click="importData" class="sidebar-button">
              <span class="button-icon">📥</span>
              <span class="button-text">导入数据</span>
            </button>
            <button @click="exportData" class="sidebar-button">
              <span class="button-icon">📤</span>
              <span class="button-text">导出数据</span>
            </button>
            <button @click="taskStore.resetState" class="sidebar-button danger">
              <span class="button-icon">🗑️</span>
              <span class="button-text">重置数据</span>
            </button>
          </div>
        </div>

        <!-- 键盘快捷键 -->
        <div class="sidebar-section">
          <h4 class="sidebar-section-title">键盘快捷键</h4>
          <div class="shortcuts-list">
            <div class="shortcut-item">
              <kbd class="shortcut-key">Ctrl</kbd>
              <span class="shortcut-plus">+</span>
              <kbd class="shortcut-key">1-4</kbd>
              <span class="shortcut-description">切换视图</span>
            </div>
            <div class="shortcut-item">
              <kbd class="shortcut-key">Ctrl</kbd>
              <span class="shortcut-plus">+</span>
              <kbd class="shortcut-key">B</kbd>
              <span class="shortcut-description">切换侧边栏</span>
            </div>
            <div class="shortcut-item">
              <kbd class="shortcut-key">Ctrl</kbd>
              <span class="shortcut-plus">+</span>
              <kbd class="shortcut-key">Z</kbd>
              <span class="shortcut-description">撤销</span>
            </div>
            <div class="shortcut-item">
              <kbd class="shortcut-key">Ctrl</kbd>
              <span class="shortcut-plus">+</span>
              <kbd class="shortcut-key">Shift</kbd>
              <span class="shortcut-plus">+</span>
              <kbd class="shortcut-key">Z</kbd>
              <span class="shortcut-description">重做</span>
            </div>
          </div>
        </div>

        <!-- 系统信息 -->
        <div class="sidebar-footer">
          <div class="system-info">
            <div class="info-item">
              <span class="info-label">任务总数</span>
              <span class="info-value">{{ taskStore.state.tasks.length }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">完成率</span>
              <span class="info-value">{{ taskStore.completionRate }}%</span>
            </div>
            <div class="info-item">
              <span class="info-label">队列任务</span>
              <span class="info-value">{{ taskStore.state.queue.length }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">历史记录</span>
              <span class="info-value">{{ taskStore.state.history?.length || 0 }}</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- 主内容区域 -->
      <main class="app-content">
        <!-- 设置页面 -->
        <div v-if="currentView === 'settings'" class="settings-page">
          <div class="settings-header">
            <h2 class="settings-title">设置</h2>
            <p class="settings-description">管理应用程序设置和偏好</p>
          </div>

          <div class="settings-grid">
            <div class="settings-card">
              <h3 class="settings-card-title">主题设置</h3>
              <ThemeToggle />
            </div>

            <div class="settings-card">
              <h3 class="settings-card-title">数据管理</h3>
              <div class="settings-actions">
                <button @click="addSampleData" class="settings-button">
                  添加示例数据
                </button>
                <button @click="importData" class="settings-button">
                  导入数据
                </button>
                <button @click="exportData" class="settings-button">
                  导出数据
                </button>
                <button @click="taskStore.resetState" class="settings-button danger">
                  重置所有数据
                </button>
              </div>
            </div>

            <div class="settings-card">
              <h3 class="settings-card-title">系统信息</h3>
              <div class="system-details">
                <div class="detail-item">
                  <span class="detail-label">版本</span>
                  <span class="detail-value">1.0.0</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">最后更新</span>
                  <span class="detail-value">{{ new Date().toLocaleDateString('zh-CN') }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">任务总数</span>
                  <span class="detail-value">{{ taskStore.state.tasks.length }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">数据大小</span>
                  <span class="detail-value">{{ Math.floor(JSON.stringify(taskStore.state).length / 1024) }} KB</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 其他视图 -->
        <div v-else class="view-container">
          <component :is="currentComponent" />
        </div>
      </main>
    </div>

    <!-- 全局通知 -->
    <div v-if="taskStore.state.tasks.length === 0" class="global-notification">
      <div class="notification-content">
        <span class="notification-icon">💡</span>
        <span class="notification-text">系统为空，点击"添加示例数据"开始体验</span>
        <button @click="addSampleData" class="notification-button">
          添加示例数据
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: var(--z-dropdown);
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 0 0 auto;
}

.header-center {
  flex: 1 1 auto;
  display: flex;
  justify-content: center;
}

.sidebar-toggle {
  padding: 0.5rem;
  border-radius: var(--border-radius-md);
  background: transparent;
  border: 1px solid var(--border);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.sidebar-toggle:hover {
  background: var(--glass-bg-dark);
  border-color: var(--accent-border);
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.logo-icon {
  font-size: 1.5rem;
}

.logo-text {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-h);
  margin: 0;
}

.view-tabs {
  display: flex;
  gap: 0.5rem;
  background: var(--glass-bg-light);
  padding: 0.25rem;
  border-radius: var(--border-radius-md);
  border: 1px solid var(--glass-border-light);
}

.view-tab {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: var(--border-radius-sm);
  background: transparent;
  border: none;
  color: var(--text);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: 0.875rem;
  font-weight: 500;
}

.view-tab:hover {
  background: var(--glass-bg-dark);
}

.view-tab.active {
  background: var(--accent);
  color: white;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.action-button {
  padding: 0.5rem;
  border-radius: var(--border-radius-md);
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.action-button:hover:not(:disabled) {
  background: var(--glass-bg-dark);
  border-color: var(--accent-border);
}

.action-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.stats-badge {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  background: var(--glass-bg-light);
  border-radius: var(--border-radius-md);
  border: 1px solid var(--glass-border-light);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-h);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text);
}

.stat-divider {
  color: var(--border);
}

.app-main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.app-sidebar {
  width: 280px;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  transition: transform var(--transition-normal);
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border);
}

.sidebar-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-h);
  margin: 0;
}

.sidebar-close {
  padding: 0.25rem;
  border-radius: var(--border-radius-sm);
  background: transparent;
  border: none;
  color: var(--text);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.sidebar-close:hover {
  background: var(--glass-bg-dark);
}

.sidebar-section {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border);
}

.sidebar-section:last-child {
  border-bottom: none;
}

.sidebar-section-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-h);
  margin: 0 0 0.75rem 0;
}

.sidebar-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.sidebar-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  border-radius: var(--border-radius-md);
  background: var(--glass-bg-light);
  border: 1px solid var(--glass-border-light);
  color: var(--text);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: 0.875rem;
}

.sidebar-button:hover {
  background: var(--glass-bg-dark);
  border-color: var(--glass-border-dark);
}

.sidebar-button.danger:hover {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.3);
  color: #ef4444;
}

.button-icon {
  font-size: 1rem;
}

.button-text {
  flex: 1;
  text-align: left;
}

.shortcuts-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.shortcut-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
}

.shortcut-key {
  padding: 0.125rem 0.375rem;
  background: var(--glass-bg-light);
  border: 1px solid var(--glass-border-light);
  border-radius: var(--border-radius-sm);
  font-family: var(--font-mono);
  font-size: 0.625rem;
}

.shortcut-plus {
  color: var(--text);
  opacity: 0.5;
}

.shortcut-description {
  margin-left: 0.5rem;
  color: var(--text);
}

.sidebar-footer {
  margin-top: auto;
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--border);
}

.system-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-size: 0.75rem;
  color: var(--text);
}

.info-value {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-h);
}

.app-content {
  flex: 1;
  overflow: auto;
  padding: 1.5rem;
}

.view-container {
  height: 100%;
}

.settings-page {
  max-width: 1200px;
  margin: 0 auto;
}

.settings-header {
  margin-bottom: 2rem;
}

.settings-title {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-h);
  margin: 0 0 0.5rem 0;
}

.settings-description {
  font-size: 1rem;
  color: var(--text);
  margin: 0;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.settings-card {
  background: var(--glass-bg-light);
  border: 1px solid var(--glass-border-light);
  border-radius: var(--card-radius);
  padding: 1.5rem;
  transition: all var(--transition-normal);
}

.settings-card:hover {
  background: var(--glass-bg-dark);
  border-color: var(--glass-border-dark);
  transform: translateY(-2px);
}

.settings-card-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-h);
  margin: 0 0 1rem 0;
}

.settings-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.settings-button {
  padding: 0.75rem 1rem;
  border-radius: var(--border-radius-md);
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--text);
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: 0.875rem;
  font-weight: 500;
}

.settings-button:hover {
  background: var(--glass-bg-dark);
  border-color: var(--accent-border);
}

.settings-button.danger:hover {
  background: rgba(239, 68, 68, 0.1);
  border-color: rgba(239, 68, 68, 0.3);
  color: #ef4444;
}

.system-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border);
}

.detail-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.detail-label {
  font-size: 0.875rem;
  color: var(--text);
}

.detail-value {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-h);
}

.global-notification {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, var(--accent), #8b5cf6);
  color: white;
  padding: 1rem 1.5rem;
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-lg);
  z-index: var(--z-notification);
  animation: slideInBottom var(--animation-duration) var(--animation-timing);
}

.notification-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.notification-icon {
  font-size: 1.5rem;
}

.notification-text {
  flex: 1;
  font-size: 0.875rem;
  font-weight: 500;
}

.notification-button {
  padding: 0.5rem 1rem;
  background: white;
  color: var(--accent);
  border: none;
  border-radius: var(--border-radius-md);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.notification-button:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-1px);
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .app-header {
    flex-wrap: wrap;
    gap: 1rem;
  }

  .header-center {
    order: 3;
    flex: 0 0 100%;
    margin-top: 1rem;
  }

  .view-tabs {
    width: 100%;
    justify-content: center;
  }

  .app-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    z-index: var(--z-modal);
    transform: translateX(-100%);
  }

  .app-sidebar.show {
    transform: translateX(0);
  }

  .app-main.with-sidebar .app-sidebar {
    transform: translateX(0);
  }

  .app-main.without-sidebar .app-sidebar {
    transform: translateX(-100%);
  }
}

@media (max-width: 640px) {
  .app-header {
    padding: 0.75rem 1rem;
  }

  .logo-text {
    font-size: 1rem;
  }

  .view-tab .tab-label {
    display: none;
  }

  .view-tab .tab-icon {
    font-size: 1.25rem;
  }

  .stats-badge {
    display: none;
  }

  .app-content {
    padding: 1rem;
  }
}
</style>