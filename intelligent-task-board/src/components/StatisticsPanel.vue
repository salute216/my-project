<script setup lang="ts">
import { computed } from 'vue';
import { useTaskStore } from '../composables/useTaskStore';
import type { Task, TaskPriority, TaskStatus } from '../types/task';
import { TaskPriority as PriorityEnum, TaskStatus as StatusEnum } from '../types/task';

const taskStore = useTaskStore();
const { state, completionRate, tasksByPriority, tasksByStatus } = taskStore;

// 统计计算
const stats = computed(() => {
  const tasks = state.tasks;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === StatusEnum.DONE).length;
  const inProgressTasks = tasks.filter(t => t.status === StatusEnum.IN_PROGRESS).length;
  const todoTasks = tasks.filter(t => t.status === StatusEnum.TODO).length;
  const blockedTasks = tasks.filter(t => t.status === StatusEnum.BLOCKED).length;

  // 计算平均完成时间（如果有实际时间记录）
  const tasksWithTime = tasks.filter(t => t.actualTime && t.actualTime > 0);
  const avgCompletionTime = tasksWithTime.length > 0
    ? tasksWithTime.reduce((sum, t) => sum + (t.actualTime || 0), 0) / tasksWithTime.length
    : 0;

  // 计算逾期任务数
  const overdueTasks = tasks.filter(t => {
    if (!t.deadline || t.status === StatusEnum.DONE) return false;
    return new Date(t.deadline) < new Date();
  }).length;

  // 计算标签分布
  const tagDistribution: Record<string, number> = {};
  tasks.forEach(task => {
    task.tags.forEach(tag => {
      tagDistribution[tag] = (tagDistribution[tag] || 0) + 1;
    });
  });

  // 获取前5个标签
  const topTags = Object.entries(tagDistribution)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([tag, count]) => ({ tag, count }));

  return {
    totalTasks,
    completedTasks,
    inProgressTasks,
    todoTasks,
    blockedTasks,
    completionRate: completionRate.value,
    avgCompletionTime,
    overdueTasks,
    topTags,
    tasksByPriority: tasksByPriority.value,
    tasksByStatus: tasksByStatus.value
  };
});

// 格式化时间
const formatTime = (hours: number): string => {
  if (hours < 1) {
    return `${Math.round(hours * 60)}分钟`;
  } else if (hours < 24) {
    return `${hours.toFixed(1)}小时`;
  } else {
    return `${(hours / 24).toFixed(1)}天`;
  }
};

// 优先级颜色
const priorityColors: Record<TaskPriority, string> = {
  [PriorityEnum.URGENT]: 'bg-red-500',
  [PriorityEnum.HIGH]: 'bg-orange-500',
  [PriorityEnum.MEDIUM]: 'bg-yellow-500',
  [PriorityEnum.LOW]: 'bg-green-500'
};

// 状态颜色
const statusColors: Record<TaskStatus, string> = {
  [StatusEnum.TODO]: 'bg-gray-500',
  [StatusEnum.IN_PROGRESS]: 'bg-blue-500',
  [StatusEnum.DONE]: 'bg-green-500',
  [StatusEnum.BLOCKED]: 'bg-purple-500'
};

// 状态文本
const statusText: Record<TaskStatus, string> = {
  [StatusEnum.TODO]: '待办',
  [StatusEnum.IN_PROGRESS]: '进行中',
  [StatusEnum.DONE]: '已完成',
  [StatusEnum.BLOCKED]: '阻塞'
};

// 优先级文本
const priorityText: Record<TaskPriority, string> = {
  [PriorityEnum.URGENT]: '紧急',
  [PriorityEnum.HIGH]: '高',
  [PriorityEnum.MEDIUM]: '中',
  [PriorityEnum.LOW]: '低'
};

