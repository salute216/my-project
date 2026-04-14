# 校园失物招领平台后端

基于 Node.js + Express + MySQL 的后端服务。

## 环境要求

- Node.js 18+ 
- MySQL 8.0+

## 安装与配置

1. 安装依赖：
```bash
npm install
```

2. 配置数据库：
   - 创建 MySQL 数据库：
   ```sql
   CREATE DATABASE campus_lost_found DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
   - 或者运行提供的 SQL 脚本：
   ```bash
   mysql -u root -p campus_lost_found < db/schema.sql
   ```

3. 配置环境变量：
   - 复制 `.env.example` 为 `.env`
   - 根据你的 MySQL 配置修改 `.env` 文件

4. 启动开发服务器：
```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动。

## API 文档

### 健康检查
- `GET /api/health`

### 物品管理
- `GET /api/items` - 获取所有物品（支持过滤）
  - 查询参数：`type` (all/lost/found), `category`, `keyword`
- `GET /api/items/:id` - 获取单个物品
- `POST /api/items` - 创建物品
- `PUT /api/items/:id` - 更新物品
- `DELETE /api/items/:id` - 删除物品
- `GET /api/items/categories/list` - 获取所有分类
- `GET /api/items/stats/summary` - 获取统计信息

### 请求/响应示例

**创建物品：**
```json
POST /api/items
{
  "type": "lost",
  "category": "证件",
  "title": "丢失校园卡",
  "description": "在图书馆丢失校园卡",
  "location": "图书馆",
  "time": "2026-03-27 09:30",
  "contact": "13800138000",
  "images": ["card.jpg"]
}
```

## 数据库结构

### items 表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | INT | 主键 |
| type | ENUM('lost','found') | 类型 |
| category | VARCHAR(50) | 分类 |
| title | VARCHAR(200) | 标题 |
| description | TEXT | 描述 |
| location | VARCHAR(200) | 地点 |
| time | VARCHAR(100) | 时间描述 |
| contact | VARCHAR(200) | 联系方式 |
| images | JSON | 图片URL数组 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

## 开发

- 使用 `npm run dev` 启动开发服务器（支持热重载）
- 使用 `npm start` 启动生产服务器

## 部署

1. 设置生产环境变量
2. 构建前端：`cd ../ && npm run build`
3. 启动后端：`npm start`