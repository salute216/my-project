const express = require('express');
const router = express.Router();
const Item = require('../models/itemModel');
const userRoutes = require('./userRoutes');
const authenticate = userRoutes.authenticate;
const requireAdmin = userRoutes.requireAdmin;
const User = require('../models/userModel');

// 获取所有物品（支持过滤）
router.get('/', async (req, res, next) => {
  try {
    const filters = {
      type: req.query.type || 'all',
      category: req.query.category || '',
      keyword: req.query.keyword || ''
    };
    const items = await Item.findAll(filters);
    res.json(items);
  } catch (error) {
    next(error);
  }
});

// 获取单个物品
router.get('/:id', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(item);
  } catch (error) {
    next(error);
  }
});

// 创建物品 - 需要登录
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { type, category, title, description, location, time, contact, images } = req.body;

    // 验证必填字段
    if (!type || !category || !title || !description || !location || !time || !contact) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const newItem = await Item.create({
      type,
      category,
      title,
      description,
      location,
      time,
      contact,
      images: images || [],
      user_id: req.user.userId // 添加用户ID
    });

    res.status(201).json(newItem);
  } catch (error) {
    next(error);
  }
});

// 更新物品 - 需要登录且是管理员或物品所有者
router.put('/:id', authenticate, async (req, res, next) => {
  try {
    const { type, category, title, description, location, time, contact, images } = req.body;

    // 验证必填字段
    if (!type || !category || !title || !description || !location || !time || !contact) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const itemId = req.params.id;

    // 检查权限
    const isOwner = await Item.isItemOwner(req.user.userId, itemId);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: '没有权限更新该物品' });
    }

    const updated = await Item.update(itemId, {
      type,
      category,
      title,
      description,
      location,
      time,
      contact,
      images: images || []
    });

    if (!updated) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json({ message: 'Item updated successfully' });
  } catch (error) {
    next(error);
  }
});

// 删除物品 - 需要登录且是管理员或物品所有者
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const itemId = req.params.id;

    // 检查权限
    const isOwner = await Item.isItemOwner(req.user.userId, itemId);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: '没有权限删除该物品' });
    }

    const deleted = await Item.delete(itemId);
    if (!deleted) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// 获取所有分类
router.get('/categories/list', async (req, res, next) => {
  try {
    const categories = await Item.getCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
});

// 获取统计信息
router.get('/stats/summary', async (req, res, next) => {
  try {
    const stats = await Item.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

// 获取当前用户的物品（需要登录）
router.get('/my-items', authenticate, async (req, res, next) => {
  try {
    const items = await Item.findByUserId(req.user.userId);
    res.json(items);
  } catch (error) {
    next(error);
  }
});

// 管理员获取所有物品（包括用户信息）- 需要管理员权限
router.get('/admin/all', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const items = await Item.findAll({}); // 获取所有物品
    res.json(items);
  } catch (error) {
    next(error);
  }
});

module.exports = router;