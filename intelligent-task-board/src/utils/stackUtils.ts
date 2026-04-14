/**
 * 栈数据结构实现（后进先出）
 */
export class Stack<T> {
  private items: T[] = [];

  /**
   * 将元素压入栈顶
   */
  push(item: T): void {
    this.items.push(item);
  }

  /**
   * 从栈顶弹出元素
   */
  pop(): T | null {
    return this.items.length > 0 ? this.items.pop()! : null;
  }

  /**
   * 查看栈顶元素但不弹出
   */
  peek(): T | null {
    return this.items.length > 0 ? this.items[this.items.length - 1] : null;
  }

  /**
   * 检查栈是否为空
   */
  isEmpty(): boolean {
    return this.items.length === 0;
  }

  /**
   * 获取栈的大小
   */
  size(): number {
    return this.items.length;
  }

  /**
   * 清空栈
   */
  clear(): void {
    this.items = [];
  }

  /**
   * 获取栈中的所有元素
   */
  getAllItems(): T[] {
    return [...this.items];
  }

  /**
   * 将栈转换为字符串
   */
  toString(): string {
    return this.items.toString();
  }
}

/**
 * 带容量限制的栈
 */
export class LimitedStack<T> {
  private items: T[] = [];
  private capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  push(item: T): boolean {
    if (this.isFull()) {
      return false;
    }

    this.items.push(item);
    return true;
  }

  pop(): T | null {
    return this.items.length > 0 ? this.items.pop()! : null;
  }

  peek(): T | null {
    return this.items.length > 0 ? this.items[this.items.length - 1] : null;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  isFull(): boolean {
    return this.items.length >= this.capacity;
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
 * 支持撤销/重做的历史记录栈
 */
export class HistoryStack<T> {
  private items: T[] = [];
  private currentIndex = -1;

  /**
   * 添加历史记录
   */
  push(item: T): void {
    // 如果当前不在栈顶，截断后面的历史
    if (this.currentIndex < this.items.length - 1) {
      this.items = this.items.slice(0, this.currentIndex + 1);
    }

    this.items.push(item);
    this.currentIndex = this.items.length - 1;
  }

  /**
   * 撤销 - 回退到上一个状态
   */
  undo(): T | null {
    if (this.canUndo()) {
      this.currentIndex--;
      return this.items[this.currentIndex];
    }
    return null;
  }

  /**
   * 重做 - 前进到下一个状态
   */
  redo(): T | null {
    if (this.canRedo()) {
      this.currentIndex++;
      return this.items[this.currentIndex];
    }
    return null;
  }

  /**
   * 是否可以撤销
   */
  canUndo(): boolean {
    return this.currentIndex > 0;
  }

  /**
   * 是否可以重做
   */
  canRedo(): boolean {
    return this.currentIndex < this.items.length - 1;
  }

  /**
   * 获取当前状态
   */
  getCurrentState(): T | null {
    if (this.currentIndex >= 0 && this.currentIndex < this.items.length) {
      return this.items[this.currentIndex];
    }
    return null;
  }

  /**
   * 清空历史
   */
  clear(): void {
    this.items = [];
    this.currentIndex = -1;
  }

  /**
   * 获取历史记录数量
   */
  size(): number {
    return this.items.length;
  }

  /**
   * 获取当前索引
   */
  getCurrentIndex(): number {
    return this.currentIndex;
  }

  /**
   * 获取所有历史记录
   */
  getAllItems(): T[] {
    return [...this.items];
  }

  /**
   * 限制历史记录数量
   */
  limitSize(maxSize: number): void {
    if (this.items.length > maxSize) {
      const itemsToRemove = this.items.length - maxSize;
      this.items = this.items.slice(itemsToRemove);
      this.currentIndex = Math.max(this.currentIndex - itemsToRemove, -1);
    }
  }

  /**
   * 获取历史记录统计
   */
  getStats(): {
    total: number;
    currentIndex: number;
    canUndo: boolean;
    canRedo: boolean;
  } {
    return {
      total: this.items.length,
      currentIndex: this.currentIndex,
      canUndo: this.canUndo(),
      canRedo: this.canRedo()
    };
  }
}

/**
 * 双栈实现队列（使用两个栈实现队列功能）
 */
export class QueueWithStacks<T> {
  private stack1: Stack<T> = new Stack();
  private stack2: Stack<T> = new Stack();

  /**
   * 入队
   */
  enqueue(item: T): void {
    this.stack1.push(item);
  }

  /**
   * 出队
   */
  dequeue(): T | null {
    if (this.stack2.isEmpty()) {
      // 将stack1中的所有元素转移到stack2中（反转顺序）
      while (!this.stack1.isEmpty()) {
        const item = this.stack1.pop();
        if (item !== null) {
          this.stack2.push(item);
        }
      }
    }

    return this.stack2.pop();
  }

  /**
   * 查看队首元素
   */
  peek(): T | null {
    if (this.stack2.isEmpty()) {
      while (!this.stack1.isEmpty()) {
        const item = this.stack1.pop();
        if (item !== null) {
          this.stack2.push(item);
        }
      }
    }

    return this.stack2.peek();
  }

  /**
   * 检查队列是否为空
   */
  isEmpty(): boolean {
    return this.stack1.isEmpty() && this.stack2.isEmpty();
  }

  /**
   * 获取队列大小
   */
  size(): number {
    return this.stack1.size() + this.stack2.size();
  }

  /**
   * 清空队列
   */
  clear(): void {
    this.stack1.clear();
    this.stack2.clear();
  }
}