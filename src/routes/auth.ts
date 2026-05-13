import { Router } from 'express'
import authController from '../controllers/authController.js'
import { authenticate } from '../middlewares/auth.js'

const router = Router()

/**
 * @route   POST /api/v1/auth/login
 * @desc    用户登录
 * @access  Public
 */
router.post('/login', authController.login)

/**
 * @route   GET /api/v1/auth/userinfo
 * @desc    获取当前用户信息
 * @access  Private
 */
router.get('/userinfo', authenticate, authController.getUserInfo)

/**
 * @route   POST /api/v1/auth/logout
 * @desc    用户登出
 * @access  Private
 */
router.post('/logout', authenticate, authController.logout)

export default router
