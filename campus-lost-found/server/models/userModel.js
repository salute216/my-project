const db = require('../config/database').promisePool;
const crypto = require('crypto');

class User {
  // 用户注册
  static async register(username, password, role = 'user') {
    // 检查用户名是否已存在
    const [existing] = await db.execute('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length > 0) {
      throw new Error('用户名已存在');
    }

    // 简单密码哈希（使用SHA256，生产环境应使用bcrypt）
    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');

    const [result] = await db.execute(
      'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, passwordHash, role]
    );

    return { id: result.insertId, username, role };
  }

  // 用户登录验证
  static async login(username, password) {
    const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length === 0) {
      throw new Error('用户名或密码错误');
    }

    const user = rows[0];

    // 验证密码
    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');
    if (passwordHash !== user.password) {
      throw new Error('用户名或密码错误');
    }

    // 返回用户信息（不包含密码）
    return {
      id: user.id,
      username: user.username,
      role: user.role,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    };
  }

  // 根据ID获取用户
  static async findById(id) {
    const [rows] = await db.execute('SELECT id, username, role, created_at, updated_at FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  // 获取所有用户（管理员用）
  static async findAll() {
    const [rows] = await db.execute('SELECT id, username, role, created_at, updated_at FROM users ORDER BY created_at DESC');
    return rows;
  }

  // 更新用户信息
  static async update(id, updates) {
    const allowedFields = ['username', 'password', 'role'];
    const updateFields = [];
    const updateValues = [];

    for (const [field, value] of Object.entries(updates)) {
      if (allowedFields.includes(field) && value !== undefined) {
        if (field === 'password') {
          // 对密码进行哈希
          const passwordHash = crypto.createHash('sha256').update(value).digest('hex');
          updateFields.push(`${field} = ?`);
          updateValues.push(passwordHash);
        } else {
          updateFields.push(`${field} = ?`);
          updateValues.push(value);
        }
      }
    }

    if (updateFields.length === 0) {
      return false;
    }

    updateValues.push(id);
    const query = `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`;
    const [result] = await db.execute(query, updateValues);
    return result.affectedRows > 0;
  }

  // 删除用户
  static async delete(id) {
    const [result] = await db.execute('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  // 检查用户是否为物品的所有者
  static async isItemOwner(userId, itemId) {
    const [rows] = await db.execute('SELECT id FROM items WHERE id = ? AND user_id = ?', [itemId, userId]);
    return rows.length > 0;
  }

  // 检查用户是否为管理员
  static async isAdmin(userId) {
    const [rows] = await db.execute('SELECT role FROM users WHERE id = ?', [userId]);
    return rows.length > 0 && rows[0].role === 'admin';
  }
}

module.exports = User;