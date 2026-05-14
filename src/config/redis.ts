import Redis from 'ioredis'
import logger from '../utils/logger.js'

const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000)
    return delay
  },
  maxRetriesPerRequest: 3,
  lazyConnect: true
})

redis.on('connect', () => {
  logger.info('Redis connected')
})

redis.on('error', (err) => {
  logger.warn('Redis error (non-critical):', err.message)
})

redis.on('close', () => {
  logger.warn('Redis connection closed')
})

// 尝试连接但不阻塞
redis.connect().catch((err) => {
  logger.warn('Redis unavailable, some features may be limited:', err.message)
})

export default redis
