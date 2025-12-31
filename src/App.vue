<template>
  <div class="min-h-screen text-white">
    <div class="container mx-auto p-4 md:p-6 max-w-7xl">
      <!-- 标题 -->
      <header class="mb-8 text-center fade-in">
        <h1 class="text-5xl md:text-6xl font-bold mb-3">
          <span class="text-gradient">🎵 音乐播放器</span>
        </h1>
        <p class="text-gray-400 text-lg">
          {{ trackCount }} 首歌曲 · 享受音乐时光
        </p>
      </header>
      
      <!-- 主内容区域 -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <!-- 播放列表 - 占2列 -->
        <div class="lg:col-span-2 slide-in">
          <PlaylistView />
        </div>
        
        <!-- 歌词显示 - 占1列 -->
        <div class="slide-in" style="animation-delay: 0.1s">
          <LyricsDisplay />
        </div>
      </div>
      
      <!-- 播放控制器 - 固定在底部 -->
      <div class="slide-in" style="animation-delay: 0.2s">
        <PlayerControls />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { usePlayerStore } from '@/stores/player'
import PlaylistView from '@/components/PlaylistView.vue'
import PlayerControls from '@/components/PlayerControls.vue'
import LyricsDisplay from '@/components/LyricsDisplay.vue'

const playerStore = usePlayerStore()

const trackCount = computed(() => playerStore.tracks.length)

onMounted(() => {
  // 初始化播放器（会自动加载音乐库）
  playerStore.initialize()
})
</script>

<style>
/* 全局样式已在 style.css 中定义 */
</style>
