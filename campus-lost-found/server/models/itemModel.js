const db = require('../config/database').promisePool;

class Item {
  // 获取所有物品
  static async findAll(filters = {}) {
    let query = `
      SELECT i.*, u.username as publisher_username
      FROM items i
      LEFT JOIN users u ON i.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.type && filters.type !== 'all') {
      query += ' AND i.type = ?';
      params.push(filters.type);
    }

    if (filters.category) {
      query += ' AND i.category = ?';
      params.push(filters.category);
    }

    if (filters.keyword) {
      query += ' AND (i.title LIKE ? OR i.description LIKE ?)';
      const keyword = `%${filters.keyword}%`;
      params.push(keyword, keyword);
    }

    query += ' ORDER BY i.created_at DESC';

    const [rows] = await db.execute(query, params);
    return rows;
  }

  // 获取单个物品
  static async findById(id) {
    const [rows] = await db.execute(`
      SELECT i.*, u.username as publisher_username
      FROM items i
      LEFT JOIN users u ON i.user_id = u.id
      WHERE i.id = ?
    `, [id]);
    return rows[0];
  }

  // 创建物品
  static async create(itemData) {
    const { type, category, title, description, location, time, contact, images, user_id } = itemData;
    const [result] = await db.execute(
      'INSERT INTO items (type, category, title, description, location, time, contact, images, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [type, category, title, description, location, time, contact, JSON.stringify(images || []), user_id]
    );
    return { id: result.insertId, ...itemData };
  }

  // 更新物品
  static async update(id, itemData) {
    const { type, category, title, description, location, time, contact, images } = itemData;
    const [result] = await db.execute(
      'UPDATE items SET type = ?, category = ?, title = ?, description = ?, location = ?, time = ?, contact = ?, images = ? WHERE id = ?',
      [type, category, title, description, location, time, contact, JSON.stringify(images || []), id]
    );
    return result.affectedRows > 0;
  }

  // 删除物品
  static async delete(id) {
    const [result] = await db.execute('DELETE FROM items WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // 获取所有分类
  static async getCategories() {
    const [rows] = await db.execute('SELECT DISTINCT category FROM items ORDER BY category');
    return rows.map(row => row.category);
  }

  // 获取统计信息
  static async getStats() {
    const [rows] = await db.execute(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN type = 'lost' THEN 1 ELSE 0 END) as lostCount,
        SUM(CASE WHEN type = 'found' THEN 1 ELSE 0 END) as foundCount
      FROM items
    `);
    return rows[0];
  }

  // 检查物品是否属于某个用户
  static async isItemOwner(userId, itemId) {
    const [rows] = await db.execute('SELECT id FROM items WHERE id = ? AND user_id = ?', [itemId, userId]);
    return rows.length > 0;
  }

  // 获取物品的用户ID
  static async getItemUserId(itemId) {
    const [rows] = await db.execute('SELECT user_id FROM items WHERE id = ?', [itemId]);
    return rows.length > 0 ? rows[0].user_id : null;
  }

  // 根据用户ID获取物品（用于用户管理自己的物品）
  static async findByUserId(userId) {
    const [rows] = await db.execute(`
      SELECT i.*, u.username as publisher_username
      FROM items i
      LEFT JOIN users u ON i.user_id = u.id
      WHERE i.user_id = ?
      ORDER BY i.created_at DESC
    `, [userId]);
    return rows;
  }
}

module.exports = Item;