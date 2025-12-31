/**
 * Tauri API 可用性检查工具
 */

/**
 * 检查是否在 Tauri 环境中运行
 */
export function isTauriEnvironment(): boolean {
  return '__TAURI__' in window
}

/**
 * 检查 Tauri API 是否可用
 */
export async function checkTauriAPIs(): Promise<{
  dialog: boolean
  fs: boolean
  path: boolean
}> {
  const result = {
    dialog: false,
    fs: false,
    path: false,
  }

  if (!isTauriEnvironment()) {
    console.warn('Not running in Tauri environment')
    return result
  }

  try {
    // 检查 dialog API
    const { open } = await import('@tauri-apps/api/dialog')
    result.dialog = typeof open === 'function'
  } catch (e) {
    console.error('Dialog API not available:', e)
  }

  try {
    // 检查 fs API
    const { readDir, readTextFile } = await import('@tauri-apps/api/fs')
    result.fs = typeof readDir === 'function' && typeof readTextFile === 'function'
  } catch (e) {
    console.error('FS API not available:', e)
  }

  try {
    // 检查 path API
    const { homeDir } = await import('@tauri-apps/api/path')
    result.path = typeof homeDir === 'function'
  } catch (e) {
    console.error('Path API not available:', e)
  }

  return result
}

/**
 * 打印 Tauri 环境信息
 */
export async function printTauriInfo(): Promise<void> {
  console.log('=== Tauri Environment Check ===')
  console.log('Is Tauri:', isTauriEnvironment())
  
  if (isTauriEnvironment()) {
    const apis = await checkTauriAPIs()
    console.log('Available APIs:', apis)
  }
}
