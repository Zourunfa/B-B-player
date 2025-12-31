<template>
  <div class="lyrics-display card p-6">
    <h2 class="text-2xl font-bold mb-6 flex items-center gap-2">
      <span class="text-gradient">📝</span>
      歌词
    </h2>
    
    <div v-if="lyrics.length === 0" class="text-center py-16">
      <div class="text-6xl mb-4 opacity-50">🎤</div>
      <p class="text-gray-400 text-lg">
        {{ currentTrack ? '暂无歌词' : '未播放曲目' }}
      </p>
    </div>
    
    <div v-else ref="lyricsContainer" class="lyrics-container max-h-[500px] overflow-y-auto pr-2">
      <div
        v-for="(line, index) in lyrics"
        :key="index"
        :ref="el => { if (index === activeLyricIndex) activeLyricRef = el as HTMLElement }"
        :class="[
          'lyric-line py-3 px-4 rounded-lg transition-all duration-500',
          index === activeLyricIndex
            ? 'text-white font-bold text-xl scale-110 bg-gradient-to-r from-red-600/20 to-transparent'
            : 'text-gray-500 text-base hover:text-gray-400'
        ]"
      >
        {{ line.text }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import { usePlayerStore } from '@/stores/player'

const playerStore = usePlayerStore()

const lyrics = computed(() => playerStore.lyrics)
const activeLyricIndex = computed(() => playerStore.activeLyricIndex)
const currentTrack = computed(() => playerStore.currentTrack)

const lyricsContainer = ref<HTMLElement | null>(null)
const activeLyricRef = ref<HTMLElement | null>(null)

// 自动滚动到当前歌词
watch(activeLyricIndex, async () => {
  if (activeLyricIndex.value >= 0) {
    await nextTick()
    
    if (activeLyricRef.value && lyricsContainer.value) {
      const container = lyricsContainer.value
      const element = activeLyricRef.value
      
      // 计算滚动位置，使当前歌词居中
      const containerHeight = container.clientHeight
      const elementTop = element.offsetTop
      const elementHeight = element.clientHeight
      
      const scrollTop = elementTop - (containerHeight / 2) + (elementHeight / 2)
      
      container.scrollTo({
        top: scrollTop,
        behavior: 'smooth'
      })
    }
  }
})
</script>

<style scoped>
.lyrics-display {
  animation: fadeIn 0.5s ease-out;
}

.lyric-line {
  text-align: center;
  cursor: default;
}

.lyric-line:not(.text-white) {
  opacity: 0.6;
}
</style>
