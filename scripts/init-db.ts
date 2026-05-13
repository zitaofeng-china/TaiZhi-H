import dotenv from 'dotenv'
import mongoose from 'mongoose'
import User, { UserStatus } from '../src/models/User.js'

// 加载环境变量
dotenv.config()

const initDatabase = async () => {
  try {
    console.log('开始初始化数据库...')

    // 连接数据库
    await mongoose.connect(process.env.MONGODB_URI as string)
    console.log('数据库连接成功')

    // 检查admin用户是否已存在
    const existingAdmin = await User.findOne({ username: 'admin' })
    
    if (existingAdmin) {
      console.log('Admin用户已存在,跳过创建')
      await mongoose.connection.close()
      process.exit(0)
    }

    // 创建admin用户
    const adminUser = new User({
      username: 'admin',
      password: '123456', // 密码会在save时自动加密
      email: 'admin@taizhi.com',
      phone: '13800138000',
      status: UserStatus.ACTIVE,
      roles: ['admin', 'user']
    })

    await adminUser.save()
    console.log('✓ Admin用户创建成功')
    console.log('  用户名: admin')
    console.log('  密码: 123456')
    console.log('  邮箱: admin@taizhi.com')
    console.log('  角色: admin, user')

    // 关闭数据库连接
    await mongoose.connection.close()
    console.log('数据库初始化完成')
    process.exit(0)
  } catch (error) {
    console.error('数据库初始化失败:', error)
    await mongoose.connection.close()
    process.exit(1)
  }
}

// 运行初始化
initDatabase()
