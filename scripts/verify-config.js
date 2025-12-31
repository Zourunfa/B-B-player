#!/usr/bin/env node

/**
 * 验证 Tauri 配置是否正确
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const configPath = path.join(__dirname, '../src-tauri/tauri.conf.json')

console.log('🔍 验证 Tauri 配置...\n')

try {
  const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'))
  
  let hasErrors = false
  
  // 检查文件系统权限
  console.log('📁 文件系统权限:')
  const fs_config = config.tauri.allowlist.fs
  if (fs_config.readDir && fs_config.readFile && fs_config.readTextFile && fs_config.exists) {
    console.log('  ✓ 所有必需的文件系统权限已启用')
  } else {
    console.log('  ✗ 缺少必需的文件系统权限')
    hasErrors = true
  } 
  
  // 检查对话框权限
  console.log('\n💬 对话框权限:')
  if (config.tauri.allowlist.dialog.open) {
    console.log('  ✓ 文件夹选择对话框已启用')
  } else {
    console.log('  ✗ 文件夹选择对话框未启用')
    hasErrors = true
  }
  
  // 检查协议权限
  console.log('\n🔗 协议权限:')
  if (config.tauri.allowlist.protocol.asset) {
    console.log('  ✓ Asset 协议已启用')
  } else {
    console.log('  ✗ Asset 协议未启用')
    hasErrors = true
  }
  
  // 检查访问范围
  console.log('\n🔒 访问范围:')
  const scopes = fs_config.scope || []
  console.log('  文件系统:', scopes.join(', '))
  
  const assetScopes = config.tauri.allowlist.protocol.assetScope || []
  console.log('  Asset 协议:', assetScopes.join(', '))
  
  // 检查窗口配置
  console.log('\n🪟 窗口配置:')
  const window = config.tauri.windows[0]
  console.log(`  尺寸: ${window.width}x${window.height}`)
  console.log(`  最小尺寸: ${window.minWidth}x${window.minHeight}`)
  console.log(`  可调整大小: ${window.resizable ? '是' : '否'}`)
  
  if (hasErrors) {
    console.log('\n❌ 配置验证失败')
    process.exit(1)
  } else {
    console.log('\n✅ 配置验证通过')
  }
  
} catch (error) {
  console.error('❌ 读取配置文件失败:', error.message)
  process.exit(1)
}
