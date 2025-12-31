<template>
  <div class="file-selector bg-gray-800 rounded-lg p-4 mb-4">
    <div class="flex items-center justify-between">
      <div class="flex-1">
        <h2 class="text-lg font-semibold mb-2">选择音乐文件夹</h2>
        <p v-if="currentFolder" class="text-sm text-gray-400 truncate">
          {{ currentFolder }}
        </p>
        <p v-else class="text-sm text-gray-500">
          未选择文件夹
        </p>
      </div>
      
      <button
        @click="handleSelectFolder"
        :disabled="loading"
        class="ml-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg transition-colors"
      >
        {{ loading ? '扫描中...' : '选择文件夹' }}
      </button>
    </div>
    
    <div v-if="error" class="mt-3 p-3 bg-red-900/30 border border-red-700 rounded text-sm text-red-200">
      {{ error }}
    </div>
    
    <div v-if="trackCount > 0" class="mt-3 text-sm text-green-400">
      ✓ 已加载 {{ trackCount }} 首歌曲
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePlayerStore } from '@/stores/player'
import { fileService } from '@/services/FileService'

const playerStore = usePlayerStore()

const loading = ref(false)
const error = ref<string | null>(null)

const currentFolder = computed(() => playerStore.currentFolder)
const trackCount = computed(() => playerStore.tracks.length)

async function handleSelectFolder() {
  loading.value = true
  error.value = null
  
  try {
    // 打开文件夹选择对话框
    const folderPath = await fileService.selectFolder()
    
    if (folderPath) {
      // 加载文件夹中的音频文件
      await playerStore.loadFolder(folderPath)
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : '选择文件夹失败'
    console.error('选择文件夹失败:', err)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.file-selector {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}
</style>
