const express = require('express');
const router = express.Router();
const User = require('../models/userModel');
const crypto = require('crypto');

// 简单的JWT模拟（实际应使用jsonwebtoken包）
const generateToken = (user) => {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
  const payload = Buffer.from(JSON.stringify({
    userId: user.id,
    username: user.username,
    role: user.role,
    exp: Date.now() + 24 * 60 * 60 * 1000 // 24小时后过期
  })).toString('base64');

  const signature = crypto.createHmac('sha256', 'secret-key')
    .update(`${header}.${payload}`)
    .digest('base64');

  return `${header}.${payload}.${signature}`;
};

const verifyToken = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, payload, signature] = parts;
    const expectedSignature = crypto.createHmac('sha256', 'secret-key')
      .update(`${header}.${payload}`)
      .digest('base64');

    if (signature !== expectedSignature) return null;

    const decodedPayload = JSON.parse(Buffer.from(payload, 'base64').toString());

    // 检查令牌是否过期
    if (decodedPayload.exp && Date.now() > decodedPayload.exp) {
      return null;
    }

    return decodedPayload;
  } catch (error) {
    return null;
  }
};

// 认证中间件
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未提供认证令牌' });
  }

  const token = authHeader.substring(7);
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({ error: '无效或过期的令牌' });
  }

  req.user = decoded;
  next();
};

// 管理员权限中间件
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: '需要管理员权限' });
  }
  next();
};

// 用户注册
router.post('/register', async (req, res, next) => {
  try {
    const { username, password, role = 'user' } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    const newUser = await User.register(username, password, role);
    const token = generateToken(newUser);

    res.status(201).json({
      user: {
        id: newUser.id,
        username: newUser.username,
        role: newUser.role
      },
      token
    });
  } catch (error) {
    next(error);
  }
});

// 用户登录
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    const user = await User.login(username, password);
    const token = generateToken(user);

    res.json({
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      },
      token
    });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

// 获取当前用户信息
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
});

// 获取所有用户（仅管理员）
router.get('/', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    next(error);
  }
});

// 更新用户信息（用户自己或管理员）
router.put('/:id', authenticate, async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id);
    const updates = req.body;

    // 检查权限：用户只能更新自己，管理员可以更新任何用户
    if (req.user.role !== 'admin' && req.user.userId !== userId) {
      return res.status(403).json({ error: '没有权限更新该用户' });
    }

    // 普通用户不能修改自己的角色
    if (req.user.role !== 'admin' && updates.role) {
      return res.status(403).json({ error: '普通用户不能修改角色' });
    }

    const updated = await User.update(userId, updates);
    if (!updated) {
      return res.status(404).json({ error: '用户不存在或没有可更新的字段' });
    }

    res.json({ message: '用户信息更新成功' });
  } catch (error) {
    next(error);
  }
});

// 删除用户（仅管理员）
router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id);

    // 不能删除自己
    if (req.user.userId === userId) {
      return res.status(400).json({ error: '不能删除自己的账户' });
    }

    const deleted = await User.delete(userId);
    if (!deleted) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({ message: '用户删除成功' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
module.exports.authenticate = authenticate;
module.exports.requireAdmin = requireAdmin;