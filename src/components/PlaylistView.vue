<template>
  <div class="playlist-view card p-6">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold flex items-center gap-2">
        <span class="text-gradient">📋</span>
        播放列表
      </h2>
      <span class="text-sm text-gray-400">共 {{ tracks.length }} 首</span>
    </div>
    
    <div v-if="tracks.length === 0" class="text-center py-16">
      <div class="text-6xl mb-4 opacity-50">🎵</div>
      <p class="text-gray-400 text-lg">暂无歌曲</p>
      <p class="text-sm text-gray-500 mt-2">请在 public/mp3 文件夹添加音乐文件</p>
    </div>
    
    <div v-else class="space-y-2 max-h-[500px] overflow-y-auto pr-2">
      <div
        v-for="(track, index) in tracks"
        :key="track.id"
        @click="handleTrackClick(index)"
        :class="[
          'track-item p-4 rounded-lg cursor-pointer transition-all duration-300 no-select',
          index === currentTrackIndex
            ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg scale-105'
            : 'glass hover:bg-gray-700/50'
        ]"
      >
        <div class="flex items-center gap-4">
          <!-- 序号或播放图标 -->
          <div class="flex-shrink-0 w-8 text-center">
            <span v-if="index === currentTrackIndex && isPlaying" class="playing-indicator text-lg">
              ▶
            </span>
            <span v-else class="text-gray-500 text-sm">
              {{ (index + 1).toString().padStart(2, '0') }}
            </span>
          </div>
          
          <!-- 歌曲信息 -->
          <div class="flex-1 min-w-0">
            <div class="font-medium truncate text-lg">
              {{ track.name }}
            </div>
            <div class="flex items-center gap-3 mt-1 text-xs opacity-75">
              <span class="px-2 py-0.5 bg-black/20 rounded">
                {{ track.extension.toUpperCase().replace('.', '') }}
              </span>
              <span v-if="track.hasLyrics" class="flex items-center gap-1">
                <span>♪</span>
                <span>歌词</span>
              </span>
            </div>
          </div>
          
          <!-- 时长占位 -->
          <div class="flex-shrink-0 text-sm text-gray-400">
            --:--
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePlayerStore } from '@/stores/player'

const playerStore = usePlayerStore()

const tracks = computed(() => playerStore.tracks)
const currentTrackIndex = computed(() => playerStore.currentTrackIndex)
const isPlaying = computed(() => playerStore.isPlaying)

async function handleTrackClick(index: number) {
  try {
    await playerStore.playTrack(index)
  } catch (error) {
    console.error('播放曲目失败:', error)
  }
}
</script>

<style scoped>
.playlist-view {
  animation: fadeIn 0.5s ease-out;
}

.track-item {
  position: relative;
  overflow: hidden;
}

.track-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(236, 65, 65, 0.1), transparent);
  transition: left 0.5s;
}

.track-item:hover::before {
  left: 100%;
}
</style>
