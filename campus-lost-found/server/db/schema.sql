-- 校园失物招领平台数据库表结构
-- 创建数据库
CREATE DATABASE IF NOT EXISTS campus_lost_found DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE campus_lost_found;

-- 物品表
CREATE TABLE IF NOT EXISTS items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NULL COMMENT '发布者用户ID',
  type ENUM('lost', 'found') NOT NULL COMMENT '类型: lost-丢失, found-捡到',
  category VARCHAR(50) NOT NULL COMMENT '分类: 证件, 电子产品, 书籍, 衣物, 其他',
  title VARCHAR(200) NOT NULL COMMENT '标题',
  description TEXT NOT NULL COMMENT '详细描述',
  location VARCHAR(200) NOT NULL COMMENT '地点',
  time VARCHAR(100) NOT NULL COMMENT '时间描述',
  contact VARCHAR(200) NOT NULL COMMENT '联系方式',
  images TEXT COMMENT '图片URL数组',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_type (type),
  INDEX idx_category (category),
  INDEX idx_created_at (created_at),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='物品表';

-- 插入初始分类数据（可选）
INSERT IGNORE INTO items (type, category, title, description, location, time, contact, images) VALUES
('lost', '证件', '丢失校园卡（张三）', '今天上午在图书馆丢失校园卡，卡上有姓名张三，学号20230001，捡到请联系，非常感谢！', '图书馆三楼自习区', '2026-03-27 09:30', '13800138000', '["card.jpg"]'),
('found', '电子产品', '捡到黑色耳机', '在操场看台捡到一副黑色无线耳机，品牌可能是Apple，放在失物招领处', '操场看台', '2026-03-26 18:45', '微信：found123', '["earphone1.jpg", "earphone2.jpg"]'),
('lost', '书籍', '丢失《Vue.js设计与实现》', '在教学楼302教室丢失一本《Vue.js设计与实现》，书内有笔记，非常重要', '教学楼302教室', '2026-03-25 14:20', 'QQ：123456789', '["book.jpg"]'),
('found', '衣物', '捡到蓝色外套', '在食堂门口捡到一件蓝色牛仔外套，内侧口袋有学生证', '食堂门口', '2026-03-24 12:00', '电话：13900139000', '["jacket.jpg"]'),
('lost', '其他', '丢失钥匙串', '钥匙串上有三把钥匙和一个U盘，在篮球场附近丢失', '篮球场', '2026-03-23 16:30', '微信：lostkey', '["keys.jpg"]');

-- ==================== 用户系统扩展 ====================
-- 为用户系统添加新表并修改现有表

-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
  password VARCHAR(255) NOT NULL COMMENT '密码（哈希存储）',
  role ENUM('admin', 'user') DEFAULT 'user' NOT NULL COMMENT '角色: admin-管理员, user-普通用户',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 为物品表添加用户外键
-- 检查user_id列是否存在，如果不存在则添加
SET @column_exists = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = DATABASE()
AND TABLE_NAME = 'items'
AND COLUMN_NAME = 'user_id');

SET @sql = IF(@column_exists = 0,
    'ALTER TABLE items ADD COLUMN user_id INT NULL COMMENT \"发布者用户ID\" AFTER id',
    'SELECT \"Column already exists\"');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 添加外键约束
-- 检查外键是否存在，如果存在则删除
SET @fk_exists = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
WHERE CONSTRAINT_SCHEMA = DATABASE()
AND TABLE_NAME = 'items'
AND CONSTRAINT_NAME = 'fk_items_user'
AND CONSTRAINT_TYPE = 'FOREIGN KEY');

SET @sql2 = IF(@fk_exists > 0,
    'ALTER TABLE items DROP FOREIGN KEY fk_items_user',
    'SELECT \"Foreign key does not exist\"');
PREPARE stmt2 FROM @sql2;
EXECUTE stmt2;
DEALLOCATE PREPARE stmt2;

-- 添加外键约束
ALTER TABLE items ADD CONSTRAINT fk_items_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;

-- 插入默认管理员用户 (用户名: admin, 密码: 123456的SHA256哈希)
-- 注意：密码使用SHA256哈希存储
INSERT IGNORE INTO users (username, password, role) VALUES
('admin', '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', 'admin'),
('user1', 'e606e38b0d8c19b24cf0ee3808183162ea7cd63ff7912dbb22b5e803286b4446', 'user'),
('user2', 'e606e38b0d8c19b24cf0ee3808183162ea7cd63ff7912dbb22b5e803286b4446', 'user');

-- 为现有物品分配默认用户（将现有物品分配给admin用户）
UPDATE items SET user_id = (SELECT id FROM users WHERE username = 'admin') WHERE user_id IS NULL;