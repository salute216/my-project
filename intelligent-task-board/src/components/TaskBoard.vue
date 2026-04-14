<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useTaskStore } from '../composables/useTaskStore';
import type { Task, TaskStatus } from '../types/task';
import { TaskStatus as StatusEnum } from '../types/task';
import TaskCard from './TaskCard.vue';
import TaskTree from './TaskTree.vue';

// 任务状态分组
const taskStatusGroups = [
  { id: StatusEnum.TODO, title: '待办', color: 'bg-gray-100 dark:bg-gray-800', textColor: 'text-gray-800 dark:text-gray-200' },
  { id: StatusEnum.IN_PROGRESS, title: '进行中', color: 'bg-blue-50 dark:bg-blue-900/20', textColor: 'text-blue-800 dark:text-blue-200' },
  { id: StatusEnum.DONE, title: '已完成', color: 'bg-green-50 dark:bg-green-900/20', textColor: 'text-green-800 dark:text-green-200' },
  { id: StatusEnum.BLOCKED, title: '阻塞', color: 'bg-purple-50 dark:bg-purple-900/20', textColor: 'text-purple-800 dark:text-purple-200' }
];

// 使用任务存储
const taskStore = useTaskStore();
const { state, toggleTaskStatus, updateTask, deleteTask } = taskStore;

// 拖拽相关状态
const dragTaskId = ref<string | null>(null);
const dragOverColumn = ref<string | null>(null);
const dragOverTaskId = ref<string | null>(null);

// 根据状态获取任务
const getTasksByStatus = (status: TaskStatus) => {
  return state.tasks.filter(task => task.status === status);
};

// 处理拖拽开始
const handleDragStart = (event: DragEvent, taskId: string) => {
  dragTaskId.value = taskId;
  event.dataTransfer?.setData('text/plain', taskId);
  event.dataTransfer!.effectAllowed = 'move';

  // 添加视觉反馈
  if (event.dataTransfer) {
    event.dataTransfer.setDragImage(event.target as HTMLElement, 0, 0);
  }
};

// 处理拖拽结束
const handleDragEnd = () => {
  dragTaskId.value = null;
  dragOverColumn.value = null;
  dragOverTaskId.value = null;

  // 移除所有拖拽高亮
  document.querySelectorAll('.drag-over').forEach(el => {
    el.classList.remove('drag-over');
  });
};

// 处理拖拽进入列
const handleDragEnterColumn = (status: TaskStatus) => {
  dragOverColumn.value = status;
};

// 处理拖拽离开列
const handleDragLeaveColumn = () => {
  dragOverColumn.value = null;
};

// 处理拖拽进入任务
const handleDragEnterTask = (taskId: string) => {
  dragOverTaskId.value = taskId;
  const element = document.querySelector(`[data-task-id="${taskId}"]`);
  if (element) {
    element.classList.add('drag-over');
  }
};

// 处理拖拽离开任务
const handleDragLeaveTask = (taskId: string) => {
  if (dragOverTaskId.value === taskId) {
    dragOverTaskId.value = null;
  }
  const element = document.querySelector(`[data-task-id="${taskId}"]`);
  if (element) {
    element.classList.remove('drag-over');
  }
};

// 处理放置
const handleDrop = (event: DragEvent, targetStatus?: TaskStatus, targetTaskId?: string) => {
  event.preventDefault();

  const draggedTaskId = dragTaskId.value || event.dataTransfer?.getData('text/plain');
  if (!draggedTaskId) return;

  const draggedTask = state.tasks.find(t => t.id === draggedTaskId);
  if (!draggedTask) return;

  // 确定目标状态
  const newStatus = targetStatus || draggedTask.status;

  // 如果拖拽到任务上，可能是要建立父子关系
  if (targetTaskId && targetTaskId !== draggedTaskId) {
    const targetTask = state.tasks.find(t => t.id === targetTaskId);
    if (targetTask) {
      // 更新父任务关系
      updateTask(draggedTaskId, {
        parentId: targetTaskId,
        status: newStatus
      });
    }
  } else {
    // 只更新状态
    if (draggedTask.status !== newStatus) {
      updateTask(draggedTaskId, { status: newStatus });
    }
  }

  // 重置拖拽状态
  handleDragEnd();
};

// 处理拖拽经过
const handleDragOver = (event: DragEvent) => {
  event.preventDefault();
  event.dataTransfer!.dropEffect = 'move';
};

// 处理任务状态切换
const handleToggleStatus = (taskId: string) => {
  toggleTaskStatus(taskId);
};

// 处理任务编辑
const handleEditTask = (taskId: string) => {
  // 这里可以打开编辑模态框
  console.log('编辑任务:', taskId);
  // 实际实现中这里会打开一个编辑表单
};

// 处理任务删除
const handleDeleteTask = (taskId: string) => {
  if (confirm('确定要删除这个任务吗？')) {
    deleteTask(taskId);
  }
};

// 添加新任务
const handleAddTask = (status: TaskStatus) => {
  const newTask = {
    title: '新任务',
    description: '点击编辑任务描述',
    priority: 'medium' as const,
    status,
    tags: [],
    order: getTasksByStatus(status).length,
    children: []
  };

  taskStore.addTask(newTask);
};

// 列统计
const columnStats = computed(() => {
  return taskStatusGroups.map(group => {
    const tasks = getTasksByStatus(group.id);
    return {
      ...group,
      count: tasks.length,
      completed: group.id === StatusEnum.DONE ? tasks.length : 0,
      progress: tasks.length > 0 ?
        (tasks.filter(t => t.status === StatusEnum.DONE).length / tasks.length) * 100 : 0
    };
  });
});

