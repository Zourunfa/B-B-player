/**
 * 错误处理工具
 */

export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: any
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export const ErrorCodes = {
  FILE_NOT_FOUND: 'FILE_NOT_FOUND',
  FILE_READ_ERROR: 'FILE_READ_ERROR',
  AUDIO_LOAD_ERROR: 'AUDIO_LOAD_ERROR',
  AUDIO_PLAY_ERROR: 'AUDIO_PLAY_ERROR',
  LYRICS_PARSE_ERROR: 'LYRICS_PARSE_ERROR',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const

export function handleError(error: unknown): string {
  console.error('Error occurred:', error)
  
  if (error instanceof AppError) {
    return error.message
  }
  
  if (error instanceof Error) {
    return error.message
  }
  
  return '发生未知错误'
}

export function createErrorMessage(code: string, details?: string): string {
  const messages: Record<string, string> = {
    [ErrorCodes.FILE_NOT_FOUND]: '文件未找到',
    [ErrorCodes.FILE_READ_ERROR]: '文件读取失败',
    [ErrorCodes.AUDIO_LOAD_ERROR]: '音频加载失败',
    [ErrorCodes.AUDIO_PLAY_ERROR]: '音频播放失败',
    [ErrorCodes.LYRICS_PARSE_ERROR]: '歌词解析失败',
    [ErrorCodes.PERMISSION_DENIED]: '权限被拒绝',
    [ErrorCodes.UNKNOWN_ERROR]: '未知错误',
  }
  
  const baseMessage = messages[code] || messages[ErrorCodes.UNKNOWN_ERROR]
  return details ? `${baseMessage}: ${details}` : baseMessage
}
