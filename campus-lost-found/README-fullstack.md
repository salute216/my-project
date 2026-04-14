# 校园失物招领平台 - 全栈版本

本项目是一个完整的校园失物招领平台，包含 Vue.js 前端和 Node.js + MySQL 后端。

## 技术栈

### 前端
- Vue.js 3
- Pinia (状态管理)
- Vue Router
- Ant Design Vue + Element Plus (UI 组件库)
- Axios (HTTP 客户端)

### 后端
- Node.js + Express
- MySQL 8.0+
- CORS (跨域支持)

## 项目结构

```
campus-lost-found/
├── src/                    # 前端源代码
│   ├── api/               # API 配置
│   ├── components/        # 组件
│   ├── views/             # 页面视图
│   ├── store/             # Pinia 状态管理
│   ├── router/            # 路由配置
│   └── assets/            # 静态资源
├── server/                # 后端服务
│   ├── config/            # 配置文件
│   ├── db/                # 数据库脚本
│   ├── models/            # 数据模型
│   ├── routes/            # API 路由
│   └── .env               # 环境变量
├── .env.development       # 前端环境变量
└── package.json           # 前端依赖
```

## 快速开始

### 1. 准备工作

1. 安装 Node.js 18+ 和 MySQL 8.0+
2. 克隆或下载本项目代码

### 2. 数据库设置

1. 启动 MySQL 服务
2. 登录 MySQL：
```bash
mysql -u root -p
```

3. 创建数据库：
```sql
CREATE DATABASE campus_lost_found DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

4. 导入表结构（可选，包含示例数据）：
```bash
cd server
mysql -u root -p campus_lost_found < db/schema.sql
```

### 3. 后端设置

1. 进入后端目录：
```bash
cd server
```

2. 安装依赖：
```bash
npm install
```

3. 配置环境变量：
   - 复制 `.env.example` 为 `.env`
   - 修改 `.env` 中的数据库配置（用户名、密码等）

4. 启动后端服务器：
```bash
npm run dev
```

后端将在 `http://localhost:3000` 启动。

### 4. 前端设置

1. 返回项目根目录：
```bash
cd ..
```

2. 安装依赖：
```bash
npm install
```

3. 启动前端开发服务器：
```bash
npm run dev
```

前端将在 `http://localhost:5173` 启动。

### 5. 访问应用

1. 打开浏览器访问 `http://localhost:5173`
2. 初始会跳转到登录页（演示用，无需真实登录）
3. 点击登录按钮进入首页

## 功能特性

### 前端功能
- 用户登录/注销（演示）
- 失物/招领信息列表展示
- 按类型、分类、关键词筛选
- 发布新的失物/招领信息
- 查看物品详情
- 响应式设计

### 后端功能
- RESTful API 设计
- MySQL 数据库存储
- 数据验证
- 错误处理
- CORS 跨域支持

## API 接口

### 物品管理
- `GET    /api/items`           - 获取物品列表
- `GET    /api/items/:id`       - 获取单个物品
- `POST   /api/items`           - 创建物品
- `PUT    /api/items/:id`       - 更新物品
- `DELETE /api/items/:id`       - 删除物品
- `GET    /api/items/categories/list` - 获取分类列表
- `GET    /api/items/stats/summary`   - 获取统计信息

## 开发说明

### 前端开发
- 修改前端代码后会自动热重载
- API 基础 URL 配置在 `.env.development` 中
- 主要业务逻辑在 `src/store/index.js` 中

### 后端开发
- 后端代码修改后会自动重启（nodemon）
- 数据库配置在 `server/.env` 中
- 数据模型在 `server/models/` 目录中

## 常见问题

### 1. 数据库连接失败
- 检查 MySQL 服务是否运行
- 检查 `.env` 中的数据库配置
- 确保数据库 `campus_lost_found` 已创建

### 2. 跨域问题
- 后端已配置 CORS，允许 `http://localhost:5173`
- 如需修改，请调整 `server/app.js` 中的 CORS 配置

### 3. 图片上传
- 当前版本为演示，图片上传仅为前端模拟
- 实际项目中需要实现文件上传服务

### 4. 用户认证
- 当前版本使用 localStorage 模拟登录状态
- 实际项目中需要实现完整的用户认证系统

## 部署建议

### 前端部署
1. 构建生产版本：
```bash
npm run build
```
2. 将 `dist` 目录部署到静态文件服务器

### 后端部署
1. 设置生产环境变量
2. 使用 PM2 等进程管理器：
```bash
npm install -g pm2
pm2 start server.js --name "lost-found-api"
```

## 下一步改进

1. 用户系统（注册、登录、个人中心）
2. 图片上传到云存储
3. WebSocket 实时通知
4. 管理后台
5. 移动端适配优化

## 许可证

MIT License