// 初始化拖拽事件
onMounted(() => {
  // 全局拖拽结束处理
  document.addEventListener('dragend', handleDragEnd);
});
</script>

<template>
  <div class="task-board">
    <!-- 看板标题和统计 -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">智能任务看板</h1>
      <p class="text-gray-600 dark:text-gray-400">
        总任务: {{ state.tasks.length }} |
        已完成: {{ state.tasks.filter(t => t.status === StatusEnum.DONE).length }} |
        完成率: {{ taskStore.completionRate }}%
      </p>
    </div>

    <!-- 看板列 -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <!-- 每个状态列 -->
      <div
        v-for="column in columnStats"
        :key="column.id"
        :class="[
          'column p-4 rounded-xl transition-all duration-300',
          column.color,
          dragOverColumn === column.id ? 'ring-2 ring-accent ring-opacity-50' : ''
        ]"
        @dragover="handleDragOver"
        @dragenter="() => handleDragEnterColumn(column.id)"
        @dragleave="handleDragLeaveColumn"
        @drop="(e) => handleDrop(e, column.id)"
      >
        <!-- 列标题 -->
        <div class="flex items-center justify-between mb-4">
          <div class="flex items-center gap-2">
            <h2 :class="['text-lg font-semibold', column.textColor]">
              {{ column.title }}
            </h2>
            <span :class="['px-2 py-1 rounded-full text-xs font-medium', column.color, column.textColor]">
              {{ column.count }}
            </span>
          </div>

          <!-- 添加任务按钮 -->
          <button
            @click="() => handleAddTask(column.id)"
            :class="[
              'w-8 h-8 rounded-full flex items-center justify-center',
              'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600',
              'hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-opacity-50'
            ]"
            aria-label="添加任务"
          >
            <svg class="w-4 h-4 text-gray-600 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        <!-- 列进度条 -->
        <div v-if="column.id === StatusEnum.IN_PROGRESS" class="mb-4">
          <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>进度</span>
            <span>{{ Math.round(column.progress) }}%</span>
          </div>
          <div class="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div
              class="h-full bg-accent rounded-full transition-all duration-500"
              :style="{ width: `${column.progress}%` }"
            ></div>
          </div>
        </div>

        <!-- 任务列表 -->
        <div
          :class="[
            'task-list space-y-3 min-h-[200px] transition-all duration-300',
            dragOverColumn === column.id ? 'p-2 bg-opacity-30 rounded-lg' : ''
          ]"
        >
          <!-- 空状态 -->
          <div
            v-if="column.count === 0"
            class="text-center py-8 text-gray-400 dark:text-gray-500"
          >
            <svg class="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p class="text-sm">暂无任务</p>
            <p class="text-xs mt-1">拖拽任务到此处或点击+添加</p>
          </div>

          <!-- 任务卡片 -->
          <div
            v-for="task in getTasksByStatus(column.id)"
            :key="task.id"
            @dragover="handleDragOver"
            @dragenter="() => handleDragEnterTask(task.id)"
            @dragleave="() => handleDragLeaveTask(task.id)"
            @drop="(e) => handleDrop(e, column.id, task.id)"
          >
            <TaskCard
              :task="task"
              draggable
              :show-actions="true"
              @toggle-status="handleToggleStatus"
              @edit="handleEditTask"
              @delete="handleDeleteTask"
              @drag-start="handleDragStart"
              @drag-end="handleDragEnd"
            />
          </div>
        </div>

        <!-- 列底部 -->
        <div class="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
          <div class="flex justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>最近更新</span>
            <span v-if="column.count > 0">
              {{ new Date(getTasksByStatus(column.id)[0]?.updatedAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 树视图切换 -->
    <div class="mt-8">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-semibold text-gray-900 dark:text-white">任务层级视图</h2>
        <div class="flex gap-2">
          <button
            class="px-4 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            @click="taskStore.resetState"
          >
            重置数据
          </button>
          <button
            class="px-4 py-2 text-sm bg-accent text-white rounded-lg hover:bg-accent-dark transition-colors"
            @click="handleAddTask(StatusEnum.TODO)"
          >
            添加根任务
          </button>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg">
        <TaskTree
          :tasks="state.tasks"
          :collapsible="true"
          :show-actions="true"
          :draggable="true"
          @toggle-status="handleToggleStatus"
          @edit="handleEditTask"
          @delete="handleDeleteTask"
          @drag-start="handleDragStart"
          @drag-end="handleDragEnd"
          @drop="(e, targetId) => handleDrop(e, undefined, targetId)"
        />
      </div>
    </div>

    <!-- 拖拽提示 -->
    <div
      v-if="dragTaskId"
      class="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-accent text-white px-4 py-2 rounded-full shadow-lg animate-pulse"
    >
      <div class="flex items-center gap-2">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
        </svg>
        <span>拖拽任务到其他列或任务上建立层级关系</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.task-board {
  min-height: 100vh;
}

.column {
  min-height: 500px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.dark-theme .column {
  background: rgba(30, 30, 40, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.task-list {
  scrollbar-width: thin;
  scrollbar-color: rgba(170, 59, 255, 0.3) transparent;
}

.task-list::-webkit-scrollbar {
  width: 6px;
}

.task-list::-webkit-scrollbar-track {
  background: transparent;
}

.task-list::-webkit-scrollbar-thumb {
  background-color: rgba(170, 59, 255, 0.3);
  border-radius: 3px;
}

.drag-over {
  box-shadow: 0 0 0 3px rgba(170, 59, 255, 0.3);
  border-radius: 12px;
  transition: box-shadow 0.2s ease;
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}
</style>