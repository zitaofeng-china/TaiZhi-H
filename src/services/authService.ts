import User, { IUser, UserStatus } from '../models/User.js'
import { generateToken } from '../config/jwt.js'
import logger from '../utils/logger.js'

export interface LoginResult {
  token: string
  userInfo: {
    id: string
    username: string
    email?: string
    phone?: string
    avatar?: string
    status: string
  }
  roles: string[]
}

class AuthService {
  /**
   * 验证用户凭证
   */
  async validateCredentials(username: string, password: string): Promise<IUser | null> {
    try {
      // 查询用户(包含密码字段)
      const user = await User.findOne({ username }).select('+password')
      
      if (!user) {
        logger.warn(`Login attempt with non-existent username: ${username}`)
        return null
      }

      // 检查用户状态
      if (user.status !== UserStatus.ACTIVE) {
        logger.warn(`Login attempt with inactive user: ${username}, status: ${user.status}`)
        return null
      }

      // 验证密码
      const isPasswordValid = await user.comparePassword(password)
      if (!isPasswordValid) {
        logger.warn(`Login attempt with invalid password for user: ${username}`)
        return null
      }

      return user
    } catch (error) {
      logger.error('Error validating credentials:', error)
      throw error
    }
  }

  /**
   * 生成登录响应数据
   */
  async generateLoginResponse(user: IUser): Promise<LoginResult> {
    try {
      // 生成JWT token
      const token = generateToken({
        userId: user._id.toString(),
        username: user.username,
        roles: user.roles
      })

      // 构造用户信息(不包含密码)
      const userInfo = {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        status: user.status
      }

      return {
        token,
        userInfo,
        roles: user.roles
      }
    } catch (error) {
      logger.error('Error generating login response:', error)
      throw error
    }
  }

  /**
   * 更新登录信息
   */
  async updateLoginInfo(userId: string, ip: string): Promise<void> {
    try {
      await User.findByIdAndUpdate(userId, {
        lastLoginAt: new Date(),
        lastLoginIp: ip
      })
      
      logger.info(`User login info updated: ${userId}`)
    } catch (error) {
      logger.error('Error updating login info:', error)
      // 不抛出错误,登录信息更新失败不应影响登录流程
    }
  }

  /**
   * 根据用户ID获取用户信息
   */
  async getUserById(userId: string): Promise<IUser | null> {
    try {
      const user = await User.findById(userId)
      return user
    } catch (error) {
      logger.error('Error getting user by id:', error)
      throw error
    }
  }
}

export default new AuthService()
