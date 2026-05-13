export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T | null
  timestamp: number
}

export class Response {
  static success<T>(data: T, message = '操作成功'): ApiResponse<T> {
    return {
      code: 200,
      message,
      data,
      timestamp: Date.now()
    }
  }

  static error(message = '操作失败', code = 500): ApiResponse {
    return {
      code,
      message,
      data: null,
      timestamp: Date.now()
    }
  }
}
