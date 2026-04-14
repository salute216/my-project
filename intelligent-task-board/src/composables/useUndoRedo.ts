import { ref, reactive } from 'vue';
import type { HistoryItem, Task } from '../types/task';

export function useUndoRedo() {
  const history = ref<HistoryItem[]>([]);
  const currentIndex = ref(-1);
  const maxHistorySize = 50; // 限制历史记录数量，防止内存溢出

  // 添加历史记录
  const addHistory = (
    action: HistoryItem['action'],
    data: Partial<Task>,
    previousState?: Partial<Task>
  ) => {
    const historyItem: HistoryItem = {
      id: `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      action,
      timestamp: new Date(),
      data,
      previousState
    };

    // 如果当前不在历史记录末尾，截断后面的历史
    if (currentIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, currentIndex.value + 1);
    }

    history.value.push(historyItem);
    currentIndex.value = history.value.length - 1;

    // 限制历史记录数量
    if (history.value.length > maxHistorySize) {
      history.value = history.value.slice(history.value.length - maxHistorySize);
      currentIndex.value = history.value.length - 1;
    }
  };

  // 撤销
  const undo = (): HistoryItem | null => {
    if (canUndo()) {
      currentIndex.value--;
      return history.value[currentIndex.value];
    }
    return null;
  };

  // 重做
  const redo = (): HistoryItem | null => {
    if (canRedo()) {
      currentIndex.value++;
      return history.value[currentIndex.value];
    }
    return null;
  };

  // 是否可以撤销
  const canUndo = (): boolean => {
    return currentIndex.value > 0;
  };

  // 是否可以重做
  const canRedo = (): boolean => {
    return currentIndex.value < history.value.length - 1;
  };

  // 清空历史
  const clearHistory = () => {
    history.value = [];
    currentIndex.value = -1;
  };

  // 获取当前历史状态
  const getCurrentState = (): HistoryItem | null => {
    if (currentIndex.value >= 0 && currentIndex.value < history.value.length) {
      return history.value[currentIndex.value];
    }
    return null;
  };

  // 获取历史记录统计
  const getHistoryStats = () => {
    return {
      total: history.value.length,
      currentIndex: currentIndex.value,
      canUndo: canUndo(),
      canRedo: canRedo()
    };
  };

  return {
    history,
    currentIndex,
    addHistory,
    undo,
    redo,
    canUndo,
    canRedo,
    clearHistory,
    getCurrentState,
    getHistoryStats
  };
}