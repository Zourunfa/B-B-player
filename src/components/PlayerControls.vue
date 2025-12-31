<template>
  <div class="player-controls card p-8 glow-on-hover">
    <!-- 当前曲目信息 -->
    <div class="mb-8 text-center">
      <h3 v-if="currentTrack" class="text-3xl font-bold mb-2 text-gradient">
        {{ currentTrack.name }}
      </h3>
      <p v-else class="text-gray-500 text-xl">选择一首歌曲开始播放</p>
    </div>
    
    <!-- 进度条 -->
    <div class="mb-8">
      <input
        type="range"
        :value="currentTime"
        :max="duration || 100"
        @input="handleSeek"
        :disabled="!currentTrack"
        class="w-full h-1 rounded-lg cursor-pointer disabled:cursor-not-allowed"
        :style="{ '--progress': `${(currentTime / (duration || 100)) * 100}%` }"
      />
      
      <div class="flex justify-between text-sm text-gray-400 mt-3 px-1">
        <span class="font-mono">{{ formatTime(currentTime) }}</span>
        <span class="font-mono">{{ formatTime(duration) }}</span>
      </div>
    </div>
    
    <!-- 播放控制按钮 -->
    <div class="flex items-center justify-center gap-6 mb-8">
      <!-- 播放模式 -->
      <button
        @click="handleTogglePlayMode"
        class="p-3 rounded-full glass hover:bg-red-600/20 transition-all"
        :title="playModeName"
      >
        <svg v-if="playMode === 'loop'" class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>
        </svg>
        <svg v-else-if="playMode === 'single'" class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>
          <circle cx="12" cy="12" r="3" fill="var(--primary-color)"/>
        </svg>
        <svg v-else-if="playMode === 'shuffle'" class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/>
        </svg>
        <svg v-else class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
        </svg>
      </button>
      
      <!-- 上一曲 -->
      <button
        @click="handlePrevious"
        :disabled="!hasPrevious"
        class="p-4 rounded-full glass hover:bg-red-600/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        title="上一曲"
      >
        <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
        </svg>
      </button>
      
      <!-- 播放/暂停 -->
      <button
        @click="handlePlayPause"
        :disabled="!currentTrack"
        class="p-6 rounded-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-2xl"
        :title="isPlaying ? '暂停' : '播放'"
      >
        <svg v-if="!isPlaying" class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z"/>
        </svg>
        <svg v-else class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M6 4h4v16H6zm8 0h4v16h-4z"/>
        </svg>
      </button>
      
      <!-- 下一曲 -->
      <button
        @click="handleNext"
        :disabled="!hasNext"
        class="p-4 rounded-full glass hover:bg-red-600/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        title="下一曲"
      >
        <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M16 18h2V6h-2zm-11-7l8.5-6v12z"/>
        </svg>
      </button>
      
      <!-- 音量图标 -->
      <button class="p-3 rounded-full glass hover:bg-red-600/20 transition-all">
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
        </svg>
      </button>
    </div>
    
    <!-- 音量控制 -->
    <div class="flex items-center gap-4 max-w-md mx-auto">
      <svg class="w-5 h-5 text-gray-400 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
        <path d="M7 9v6h4l5 5V4l-5 5H7z"/>
      </svg>
      
      <input
        type="range"
        :value="volume"
        min="0"
        max="100"
        @input="handleVolumeChange"
        class="flex-1 h-1 rounded-lg cursor-pointer"
        :style="{ '--progress': `${volume}%` }"
      />
      
      <span class="text-sm text-gray-400 w-12 text-right font-mono">{{ volume }}%</span>
    </div>
    
    <!-- 播放模式提示 -->
    <div class="text-center mt-4">
      <span class="text-xs text-gray-500">{{ playModeName }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePlayerStore } from '@/stores/player'
import { formatTime } from '@/types'

const playerStore = usePlayerStore()

const currentTrack = computed(() => playerStore.currentTrack)
const isPlaying = computed(() => playerStore.isPlaying)
const currentTime = computed(() => playerStore.currentTime)
const duration = computed(() => playerStore.duration)
const volume = computed(() => playerStore.volume)
const hasPrevious = computed(() => playerStore.hasPrevious)
const hasNext = computed(() => playerStore.hasNext)
const playMode = computed(() => playerStore.playMode)
const playModeName = computed(() => playerStore.getPlayModeName())

function handlePlayPause() {
  if (isPlaying.value) {
    playerStore.pause()
  } else {
    playerStore.play()
  }
}

function handlePrevious() {
  playerStore.previous()
}

function handleNext() {
  playerStore.next()
}

function handleTogglePlayMode() {
  playerStore.togglePlayMode()
}

function handleSeek(event: Event) {
  const target = event.target as HTMLInputElement
  const time = parseFloat(target.value)
  playerStore.seek(time)
}

function handleVolumeChange(event: Event) {
  const target = event.target as HTMLInputElement
  const newVolume = parseInt(target.value, 10)
  playerStore.setVolume(newVolume)
}
</script>

<style scoped>
.player-controls {
  animation: fadeIn 0.5s ease-out;
}
</style>
