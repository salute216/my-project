<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import type { Task } from '../types/task';
import TaskCard from './TaskCard.vue';
import { flattenTree, findNodeById } from '../utils/treeUtils';

interface Props {
  tasks: Task[];
  rootOnly?: boolean;
  collapsible?: boolean;
  showActions?: boolean;
  draggable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  rootOnly: false,
  collapsible: true,
  showActions: true,
  draggable: true
});

const emit = defineEmits<{
  'toggle-status': [id: string];
  'edit': [id: string];
  'delete': [id: string];
  'drag-start': [event: DragEvent, id: string];
  'drag-end': [event: DragEvent, id: string];
  'drop': [event: DragEvent, targetId: string];
}>();

// 折叠状态记录
const collapsedNodes = ref<Set<string>>(new Set());

// 过滤出根任务（没有父任务）
const rootTasks = computed(() => {
  return props.tasks.filter(task => !task.parentId);
});

// 获取某个任务的所有子任务
const getChildren = (parentId: string): Task[] => {
  return props.tasks.filter(task => task.parentId === parentId);
};

// 获取任务深度
const getTaskDepth = (taskId: string): number => {
  let depth = 0;
  let currentTask = props.tasks.find(t => t.id === taskId);

  while (currentTask?.parentId) {
    depth++;
    currentTask = props.tasks.find(t => t.id === currentTask!.parentId);
  }

  return depth;
};

// 切换节点折叠状态
const toggleCollapse = (taskId: string) => {
  if (collapsedNodes.value.has(taskId)) {
    collapsedNodes.value.delete(taskId);
  } else {
    collapsedNodes.value.add(taskId);
  }
};

// 检查节点是否折叠
const isCollapsed = (taskId: string): boolean => {
  return collapsedNodes.value.has(taskId);
};

// 检查节点是否有子节点
const hasChildren = (taskId: string): boolean => {
  return getChildren(taskId).length > 0;
};

// 递归渲染树节点
const renderTree = (tasks: Task[], parentCollapsed = false) => {
  const result: Task[] = [];

  for (const task of tasks) {
    const isCurrentCollapsed = parentCollapsed || isCollapsed(task.id);

    // 添加当前节点
    result.push(task);

    // 如果当前节点没有折叠且有子节点，递归添加子节点
    if (!isCurrentCollapsed && hasChildren(task.id)) {
      const children = getChildren(task.id);
      const sortedChildren = [...children].sort((a, b) => a.order - b.order);
      result.push(...renderTree(sortedChildren, isCurrentCollapsed));
    }
  }

  return result;
};

// 获取扁平化的任务列表用于渲染
const visibleTasks = computed(() => {
  if (props.rootOnly) {
    return rootTasks.value;
  }

  const sortedRootTasks = [...rootTasks.value].sort((a, b) => a.order - b.order);
  return renderTree(sortedRootTasks);
});

// 处理拖拽事件
const handleDragStart = (event: DragEvent, taskId: string) => {
  emit('drag-start', event, taskId);
  event.dataTransfer?.setData('text/plain', taskId);
  event.dataTransfer!.effectAllowed = 'move';
};

const handleDragEnd = (event: DragEvent, taskId: string) => {
  emit('drag-end', event, taskId);
};

const handleDrop = (event: DragEvent, targetId: string) => {
  event.preventDefault();
  emit('drop', event, targetId);
};

const handleDragOver = (event: DragEvent) => {
  event.preventDefault();
  event.dataTransfer!.dropEffect = 'move';
};

// 处理任务事件
const handleToggleStatus = (taskId: string) => {
  emit('toggle-status', taskId);
};

const handleEdit = (taskId: string) => {
  emit('edit', taskId);
};

const handleDelete = (taskId: string) => {
  emit('delete', taskId);
};

// 展开/折叠所有节点
const expandAll = () => {
  collapsedNodes.value.clear();
};

const collapseAll = () => {
  const allTaskIds = props.tasks.map(task => task.id);
  collapsedNodes.value = new Set(allTaskIds);
};
</script>

