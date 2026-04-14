// 任务优先级枚举
export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent'
}

// 任务状态枚举
export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  DONE = 'done',
  BLOCKED = 'blocked'
}

// 基础任务接口
export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
  deadline?: Date;
  tags: string[];
  estimatedTime?: number; // 预估时间（小时）
  actualTime?: number;    // 实际耗时（小时）
  parentId?: string;      // 父任务ID（树结构）
  children?: Task[];      // 子任务数组
  order: number;          // 排序序号
}

// 树节点接口（用于树遍历）
export interface TreeNode<T> {
  data: T;
  children: TreeNode<T>[];
  depth: number;
}

// 历史记录项（用于撤销/重做栈）
export interface HistoryItem {
  id: string;
  action: 'create' | 'update' | 'delete' | 'move' | 'status_change';
  timestamp: Date;
  data: Partial<Task>;
  previousState?: Partial<Task>;
}

// 队列项（用于优先级队列）
export interface QueueItem {
  task: Task;
  priorityScore: number; // 优先级分数（计算得出）
  enqueuedAt: Date;
}

// 应用状态接口
export interface AppState {
  tasks: Task[];
  history: HistoryItem[]; // 栈结构
  queue: QueueItem[];     // 队列结构
  currentHistoryIndex: number;
  theme: 'light' | 'dark';
}