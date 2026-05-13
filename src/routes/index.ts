import { Router } from 'express'
import authRoutes from './auth.js'

const router = Router()

// 认证路由
router.use('/auth', authRoutes)

// 健康检查路由
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  })
})

export default router
