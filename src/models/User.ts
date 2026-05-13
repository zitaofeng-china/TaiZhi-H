import mongoose, { Document, Schema } from 'mongoose'
import bcrypt from 'bcryptjs'

// 用户状态枚举
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BANNED = 'banned'
}

// 用户接口
export interface IUser extends Document {
  username: string
  password: string
  email?: string
  phone?: string
  avatar?: string
  status: UserStatus
  roles: string[]
  lastLoginAt?: Date
  lastLoginIp?: string
  createdAt: Date
  updatedAt: Date
  comparePassword(candidatePassword: string): Promise<boolean>
}

// 用户Schema
const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, '用户名不能为空'],
      unique: true,
      trim: true,
      minlength: [3, '用户名至少3个字符'],
      maxlength: [20, '用户名最多20个字符'],
      index: true
    },
    password: {
      type: String,
      required: [true, '密码不能为空'],
      minlength: [6, '密码至少6个字符'],
      select: false // 默认查询不返回密码
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, '邮箱格式不正确'],
      index: true,
      sparse: true // 允许多个null值
    },
    phone: {
      type: String,
      trim: true,
      match: [/^1[3-9]\d{9}$/, '手机号格式不正确'],
      sparse: true
    },
    avatar: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: Object.values(UserStatus),
      default: UserStatus.ACTIVE,
      index: true
    },
    roles: {
      type: [String],
      default: ['user']
    },
    lastLoginAt: {
      type: Date
    },
    lastLoginIp: {
      type: String
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
)

// 密码加密中间件
userSchema.pre('save', async function (next) {
  // 只有密码被修改时才加密
  if (!this.isModified('password')) {
    return next()
  }

  try {
    // 生成salt并加密密码
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
    next()
  } catch (error: any) {
    next(error)
  }
})

// 密码比对方法
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  try {
    return await bcrypt.compare(candidatePassword, this.password)
  } catch (error) {
    return false
  }
}

// 创建复合索引
userSchema.index({ username: 1, status: 1 })
userSchema.index({ email: 1, status: 1 })

// 创建模型
const User = mongoose.model<IUser>('User', userSchema)

export default User
