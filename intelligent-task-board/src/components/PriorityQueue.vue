<script setup lang="ts">
import { computed } from 'vue';
import { useTaskStore } from '../composables/useTaskStore';
import type { Task, TaskPriority } from '../types/task';
import { TaskPriority as PriorityEnum } from '../types/task';
import TaskCard from './TaskCard.vue';

const taskStore = useTaskStore();
const { state, enqueueTask, dequeueTask, clearQueue, toggleTaskStatus, deleteTask } = taskStore;

// 队列中的任务（按优先级排序）
const queuedTasks = computed(() => {
  return state.queue.map(item => item.task);
});

// 未在队列中的高优先级任务
const highPriorityTasksNotInQueue = computed(() => {
  return state.tasks.filter(task => {
    const isHighPriority = task.priority === PriorityEnum.HIGH || task.priority === PriorityEnum.URGENT;
    const isInQueue = state.queue.some(item => item.task.id === task.id);
    return isHighPriority && !isInQueue && task.status !== 'done';
  });
});

// 优先级颜色
const getPriorityColor = (priority: TaskPriority) => {
  const colors: Record<TaskPriority, string> = {
    [PriorityEnum.URGENT]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    [PriorityEnum.HIGH]: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    [PriorityEnum.MEDIUM]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    [PriorityEnum.LOW]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
  };
  return colors[priority];
};

// 优先级文本
const getPriorityText = (priority: TaskPriority) => {
  const texts: Record<TaskPriority, string> = {
    [PriorityEnum.URGENT]: '紧急',
    [PriorityEnum.HIGH]: '高',
    [PriorityEnum.MEDIUM]: '中',
    [PriorityEnum.LOW]: '低'
  };
  return texts[priority];
};

// 处理入队
const handleEnqueue = (taskId: string) => {
  enqueueTask(taskId);
};

// 处理出队
const handleDequeue = () => {
  const dequeuedTask = dequeueTask();
  if (dequeuedTask) {
    console.log('出队任务:', dequeuedTask.title);
    // 这里可以触发任务开始执行的逻辑
  }
};

// 处理清空队列
const handleClearQueue = () => {
  if (confirm('确定要清空队列吗？')) {
    clearQueue();
  }
};

// 处理任务状态切换
const handleToggleStatus = (taskId: string) => {
  toggleTaskStatus(taskId);
};

// 处理任务删除
const handleDeleteTask = (taskId: string) => {
  deleteTask(taskId);
};

// 下一个要处理的任务
const nextTask = computed(() => {
  return queuedTasks.value.length > 0 ? queuedTasks.value[0] : null;
});

// 队列统计
const queueStats = computed(() => {
  const stats = {
    total: queuedTasks.value.length,
    urgent: queuedTasks.value.filter(t => t.priority === PriorityEnum.URGENT).length,
    high: queuedTasks.value.filter(t => t.priority === PriorityEnum.HIGH).length,
    medium: queuedTasks.value.filter(t => t.priority === PriorityEnum.MEDIUM).length,
    low: queuedTasks.value.filter(t => t.priority === PriorityEnum.LOW).length
  };

  return stats;
});
</script>