// 生成随机颜色（用于图表）
const getRandomColor = () => {
  const colors = [
    '#aa3bff', '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
    '#8b5cf6', '#06b6d4', '#84cc16', '#f97316', '#ec4899'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

// 生成优先级分布数据
const priorityDistribution = computed(() => {
  const distribution = stats.value.tasksByPriority;
  return Object.entries(distribution).map(([priority, tasks]) => ({
    priority: priority as TaskPriority,
    count: tasks.length,
    percentage: stats.value.totalTasks > 0 ? (tasks.length / stats.value.totalTasks) * 100 : 0,
    color: priorityColors[priority as TaskPriority]
  }));
});

// 生成状态分布数据
const statusDistribution = computed(() => {
  const distribution = stats.value.tasksByStatus;
  return Object.entries(distribution).map(([status, tasks]) => ({
    status: status as TaskStatus,
    count: tasks.length,
    percentage: stats.value.totalTasks > 0 ? (tasks.length / stats.value.totalTasks) * 100 : 0,
    color: statusColors[status as TaskStatus]
  }));
});

// 最近7天完成趋势（模拟数据）
const completionTrend = computed(() => {
  const trend = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });

    // 模拟数据：随机生成完成数
    const completed = Math.floor(Math.random() * 5);
    trend.push({ date: dateStr, completed });
  }

  return trend;
});

