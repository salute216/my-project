import { ref, computed, reactive, watch } from 'vue';
import type { Task, AppState, TaskPriority } from '../types/task';
import { TaskStatus } from '../types/task';
import { useLocalStorage } from './useLocalStorage';
import { useUndoRedo } from './useUndoRedo';

export function useTaskStore() {
  // 从本地存储初始化或使用默认值
  const { getItem, setItem } = useLocalStorage();
  const { addHistory, undo, redo, canUndo, canRedo, clearHistory } = useUndoRedo();

  // 生成唯一ID
  const generateId = () => `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // 初始状态
  const initialState: AppState = {
    tasks: [],
    history: [],
    queue: [],
    currentHistoryIndex: -1,
    theme: 'light'
  };

  // 从本地存储加载状态
  const loadState = (): AppState => {
    const savedState = getItem<AppState>('task-board-state', initialState);

    // 确保日期对象被正确转换
    if (savedState.tasks) {
      savedState.tasks = savedState.tasks.map(task => ({
        ...task,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
        deadline: task.deadline ? new Date(task.deadline) : undefined
      }));
    }

    return savedState;
  };

  const state = reactive<AppState>(loadState());

  // 计算属性
  const completedTasks = computed(() =>
    state.tasks.filter(task => task.status === TaskStatus.DONE)
  );

  const activeTasks = computed(() =>
    state.tasks.filter(task => task.status === TaskStatus.TODO || task.status === TaskStatus.IN_PROGRESS)
  );

  const highPriorityTasks = computed(() =>
    state.tasks.filter(task => task.priority === TaskPriority.HIGH || task.priority === TaskPriority.URGENT)
  );

  const completionRate = computed(() =>
    state.tasks.length > 0
      ? Math.round((completedTasks.value.length / state.tasks.length) * 100)
      : 0
  );

  // 按优先级分组
  const tasksByPriority = computed(() => {
    const groups: Record<TaskPriority, Task[]> = {
      [TaskPriority.LOW]: [],
      [TaskPriority.MEDIUM]: [],
      [TaskPriority.HIGH]: [],
      [TaskPriority.URGENT]: []
    };

    state.tasks.forEach(task => {
      groups[task.priority].push(task);
    });

    return groups;
  });

  // 按状态分组
  const tasksByStatus = computed(() => {
    const groups: Record<TaskStatus, Task[]> = {
      [TaskStatus.TODO]: [],
      [TaskStatus.IN_PROGRESS]: [],
      [TaskStatus.DONE]: [],
      [TaskStatus.BLOCKED]: []
    };

    state.tasks.forEach(task => {
      groups[task.status].push(task);
    });

    return groups;
  });

  // 保存状态到本地存储
  const saveState = () => {
    setItem('task-board-state', state);
  };

  // 自动保存watch
  watch(
    () => state.tasks,
    () => {
      saveState();
    },
    { deep: true }
  );

  // 任务操作方法
  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'children' | 'order'>) => {
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
      children: [],
      order: state.tasks.length
    };

    state.tasks.push(newTask);
    addHistory('create', newTask);
    saveState();

    return newTask;
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    const index = state.tasks.findIndex(task => task.id === id);
    if (index !== -1) {
      const previousState = { ...state.tasks[index] };
      state.tasks[index] = {
        ...state.tasks[index],
        ...updates,
        updatedAt: new Date()
      };
      addHistory('update', state.tasks[index], previousState);
      saveState();
    }
  };

  const deleteTask = (id: string) => {
    const index = state.tasks.findIndex(task => task.id === id);
    if (index !== -1) {
      const deletedTask = state.tasks[index];
      state.tasks.splice(index, 1);
      addHistory('delete', deletedTask);
      saveState();
    }
  };

  const toggleTaskStatus = (id: string) => {
    const task = state.tasks.find(t => t.id === id);
    if (task) {
      const previousState = { ...task };
      let newStatus: TaskStatus;

      switch (task.status) {
        case TaskStatus.TODO:
          newStatus = TaskStatus.IN_PROGRESS;
          break;
        case TaskStatus.IN_PROGRESS:
          newStatus = TaskStatus.DONE;
          break;
        case TaskStatus.DONE:
          newStatus = TaskStatus.TODO;
          break;
        default:
          newStatus = TaskStatus.TODO;
      }

      task.status = newStatus;
      task.updatedAt = new Date();
      addHistory('status_change', task, previousState);
      saveState();
    }
  };

  // 树结构操作方法
  const addSubTask = (parentId: string, taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'children' | 'order' | 'parentId'>) => {
    const parentTask = state.tasks.find(task => task.id === parentId);
    if (!parentTask) {
      console.error('Parent task not found');
      return null;
    }

    const newTask: Task = {
      ...taskData,
      id: generateId(),
      parentId,
      createdAt: new Date(),
      updatedAt: new Date(),
      children: [],
      order: parentTask.children ? parentTask.children.length : 0
    };

    if (!parentTask.children) {
      parentTask.children = [];
    }

    parentTask.children.push(newTask);
    state.tasks.push(newTask);
    addHistory('create', newTask);
    saveState();

    return newTask;
  };

  const moveTask = (taskId: string, newParentId?: string, newOrder?: number) => {
    const taskIndex = state.tasks.findIndex(task => task.id === taskId);
    if (taskIndex === -1) return false;

    const task = state.tasks[taskIndex];
    const previousState = { ...task };

    // 更新父任务关系
    task.parentId = newParentId;
    task.updatedAt = new Date();

    // 如果指定了新顺序，更新order
    if (newOrder !== undefined) {
      task.order = newOrder;
    }

    addHistory('move', task, previousState);
    saveState();
    return true;
  };

  // 撤销/重做方法
  const performUndo = () => {
    const historyItem = undo();
    if (historyItem && historyItem.previousState) {
      // 恢复之前的状态
      const taskIndex = state.tasks.findIndex(task => task.id === historyItem.data.id);
      if (taskIndex !== -1) {
        state.tasks[taskIndex] = {
          ...state.tasks[taskIndex],
          ...historyItem.previousState,
          updatedAt: new Date()
        };
      }
      saveState();
    }
  };

  const performRedo = () => {
    const historyItem = redo();
    if (historyItem) {
      // 应用历史记录中的状态
      const taskIndex = state.tasks.findIndex(task => task.id === historyItem.data.id);
      if (taskIndex !== -1) {
        state.tasks[taskIndex] = {
          ...state.tasks[taskIndex],
          ...historyItem.data,
          updatedAt: new Date()
        };
      }
      saveState();
    }
  };

  // 队列操作方法
  const enqueueTask = (taskId: string) => {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return false;

    const priorityScore = task.priority === TaskPriority.URGENT ? 4 :
                         task.priority === TaskPriority.HIGH ? 3 :
                         task.priority === TaskPriority.MEDIUM ? 2 : 1;

    const queueItem = {
      task,
      priorityScore,
      enqueuedAt: new Date()
    };

    // 按优先级插入队列
    let inserted = false;
    for (let i = 0; i < state.queue.length; i++) {
      if (priorityScore > state.queue[i].priorityScore) {
        state.queue.splice(i, 0, queueItem);
        inserted = true;
        break;
      }
    }

    if (!inserted) {
      state.queue.push(queueItem);
    }

    saveState();
    return true;
  };

  const dequeueTask = () => {
    if (state.queue.length === 0) return null;
    return state.queue.shift()?.task;
  };

  const clearQueue = () => {
    state.queue = [];
    saveState();
  };

  // 重置状态
  const resetState = () => {
    Object.assign(state, initialState);
    clearHistory();
    saveState();
  };

  return {
    // 状态
    state,

    // 计算属性
    completedTasks,
    activeTasks,
    highPriorityTasks,
    completionRate,
    tasksByPriority,
    tasksByStatus,

    // 任务操作方法
    addTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    addSubTask,
    moveTask,

    // 队列操作方法
    enqueueTask,
    dequeueTask,
    clearQueue,

    // 撤销/重做
    performUndo,
    performRedo,
    canUndo,
    canRedo,

    // 工具方法
    saveState,
    resetState,
    generateId
  };
}