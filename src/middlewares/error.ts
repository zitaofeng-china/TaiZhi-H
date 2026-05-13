import { Request, Response, NextFunction } from 'express'
import logger from '../utils/logger.js'
import { Response as ApiResponse } from '../utils/response.js'

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error({
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method
  })

  const statusCode = err.statusCode || 500
  const message = err.message || '服务器错误'

  res.status(statusCode).json(
    ApiResponse.error(
      process.env.NODE_ENV === 'production' ? message : err.stack,
      statusCode
    )
  )
}
