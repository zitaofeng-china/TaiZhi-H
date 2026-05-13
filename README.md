# Backend - Node.js + Express + TypeScript + MongoDB

Vue3 + Node.js 中后台管理系统 - 后端API服务

## 技术栈

- **运行环境**: Node.js 18+
- **Web框架**: Express 5.x
- **开发语言**: TypeScript
- **数据库**: MongoDB 6.0+
- **ODM**: Mongoose
- **缓存**: Redis
- **认证**: JWT
- **日志**: Winston
- **包管理**: pnpm

## 项目结构

```
backend/
├── src/
│   ├── config/           # 配置文件
│   │   ├── database.ts   # MongoDB配置
│   │   ├── redis.ts      # Redis配置
│   │   └── jwt.ts        # JWT配置
│   ├── controllers/      # 控制器
│   ├── services/         # 业务逻辑
│   ├── models/           # 数据模型
│   ├── middlewares/      # 中间件
│   │   ├── auth.ts       # 认证中间件
│   │   ├── error.ts      # 错误处理
│   │   └── logger.ts     # 日志中间件
│   ├── routes/           # 路由
│   ├── utils/            # 工具函数
│   │   ├── logger.ts     # 日志工具
│   │   └── response.ts   # 响应格式
│   └── app.ts            # 应用入口
├── scripts/              # 脚本
├── logs/                 # 日志文件
├── .env                  # 环境变量
├── .env.example          # 环境变量示例
├── package.json
├── tsconfig.json
└── nodemon.json
```

## 环境要求

- Node.js >= 18.0.0
- MongoDB >= 6.0.0
- Redis >= 6.0.0
- pnpm >= 8.0.0

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 配置环境变量

复制 `.env.example` 到 `.env` 并修改配置:

```bash
cp .env.example .env
```

### 3. 启动MongoDB和Redis

确保MongoDB和Redis服务已启动。

### 4. 初始化数据库

```bash
pnpm run init-db
```

### 5. 启动开发服务器

```bash
pnpm run dev
```

服务器将在 http://localhost:3000 启动

## 可用脚本

- `pnpm run dev` - 启动开发服务器(热重载)
- `pnpm run build` - 构建生产版本
- `pnpm run start` - 启动生产服务器
- `pnpm run init-db` - 初始化数据库(创建默认admin用户)

## API文档

### 认证接口

- `POST /api/v1/auth/login` - 用户登录
- `GET /api/v1/auth/userinfo` - 获取当前用户信息
- `POST /api/v1/auth/logout` - 用户登出

详细API文档请参考项目根目录的 `API接口设计文档.md`

## 默认账号

初始化数据库后,可使用以下账号登录:

- 用户名: `admin`
- 密码: `123456`

## 开发规范

- 使用TypeScript进行类型检查
- 遵循ESM模块规范
- 统一使用async/await处理异步
- 所有API返回统一格式
- 错误统一处理
- 日志统一记录

## License

MIT
