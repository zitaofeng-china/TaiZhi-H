import { Request, Response, NextFunction } from 'express'
import { verifyToken, JwtPayload } from '../config/jwt.js'
import { Response as ApiResponse } from '../utils/response.js'
import redis from '../config/redis.js'

// 扩展Express Request类型
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload
    }
  }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader) {
      return res.status(401).json(ApiResponse.error('未授权', 401))
    }

    const token = authHeader.replace('Bearer ', '')

    if (!token) {
      return res.status(401).json(ApiResponse.error('Token格式错误', 401))
    }

    // 检查token是否在黑名单中
    try {
      const isBlacklisted = await redis.get(`blacklist:${token}`)
      if (isBlacklisted) {
        return res.status(401).json(ApiResponse.error('Token已失效', 401))
      }
    } catch (err) {
      // Redis不可用时跳过黑名单检查
      logger.warn('Redis unavailable, skipping blacklist check')
    }

    try {
      const decoded = verifyToken(token)
      req.user = decoded
      next()
    } catch (error: any) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json(ApiResponse.error('Token已过期', 401))
      }
      return res.status(401).json(ApiResponse.error('Token无效', 401))
    }
  } catch (error) {
    return res.status(401).json(ApiResponse.error('认证失败', 401))
  }
}
