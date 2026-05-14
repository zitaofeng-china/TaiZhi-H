import express, { Application } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import dotenv from 'dotenv'
import connectDB from './config/database.js'
import redis from './config/redis.js'
import logger from './utils/logger.js'
import { requestLogger } from './middlewares/logger.js'
import { errorHandler } from './middlewares/error.js'
import routes from './routes/index.js'

// 加载环境变量
dotenv.config()

// 创建Express应用
const app: Application = express()

// 中间件配置
app.use(helmet()) // 安全头
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true
})) // CORS
app.use(compression()) // 响应压缩
app.use(express.json({ limit: '10mb' })) // JSON解析
app.use(express.urlencoded({ extended: true, limit: '10mb' })) // URL编码解析
app.use(requestLogger) // 请求日志

// 注册路由
app.use('/api/v1', routes)

// 404处理
app.use((req, res) => {
  res.status(404).json({
    code: 404,
    message: '接口不存在',
    data: null,
    timestamp: new Date().toISOString()
  })
})

// 错误处理中间件(必须放在最后)
app.use(errorHandler)

// 启动服务器
const PORT = process.env.PORT || 3000

const startServer = async () => {
  try {
    // 连接数据库
    await connectDB()
    logger.info('Database connected successfully')

    // 测试Redis连接（不阻塞启动）
    redis.ping().then(() => {
      logger.info('Redis connected successfully')
    }).catch((err) => {
      logger.warn('Redis not available, logout feature will be limited:', err.message)
    })

    // 启动服务器
    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`)
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`)
      logger.info(`API Base URL: http://localhost:${PORT}/api/v1`)
    })
  } catch (error) {
    logger.error('Failed to start server:', error)
    process.exit(1)
  }
}

// 启动服务器
startServer()

// 优雅关闭
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received: closing HTTP server')
  process.exit(0)
})

export default app