<template>
  <div class="priority-queue">
    <!-- 队列标题和统计 -->
    <div class="mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-1">优先级队列</h2>
          <p class="text-gray-600 dark:text-gray-400">
            高优先级任务优先执行，队列中共有 {{ queueStats.total }} 个任务
          </p>
        </div>
        <div class="flex gap-2">
          <button
            @click="handleDequeue"
            :disabled="!nextTask"
            :class="[
              'px-4 py-2 rounded-lg font-medium transition-colors',
              nextTask
                ? 'bg-accent text-white hover:bg-accent-dark'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
            ]"
          >
            执行下一个任务
          </button>
          <button
            @click="handleClearQueue"
            class="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            清空队列
          </button>
        </div>
      </div>

      <!-- 队列统计卡片 -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
        <div
          v-for="stat in [
            { label: '紧急', value: queueStats.urgent, color: 'bg-red-500' },
            { label: '高', value: queueStats.high, color: 'bg-orange-500' },
            { label: '中', value: queueStats.medium, color: 'bg-yellow-500' },
            { label: '低', value: queueStats.low, color: 'bg-green-500' },
            { label: '总计', value: queueStats.total, color: 'bg-accent' }
          ]"
          :key="stat.label"
          class="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm"
        >
          <div class="flex items-center gap-2">
            <div :class="['w-3 h-3 rounded-full', stat.color]"></div>
            <span class="text-sm text-gray-600 dark:text-gray-400">{{ stat.label }}</span>
          </div>
          <div class="text-2xl font-bold mt-1 text-gray-900 dark:text-white">{{ stat.value }}</div>
        </div>
      </div>
    </div>

    <!-- 队列内容 -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- 左侧：队列中的任务 -->
      <div class="lg:col-span-2">
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
          <!-- 队列头部 -->
          <div class="p-4 border-b border-gray-200 dark:border-gray-700">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white">队列中的任务</h3>
              <span class="text-sm text-gray-500 dark:text-gray-400">
                {{ queueStats.total }} 个任务排队中
              </span>
            </div>
          </div>

          <!-- 队列列表 -->
          <div class="divide-y divide-gray-200 dark:divide-gray-700">
            <!-- 空状态 -->
            <div
              v-if="queuedTasks.length === 0"
              class="text-center py-12 text-gray-500 dark:text-gray-400"
            >
              <svg class="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p class="text-lg font-medium mb-2">队列为空</p>
              <p class="text-sm">将高优先级任务加入队列以开始执行</p>
            </div>

            <!-- 队列项 -->
            <div
              v-for="(task, index) in queuedTasks"
              :key="task.id"
              :class="[
                'p-4 transition-all duration-300',
                index === 0 ? 'bg-accent bg-opacity-5 border-l-4 border-accent' : ''
              ]"
            >
              <div class="flex items-start gap-4">
                <!-- 序号 -->
                <div class="flex-shrink-0">
                  <div
                    :class="[
                      'w-8 h-8 rounded-full flex items-center justify-center font-bold',
                      index === 0
                        ? 'bg-accent text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                    ]"
                  >
                    {{ index + 1 }}
                  </div>
                </div>

                <!-- 任务信息 -->
                <div class="flex-grow">
                  <div class="flex items-center justify-between mb-1">
                    <h4 class="font-medium text-gray-900 dark:text-white">{{ task.title }}</h4>
                    <span :class="['px-2 py-1 rounded-full text-xs font-medium', getPriorityColor(task.priority)]">
                      {{ getPriorityText(task.priority) }}
                    </span>
                  </div>
                  <p v-if="task.description" class="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    {{ task.description }}
                  </p>
                  <div class="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-500">
                    <span>预计耗时: {{ task.estimatedTime || '未设置' }}小时</span>
                    <span>标签: {{ task.tags.join(', ') || '无' }}</span>
                  </div>
                </div>

                <!-- 操作按钮 -->
                <div class="flex-shrink-0">
                  <button
                    @click="() => handleToggleStatus(task.id)"
                    class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    aria-label="标记为完成"
                  >
                    <svg class="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- 进度条（如果是第一个任务） -->
              <div v-if="index === 0 && task.estimatedTime" class="mt-3 ml-12">
                <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                  <span>执行进度</span>
                  <span>{{ task.actualTime ? Math.min(100, Math.round((task.actualTime / task.estimatedTime) * 100)) : 0 }}%</span>
                </div>
                <div class="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-accent rounded-full transition-all duration-500"
                    :style="{ width: `${task.actualTime ? Math.min(100, (task.actualTime / task.estimatedTime) * 100) : 0}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：推荐任务和控制面板 -->
      <div class="space-y-6">
        <!-- 下一个任务卡片 -->
        <div v-if="nextTask" class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-3">当前执行任务</h3>
          <TaskCard
            :task="nextTask"
            :show-actions="false"
            @toggle-status="handleToggleStatus"
            @delete="handleDeleteTask"
          />
          <div class="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
            <button
              @click="handleDequeue"
              class="w-full py-2 bg-accent text-white rounded-lg hover:bg-accent-dark transition-colors"
            >
              标记为完成并执行下一个
            </button>
          </div>
        </div>

        <!-- 推荐加入队列的任务 -->
        <div v-if="highPriorityTasksNotInQueue.length > 0" class="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-3">推荐加入队列</h3>
          <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">
            以下高优先级任务尚未加入队列
          </p>
          <div class="space-y-2">
            <div
              v-for="task in highPriorityTasksNotInQueue.slice(0, 3)"
              :key="task.id"
              class="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <div>
                <div class="font-medium text-gray-900 dark:text-white">{{ task.title }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400">
                  <span :class="['px-1 py-0.5 rounded text-xs', getPriorityColor(task.priority)]">
                    {{ getPriorityText(task.priority) }}
                  </span>
                  · {{ task.tags.join(', ') || '无标签' }}
                </div>
              </div>
              <button
                @click="() => handleEnqueue(task.id)"
                class="px-3 py-1 text-sm bg-accent text-white rounded-lg hover:bg-accent-dark transition-colors"
              >
                加入队列
              </button>
            </div>
          </div>
          <div class="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <button
              @click="() => highPriorityTasksNotInQueue.forEach(t => handleEnqueue(t.id))"
              class="w-full py-2 text-center text-sm text-accent hover:bg-accent hover:bg-opacity-10 rounded-lg transition-colors"
            >
              全部加入队列
            </button>
          </div>
        </div>

        <!-- 队列说明 -->
        <div class="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
          <h4 class="font-medium text-blue-800 dark:text-blue-200 mb-2">队列说明</h4>
          <ul class="text-sm text-blue-700 dark:text-blue-300 space-y-1">
            <li>• 队列按优先级自动排序（紧急 > 高 > 中 > 低）</li>
            <li>• 队列中的任务会优先展示和执行</li>
            <li>• 点击"执行下一个任务"将处理队列中的第一个任务</li>
            <li>• 任务完成后会自动从队列中移除</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.priority-queue {
  min-height: 100vh;
}

/* 滚动条样式 */
.divide-y > div {
  scrollbar-width: thin;
  scrollbar-color: rgba(170, 59, 255, 0.3) transparent;
}

.divide-y > div::-webkit-scrollbar {
  width: 6px;
}

.divide-y > div::-webkit-scrollbar-track {
  background: transparent;
}

.divide-y > div::-webkit-scrollbar-thumb {
  background-color: rgba(170, 59, 255, 0.3);
  border-radius: 3px;
}
</style>