<template>
  <div class="task-tree">
    <!-- 树控制工具栏 -->
    <div v-if="collapsible" class="flex items-center justify-between mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
      <div class="text-sm text-gray-600 dark:text-gray-400">
        共 {{ tasks.length }} 个任务，{{ rootTasks.length }} 个根任务
      </div>
      <div class="flex gap-2">
        <button
          @click="expandAll"
          class="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
        >
          展开全部
        </button>
        <button
          @click="collapseAll"
          class="px-3 py-1 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
        >
          折叠全部
        </button>
      </div>
    </div>

    <!-- 任务树列表 -->
    <div class="space-y-3">
      <div
        v-for="task in visibleTasks"
        :key="task.id"
        class="transition-all duration-300"
        :style="{ opacity: isCollapsed(task.id) && hasChildren(task.id) ? 0.7 : 1 }"
      >
        <!-- 任务卡片容器 -->
        <div class="relative">
          <!-- 连接线（视觉层级指示） -->
          <div
            v-if="getTaskDepth(task.id) > 0"
            class="absolute left-0 top-0 bottom-0 w-6 flex items-center justify-center"
            :style="{ left: `${(getTaskDepth(task.id) - 1) * 20}px` }"
          >
            <div class="w-4 h-px bg-gray-300 dark:bg-gray-600"></div>
          </div>

          <!-- 折叠/展开按钮 -->
          <button
            v-if="hasChildren(task.id) && collapsible"
            @click="toggleCollapse(task.id)"
            :class="[
              'absolute left-0 top-1/2 transform -translate-y-1/2 z-10',
              'w-6 h-6 rounded-full flex items-center justify-center',
              'bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600',
              'hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-opacity-50'
            ]"
            :style="{ left: `${getTaskDepth(task.id) * 20}px` }"
            aria-label="展开/折叠子任务"
          >
            <svg
              class="w-4 h-4 text-gray-600 dark:text-gray-400 transition-transform duration-300"
              :class="{ 'rotate-90': isCollapsed(task.id) }"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <!-- 任务卡片 -->
          <div
            :class="[
              'transition-all duration-300',
              { 'ml-10': hasChildren(task.id) && collapsible }
            ]"
            :style="{ marginLeft: `${(getTaskDepth(task.id) * 20) + (hasChildren(task.id) && collapsible ? 10 : 0)}px` }"
            @dragover="handleDragOver"
            @drop="(e) => handleDrop(e, task.id)"
          >
            <TaskCard
              :task="task"
              :draggable="draggable"
              :show-actions="showActions"
              :depth="getTaskDepth(task.id)"
              @toggle-status="handleToggleStatus"
              @edit="handleEdit"
              @delete="handleDelete"
              @drag-start="handleDragStart"
              @drag-end="handleDragEnd"
            />
          </div>
        </div>

        <!-- 折叠提示 -->
        <div
          v-if="isCollapsed(task.id) && hasChildren(task.id)"
          :class="[
            'text-xs text-gray-500 dark:text-gray-400 italic',
            'pl-4 pt-1 transition-all duration-300'
          ]"
          :style="{ marginLeft: `${(getTaskDepth(task.id) * 20) + 30}px` }"
        >
          {{ getChildren(task.id).length }} 个子任务已折叠
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div
      v-if="visibleTasks.length === 0"
      class="text-center py-12 text-gray-500 dark:text-gray-400"
    >
      <svg class="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
      <p class="text-lg font-medium mb-2">暂无任务</p>
      <p class="text-sm">点击"添加任务"按钮开始创建您的第一个任务</p>
    </div>
  </div>
</template>

<style scoped>
.task-tree {
  position: relative;
}

.rotate-90 {
  transform: rotate(90deg);
}

/* 拖拽区域高亮 */
.drag-over {
  box-shadow: 0 0 0 3px rgba(170, 59, 255, 0.3);
  border-radius: 12px;
}
</style>