// 导出数据
const handleExportData = () => {
  const data = {
    summary: stats.value,
    tasks: state.tasks,
    exportedAt: new Date().toISOString()
  };

  const dataStr = JSON.stringify(data, null, 2);
  const dataUri = `data:application/json;charset=utf-8,${encodeURIComponent(dataStr)}`;

  const link = document.createElement('a');
  link.setAttribute('href', dataUri);
  link.setAttribute('download', `task-board-stats-${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
</script>

<template>
  <div class="statistics-panel">
    <!-- 标题和操作 -->
    <div class="mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-1">任务统计</h2>
          <p class="text-gray-600 dark:text-gray-400">
            数据统计时间: {{ new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' }) }}
          </p>
        </div>
        <button
          @click="handleExportData"
          class="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          导出数据
        </button>
      </div>
    </div>

    <!-- 概览卡片 -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
        <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">总任务数</div>
        <div class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats.totalTasks }}</div>
        <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">包含所有子任务</div>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
        <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">完成率</div>
        <div class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats.completionRate }}%</div>
        <div class="h-2 bg-gray-200 dark:bg-gray-700 rounded-full mt-2 overflow-hidden">
          <div
            class="h-full bg-green-500 rounded-full transition-all duration-500"
            :style="{ width: `${stats.completionRate}%` }"
          ></div>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
        <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">平均耗时</div>
        <div class="text-3xl font-bold text-gray-900 dark:text-white">{{ formatTime(stats.avgCompletionTime) }}</div>
        <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">已完成任务平均</div>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
        <div class="text-sm text-gray-500 dark:text-gray-400 mb-1">逾期任务</div>
        <div class="text-3xl font-bold text-gray-900 dark:text-white">{{ stats.overdueTasks }}</div>
        <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">
          <span v-if="stats.overdueTasks > 0" class="text-red-500">需要关注</span>
          <span v-else>无逾期</span>
        </div>
      </div>
    </div>

    <!-- 分布图表 -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      <!-- 优先级分布 -->
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">优先级分布</h3>
        <div class="space-y-3">
          <div
            v-for="item in priorityDistribution"
            :key="item.priority"
            class="flex items-center justify-between"
          >
            <div class="flex items-center gap-2">
              <div :class="['w-3 h-3 rounded-full', item.color]"></div>
              <span class="text-gray-700 dark:text-gray-300">{{ priorityText[item.priority] }}</span>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :style="{ width: `${item.percentage}%`, backgroundColor: item.color }"
                ></div>
              </div>
              <span class="text-sm font-medium text-gray-900 dark:text-white w-8 text-right">
                {{ item.count }}
              </span>
              <span class="text-sm text-gray-500 dark:text-gray-400 w-12 text-right">
                {{ item.percentage.toFixed(1) }}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 状态分布 -->
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">状态分布</h3>
        <div class="space-y-3">
          <div
            v-for="item in statusDistribution"
            :key="item.status"
            class="flex items-center justify-between"
          >
            <div class="flex items-center gap-2">
              <div :class="['w-3 h-3 rounded-full', item.color]"></div>
              <span class="text-gray-700 dark:text-gray-300">{{ statusText[item.status] }}</span>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :style="{ width: `${item.percentage}%`, backgroundColor: item.color }"
                ></div>
              </div>
              <span class="text-sm font-medium text-gray-900 dark:text-white w-8 text-right">
                {{ item.count }}
              </span>
              <span class="text-sm text-gray-500 dark:text-gray-400 w-12 text-right">
                {{ item.percentage.toFixed(1) }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 详细统计 -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- 热门标签 -->
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">热门标签</h3>
        <div v-if="stats.topTags.length > 0" class="space-y-3">
          <div
            v-for="tag in stats.topTags"
            :key="tag.tag"
            class="flex items-center justify-between"
          >
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 rounded-full" :style="{ backgroundColor: getRandomColor() }"></div>
              <span class="text-gray-700 dark:text-gray-300">{{ tag.tag }}</span>
            </div>
            <div class="flex items-center gap-3">
              <div class="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :style="{
                    width: `${(tag.count / stats.totalTasks) * 100}%`,
                    backgroundColor: getRandomColor()
                  }"
                ></div>
              </div>
              <span class="text-sm font-medium text-gray-900 dark:text-white">
                {{ tag.count }}
              </span>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-8 text-gray-500 dark:text-gray-400">
          <p>暂无标签数据</p>
        </div>
      </div>

      <!-- 完成趋势 -->
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">最近7天完成趋势</h3>
        <div class="h-48 flex items-end gap-1 pt-4">
          <div
            v-for="day in completionTrend"
            :key="day.date"
            class="flex-1 flex flex-col items-center"
          >
            <div
              class="w-full bg-accent rounded-t-lg transition-all duration-500"
              :style="{ height: `${(day.completed / 5) * 100}%` }"
            ></div>
            <div class="text-xs text-gray-500 dark:text-gray-400 mt-2">{{ day.date }}</div>
            <div class="text-sm font-medium text-gray-900 dark:text-white mt-1">{{ day.completed }}</div>
          </div>
        </div>
      </div>

      <!-- 状态详情 -->
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">状态详情</h3>
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-gray-500"></div>
              <span class="text-gray-700 dark:text-gray-300">待办</span>
            </div>
            <div class="text-right">
              <div class="text-2xl font-bold text-gray-900 dark:text-white">{{ stats.todoTasks }}</div>
              <div class="text-xs text-gray-500 dark:text-gray-400">
                {{ stats.totalTasks > 0 ? ((stats.todoTasks / stats.totalTasks) * 100).toFixed(1) : 0 }}%
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-blue-500"></div>
              <span class="text-gray-700 dark:text-gray-300">进行中</span>
            </div>
            <div class="text-right">
              <div class="text-2xl font-bold text-gray-900 dark:text-white">{{ stats.inProgressTasks }}</div>
              <div class="text-xs text-gray-500 dark:text-gray-400">
                {{ stats.totalTasks > 0 ? ((stats.inProgressTasks / stats.totalTasks) * 100).toFixed(1) : 0 }}%
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-green-500"></div>
              <span class="text-gray-700 dark:text-gray-300">已完成</span>
            </div>
            <div class="text-right">
              <div class="text-2xl font-bold text-gray-900 dark:text-white">{{ stats.completedTasks }}</div>
              <div class="text-xs text-gray-500 dark:text-gray-400">
                {{ stats.totalTasks > 0 ? ((stats.completedTasks / stats.totalTasks) * 100).toFixed(1) : 0 }}%
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-3 h-3 rounded-full bg-purple-500"></div>
              <span class="text-gray-700 dark:text-gray-300">阻塞</span>
            </div>
            <div class="text-right">
              <div class="text-2xl font-bold text-gray-900 dark:text-white">{{ stats.blockedTasks }}</div>
              <div class="text-xs text-gray-500 dark:text-gray-400">
                {{ stats.totalTasks > 0 ? ((stats.blockedTasks / stats.totalTasks) * 100).toFixed(1) : 0 }}%
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 总结 -->
    <div class="mt-6 p-4 bg-gradient-to-r from-accent to-purple-500 rounded-xl text-white">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold mb-1">任务管理总结</h3>
          <p class="text-sm opacity-90">
            当前共有 {{ stats.totalTasks }} 个任务，完成率为 {{ stats.completionRate }}%。
            <span v-if="stats.overdueTasks > 0" class="font-semibold">
              有 {{ stats.overdueTasks }} 个任务逾期，请及时处理。
            </span>
            <span v-else>所有任务都在计划中。</span>
          </p>
        </div>
        <div class="text-right">
          <div class="text-3xl font-bold">{{ stats.completionRate }}%</div>
          <div class="text-sm opacity-90">整体完成率</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.statistics-panel {
  min-height: 100vh;
}

/* 图表动画 */
.bg-accent {
  transition: height 0.5s ease;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .grid {
    gap: 1rem;
  }

  .text-3xl {
    font-size: 1.5rem;
  }
}
</style>