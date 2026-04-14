import type { Task } from '../types/task';

/**
 * 扁平化树结构为数组（深度优先遍历）
 */
export function flattenTree<T extends { id: string; children?: T[] }>(
  nodes: T[],
  depth = 0
): Array<T & { depth: number }> {
  const result: Array<T & { depth: number }> = [];

  for (const node of nodes) {
    result.push({ ...node, depth });

    if (node.children && node.children.length > 0) {
      result.push(...flattenTree(node.children, depth + 1));
    }
  }

  return result;
}

/**
 * 根据ID在树中查找节点
 */
export function findNodeById<T extends { id: string; children?: T[] }>(
  nodes: T[],
  id: string
): T | null {
  for (const node of nodes) {
    if (node.id === id) return node;

    if (node.children) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }

  return null;
}

/**
 * 根据ID在树中查找父节点
 */
export function findParentNodeById<T extends { id: string; children?: T[] }>(
  nodes: T[],
  id: string
): T | null {
  for (const node of nodes) {
    if (node.children) {
      // 检查当前节点的子节点是否包含目标节点
      const childFound = node.children.find(child => child.id === id);
      if (childFound) return node;

      // 递归查找子节点
      const foundInChildren = findParentNodeById(node.children, id);
      if (foundInChildren) return foundInChildren;
    }
  }

  return null;
}

/**
 * 获取节点在树中的路径（从根节点到当前节点的ID数组）
 */
export function getNodePath<T extends { id: string; children?: T[] }>(
  nodes: T[],
  id: string
): string[] {
  const path: string[] = [];

  function findPath(currentNodes: T[], targetId: string): boolean {
    for (const node of currentNodes) {
      path.push(node.id);

      if (node.id === targetId) {
        return true;
      }

      if (node.children && node.children.length > 0) {
        if (findPath(node.children, targetId)) {
          return true;
        }
      }

      path.pop();
    }

    return false;
  }

  findPath(nodes, id);
  return path;
}

/**
 * 从树中删除节点
 */
export function removeNodeFromTree<T extends { id: string; children?: T[] }>(
  nodes: T[],
  id: string
): boolean {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];

    if (node.id === id) {
      nodes.splice(i, 1);
      return true;
    }

    if (node.children) {
      const removed = removeNodeFromTree(node.children, id);
      if (removed) return true;
    }
  }

  return false;
}

/**
 * 在树中移动节点到新位置
 */
export function moveNodeInTree<T extends { id: string; children?: T[]; order?: number }>(
  nodes: T[],
  nodeId: string,
  newParentId?: string,
  newOrder?: number
): boolean {
  // 查找要移动的节点
  const nodeToMove = findNodeById(nodes, nodeId);
  if (!nodeToMove) return false;

  // 从原位置移除节点
  removeNodeFromTree(nodes, nodeId);

  // 如果指定了新父节点，将节点添加到新父节点的子节点中
  if (newParentId) {
    const newParent = findNodeById(nodes, newParentId);
    if (!newParent) return false;

    if (!newParent.children) {
      newParent.children = [];
    }

    if (newOrder !== undefined) {
      nodeToMove.order = newOrder;
      // 插入到指定位置
      newParent.children.splice(newOrder, 0, nodeToMove);
    } else {
      nodeToMove.order = newParent.children.length;
      newParent.children.push(nodeToMove);
    }
  } else {
    // 如果没有指定父节点，将节点添加到根节点
    if (newOrder !== undefined) {
      nodeToMove.order = newOrder;
      nodes.splice(newOrder, 0, nodeToMove);
    } else {
      nodeToMove.order = nodes.length;
      nodes.push(nodeToMove);
    }
  }

  return true;
}

/**
 * 计算树的深度
 */
export function calculateTreeDepth<T extends { children?: T[] }>(nodes: T[]): number {
  if (nodes.length === 0) return 0;

  let maxDepth = 0;
  for (const node of nodes) {
    let depth = 1;
    if (node.children && node.children.length > 0) {
      depth += calculateTreeDepth(node.children);
    }
    maxDepth = Math.max(maxDepth, depth);
  }

  return maxDepth;
}

/**
 * 统计树中节点数量
 */
export function countTreeNodes<T extends { children?: T[] }>(nodes: T[]): number {
  let count = 0;

  for (const node of nodes) {
    count++;
    if (node.children && node.children.length > 0) {
      count += countTreeNodes(node.children);
    }
  }

  return count;
}

/**
 * 过滤树中的节点
 */
export function filterTree<T extends { children?: T[] }>(
  nodes: T[],
  predicate: (node: T) => boolean
): T[] {
  const result: T[] = [];

  for (const node of nodes) {
    const newNode = { ...node };
    if (newNode.children && newNode.children.length > 0) {
      newNode.children = filterTree(newNode.children, predicate);
    }

    if (predicate(newNode) || (newNode.children && newNode.children.length > 0)) {
      result.push(newNode);
    }
  }

  return result;
}

/**
 * 遍历树并执行回调（深度优先）
 */
export function traverseTree<T extends { children?: T[] }>(
  nodes: T[],
  callback: (node: T, depth: number) => void,
  depth = 0
): void {
  for (const node of nodes) {
    callback(node, depth);
    if (node.children && node.children.length > 0) {
      traverseTree(node.children, callback, depth + 1);
    }
  }
}