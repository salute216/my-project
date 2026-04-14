import type { Task, TaskPriority } from '../types/task';

/**
 * 优先级队列实现
 */
export class PriorityQueue<T extends { priority: TaskPriority }> {
  private items: T[] = [];

  /**
   * 获取优先级对应的分数
   */
  private getPriorityScore(priority: TaskPriority): number {
    const scores: Record<TaskPriority, number> = {
      [TaskPriority.URGENT]: 4,
      [TaskPriority.HIGH]: 3,
      [TaskPriority.MEDIUM]: 2,
      [TaskPriority.LOW]: 1
    };
    return scores[priority] || 0;
  }

  /**
   * 将项目加入队列（按优先级排序）
   */
  enqueue(item: T): void {
    const score = this.getPriorityScore(item.priority);
    let added = false;

    // 按优先级插入到合适位置
    for (let i = 0; i < this.items.length; i++) {
      const currentScore = this.getPriorityScore(this.items[i].priority);
      if (score > currentScore) {
        this.items.splice(i, 0, item);
        added = true;
        break;
      }
    }

    if (!added) {
      this.items.push(item);
    }
  }

  /**
   * 从队列中取出优先级最高的项目
   */
  dequeue(): T | null {
    return this.items.length > 0 ? this.items.shift()! : null;
  }

  /**
   * 查看队列中的第一个项目但不移除
   */
  peek(): T | null {
    return this.items.length > 0 ? this.items[0] : null;
  }

  /**
   * 检查队列是否为空
   */
  isEmpty(): boolean {
    return this.items.length === 0;
  }

  /**
   * 获取队列大小
   */
  size(): number {
    return this.items.length;
  }

  /**
   * 清空队列
   */
  clear(): void {
    this.items = [];
  }

  /**
   * 获取队列中的所有项目
   */
  getAllItems(): T[] {
    return [...this.items];
  }

  /**
   * 根据ID从队列中移除项目
   */
  removeById(id: string): boolean {
    const index = this.items.findIndex(item => (item as any).id === id);
    if (index !== -1) {
      this.items.splice(index, 1);
      return true;
    }
    return false;
  }

  /**
   * 根据ID查找项目在队列中的位置
   */
  findIndexById(id: string): number {
    return this.items.findIndex(item => (item as any).id === id);
  }

  /**
   * 更新队列中项目的优先级并重新排序
   */
  updatePriority(id: string, newPriority: TaskPriority): boolean {
    const index = this.findIndexById(id);
    if (index === -1) return false;

    const item = this.items[index];
    (item as any).priority = newPriority;

    // 从队列中移除
    this.items.splice(index, 1);

    // 重新加入队列以重新排序
    this.enqueue(item);

    return true;
  }

  /**
   * 批量加入队列
   */
  enqueueBatch(items: T[]): void {
    items.forEach(item => this.enqueue(item));
  }
}

/**
 * 简单队列实现（先进先出）
 */
export class SimpleQueue<T> {
  private items: T[] = [];

  enqueue(item: T): void {
    this.items.push(item);
  }

  dequeue(): T | null {
    return this.items.length > 0 ? this.items.shift()! : null;
  }

  peek(): T | null {
    return this.items.length > 0 ? this.items[0] : null;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  size(): number {
    return this.items.length;
  }

  clear(): void {
    this.items = [];
  }

  getAllItems(): T[] {
    return [...this.items];
  }
}

/**
 * 循环队列实现
 */
export class CircularQueue<T> {
  private items: T[] = [];
  private front = 0;
  private rear = 0;
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.items = new Array(capacity);
  }

  enqueue(item: T): boolean {
    if (this.isFull()) {
      return false;
    }

    this.items[this.rear] = item;
    this.rear = (this.rear + 1) % this.capacity;
    return true;
  }

  dequeue(): T | null {
    if (this.isEmpty()) {
      return null;
    }

    const item = this.items[this.front];
    this.front = (this.front + 1) % this.capacity;
    return item;
  }

  peek(): T | null {
    if (this.isEmpty()) {
      return null;
    }

    return this.items[this.front];
  }

  isEmpty(): boolean {
    return this.front === this.rear;
  }

  isFull(): boolean {
    return (this.rear + 1) % this.capacity === this.front;
  }

  size(): number {
    return (this.rear - this.front + this.capacity) % this.capacity;
  }

  clear(): void {
    this.front = 0;
    this.rear = 0;
    this.items = new Array(this.capacity);
  }
}

/**
 * 双端队列实现
 */
export class Deque<T> {
  private items: T[] = [];

  addFront(item: T): void {
    this.items.unshift(item);
  }

  addRear(item: T): void {
    this.items.push(item);
  }

  removeFront(): T | null {
    return this.items.length > 0 ? this.items.shift()! : null;
  }

  removeRear(): T | null {
    return this.items.length > 0 ? this.items.pop()! : null;
  }

  peekFront(): T | null {
    return this.items.length > 0 ? this.items[0] : null;
  }

  peekRear(): T | null {
    return this.items.length > 0 ? this.items[this.items.length - 1] : null;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  size(): number {
    return this.items.length;
  }

  clear(): void {
    this.items = [];
  }
}