<script setup lang="ts">
import { computed } from 'vue';
import type { Task, TaskPriority, TaskStatus } from '../types/task';
import { TaskPriority as PriorityEnum, TaskStatus as StatusEnum } from '../types/task';

interface Props {
  task: Task;
  draggable?: boolean;
  showActions?: boolean;
  depth?: number;
}

const props = withDefaults(defineProps<Props>(), {
  draggable: true,
  showActions: true,
  depth: 0
});

const emit = defineEmits<{
  'toggle-status': [id: string];
  'edit': [id: string];
  'delete': [id: string];
  'drag-start': [event: DragEvent, id: string];
  'drag-end': [event: DragEvent, id: string];
}>();

// 优先级颜色映射
const priorityColors = computed(() => {
  const colors: Record<TaskPriority, string> = {
    [PriorityEnum.URGENT]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    [PriorityEnum.HIGH]: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    [PriorityEnum.MEDIUM]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    [PriorityEnum.LOW]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
  };
  return colors[props.task.priority];
});

// 状态颜色映射
const statusColors = computed(() => {
  const colors: Record<TaskStatus, string> = {
    [StatusEnum.TODO]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    [StatusEnum.IN_PROGRESS]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    [StatusEnum.DONE]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    [StatusEnum.BLOCKED]: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
  };
  return colors[props.task.status];
});

// 状态文本
const statusText = computed(() => {
  const texts: Record<TaskStatus, string> = {
    [StatusEnum.TODO]: '待办',
    [StatusEnum.IN_PROGRESS]: '进行中',
    [StatusEnum.DONE]: '已完成',
    [StatusEnum.BLOCKED]: '阻塞'
  };
  return texts[props.task.status];
});

// 优先级文本
const priorityText = computed(() => {
  const texts: Record<TaskPriority, string> = {
    [PriorityEnum.URGENT]: '紧急',
    [PriorityEnum.HIGH]: '高',
    [PriorityEnum.MEDIUM]: '中',
    [PriorityEnum.LOW]: '低'
  };
  return texts[props.task.priority];
});

// 格式化日期
const formatDate = (date?: Date): string => {
  if (!date) return '无';
  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric'
  });
};

// 是否逾期
const isOverdue = computed(() => {
  if (!props.task.deadline) return false;
  return new Date(props.task.deadline) < new Date() && props.task.status !== StatusEnum.DONE;
});

// 处理拖拽开始
const handleDragStart = (event: DragEvent) => {
  if (props.draggable) {
    event.dataTransfer?.setData('text/plain', props.task.id);
    emit('drag-start', event, props.task.id);
  }
};

// 处理拖拽结束
const handleDragEnd = (event: DragEvent) => {
  emit('drag-end', event, props.task.id);
};

// 切换任务状态
const handleToggleStatus = () => {
  emit('toggle-status', props.task.id);
};

// 编辑任务
const handleEdit = () => {
  emit('edit', props.task.id);
};

// 删除任务
const handleDelete = () => {
  emit('delete', props.task.id);
};
</script>

<template>
  <div
    :class="[
      'task-card glass-card',
      'p-4 rounded-xl transition-all duration-300',
      'hover:shadow-lg hover:-translate-y-1',
      'border border-opacity-20',
      { 'opacity-60': task.status === StatusEnum.DONE }
    ]"
    :draggable="draggable"
    @dragstart="handleDragStart"
    @dragend="handleDragEnd"
    :style="{ marginLeft: `${depth * 20}px` }"
    :data-task-id="task.id"
  >
    <!-- 卡片头部 -->
    <div class="flex items-start justify-between mb-3">
      <!-- 左侧：标题和状态 -->
      <div class="flex items-center gap-3">
        <!-- 完成状态复选框 -->
        <button
          @click="handleToggleStatus"
          :class="[
            'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors',
            task.status === StatusEnum.DONE
              ? 'bg-accent border-accent'
              : 'border-gray-300 dark:border-gray-600 hover:border-accent'
          ]"
          aria-label="切换完成状态"
        >
          <svg
            v-if="task.status === StatusEnum.DONE"
            class="w-4 h-4 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
          </svg>
        </button>

        <!-- 任务标题 -->
        <h3
          :class="[
            'text-lg font-semibold',
            task.status === StatusEnum.DONE
              ? 'line-through text-gray-500 dark:text-gray-400'
              : 'text-gray-800 dark:text-gray-200'
          ]"
        >
          {{ task.title }}
        </h3>
      </div>

      <!-- 右侧：操作按钮 -->
      <div v-if="showActions" class="flex items-center gap-2">
        <button
          @click="handleEdit"
          class="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="编辑任务"
        >
          <svg class="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          @click="handleDelete"
          class="p-1 rounded-md hover:bg-red-100 dark:hover:bg-red-900 transition-colors"
          aria-label="删除任务"
        >
          <svg class="w-5 h-5 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>

    <!-- 任务描述 -->
    <p
      v-if="task.description"
      class="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2"
    >
      {{ task.description }}
    </p>

    <!-- 标签和元信息 -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <!-- 左侧：标签和优先级 -->
      <div class="flex flex-wrap items-center gap-2">
        <!-- 优先级标签 -->
        <span
          :class="[
            'px-3 py-1 rounded-full text-xs font-medium',
            priorityColors,
            { 'animate-pulse': task.priority === PriorityEnum.URGENT }
          ]"
        >
          {{ priorityText }}
        </span>

        <!-- 状态标签 -->
        <span
          :class="[
            'px-3 py-1 rounded-full text-xs font-medium',
            statusColors
          ]"
        >
          {{ statusText }}
        </span>

        <!-- 标签列表 -->
        <span
          v-for="tag in task.tags"
          :key="tag"
          class="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
        >
          {{ tag }}
        </span>
      </div>

      <!-- 右侧：截止时间和指示器 -->
      <div class="flex items-center gap-3">
        <!-- 截止时间 -->
        <div
          v-if="task.deadline"
          :class="[
            'flex items-center gap-1 text-sm',
            isOverdue ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-500'
          ]"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{{ formatDate(task.deadline) }}</span>
          <span
            v-if="isOverdue"
            class="text-xs font-semibold animate-pulse"
          >
            逾期
          </span>
        </div>

        <!-- 子任务计数 -->
        <div
          v-if="task.children && task.children.length > 0"
          class="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-500"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <span>{{ task.children.length }} 子任务</span>
        </div>
      </div>
    </div>

    <!-- 进度条（用于预估时间） -->
    <div
      v-if="task.estimatedTime && task.actualTime !== undefined"
      class="mt-4"
    >
      <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
        <span>进度</span>
        <span>{{ Math.min(100, Math.round((task.actualTime / task.estimatedTime) * 100)) }}%</span>
      </div>
      <div class="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          class="h-full bg-accent rounded-full transition-all duration-500"
          :style="{ width: `${Math.min(100, (task.actualTime / task.estimatedTime) * 100)}%` }"
        ></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.task-card {
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.dark-theme .task-card {
  background: rgba(30, 30, 40, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>