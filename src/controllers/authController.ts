import { Request, Response, NextFunction } from 'express'
import authService from '../services/authService.js'
import { Response as ApiResponse } from '../utils/response.js'
import logger from '../utils/logger.js'
import redis from '../config/redis.js'

class AuthController {
  /**
   * 用户登录
   */
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { username, password } = req.body

      // 参数验证
      if (!username || !password) {
        return res.status(400).json(
          ApiResponse.error('用户名和密码不能为空', 400)
        )
      }

      if (username.length < 3 || username.length > 20) {
        return res.status(400).json(
          ApiResponse.error('用户名长度在 3 到 20 个字符', 400)
        )
      }

      if (password.length < 6 || password.length > 20) {
        return res.status(400).json(
          ApiResponse.error('密码长度在 6 到 20 个字符', 400)
        )
      }

      // 验证用户凭证
      const user = await authService.validateCredentials(username, password)
      
      if (!user) {
        return res.status(401).json(
          ApiResponse.error('用户名或密码错误', 401)
        )
      }

      // 生成token和用户信息
      const loginResult = await authService.generateLoginResponse(user)

      // 获取客户端IP
      const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || 
                 req.socket.remoteAddress || 
                 'unknown'

      // 更新登录信息(异步,不等待)
      authService.updateLoginInfo(user._id.toString(), ip).catch(err => {
        logger.error('Failed to update login info:', err)
      })

      logger.info(`User logged in successfully: ${username}`)

      res.json(ApiResponse.success(loginResult, '登录成功'))
    } catch (error) {
      logger.error('Login error:', error)
      next(error)
    }
  }

  /**
   * 获取当前用户信息
   */
  async getUserInfo(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId

      if (!userId) {
        return res.status(401).json(
          ApiResponse.error('未授权访问', 401)
        )
      }

      // 查询用户信息
      const user = await authService.getUserById(userId)

      if (!user) {
        return res.status(404).json(
          ApiResponse.error('用户不存在', 404)
        )
      }

      // 构造返回数据
      const userInfo = {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        status: user.status
      }

      res.json(ApiResponse.success({
        userInfo,
        roles: user.roles
      }, '获取用户信息成功'))
    } catch (error) {
      logger.error('Get user info error:', error)
      next(error)
    }
  }

  /**
   * 用户登出
   */
  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '')
      const userId = req.user?.userId

      if (!token || !userId) {
        return res.status(401).json(
          ApiResponse.error('未授权访问', 401)
        )
      }

      // 将token加入黑名单(Redis)
      // token过期时间为24小时,黑名单也设置为24小时
      const expiresIn = 24 * 60 * 60 // 24小时(秒)
      try {
        await redis.setex(`blacklist:${token}`, expiresIn, '1')
      } catch (err) {
        logger.warn('Redis unavailable, token blacklist not updated')
      }

      logger.info(`User logged out: ${userId}`)

      res.json(ApiResponse.success(null, '登出成功'))
    } catch (error) {
      logger.error('Logout error:', error)
      next(error)
    }
  }
}

export default new AuthController()
