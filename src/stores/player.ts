/**
 * 播放器状态管理 Store
 * 使用 Pinia 管理播放器的全局状态
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AudioTrack, LyricLine } from '@/types'
import { PlayMode } from '@/types'
import { publicMusicService } from '@/services/PublicMusicService'
import { lyricsService } from '@/services/LyricsService'
import { audioService } from '@/services/AudioService'

const VOLUME_STORAGE_KEY = 'music-player-volume'
const PLAY_MODE_STORAGE_KEY = 'music-player-play-mode'
const DEFAULT_VOLUME = 80

export const usePlayerStore = defineStore('player', () => {
  // ========== State ==========
  
  /** 播放列表 */
  const tracks = ref<AudioTrack[]>([])
  
  /** 当前曲目索引 */
  const currentTrackIndex = ref<number>(-1)
  
  /** 播放状态 */
  const isPlaying = ref<boolean>(false)
  
  /** 当前播放时间（秒） */
  const currentTime = ref<number>(0)
  
  /** 总时长（秒） */
  const duration = ref<number>(0)
  
  /** 音量 (0-100) */
  const volume = ref<number>(DEFAULT_VOLUME)
  
  /** 当前歌词 */
  const lyrics = ref<LyricLine[]>([])
  
  /** 当前文件夹路径 */
  const currentFolder = ref<string | null>(null)

  /** 播放模式 */
  const playMode = ref<PlayMode>(PlayMode.LOOP)

  /** 随机播放的历史索引 */
  const shuffleHistory = ref<number[]>([])

  // ========== Computed ==========
  
  /** 当前曲目 */
  const currentTrack = computed<AudioTrack | null>(() => {
    if (currentTrackIndex.value >= 0 && currentTrackIndex.value < tracks.value.length) {
      return tracks.value[currentTrackIndex.value]
    }
    return null
  })
  
  /** 是否有上一曲 */
  const hasPrevious = computed<boolean>(() => {
    return currentTrackIndex.value > 0
  })
  
  /** 是否有下一曲 */
  const hasNext = computed<boolean>(() => {
    return currentTrackIndex.value < tracks.value.length - 1
  })
  
  /** 当前活动歌词索引 */
  const activeLyricIndex = computed<number>(() => {
    return lyricsService.getActiveLyricIndex(lyrics.value, currentTime.value)
  })

  // ========== Actions ==========
  
  /**
   * 加载 public/mp3 文件夹中的音频文件
   */
  async function loadMusicLibrary(): Promise<void> {
    try {
      const audioFiles = await publicMusicService.getMusicList()
      tracks.value = audioFiles
      
      // 检查歌词
      for (const track of tracks.value) {
        track.hasLyrics = await publicMusicService.checkLyricsExists(track.path)
      }
      
      console.log(`已加载 ${audioFiles.length} 个音频文件`)
    } catch (error) {
      console.error('加载音乐库失败:', error)
      throw error
    }
  }
  
  /**
   * 加载文件夹中的音频文件（保留兼容性）
   */
  async function loadFolder(_folderPath: string): Promise<void> {
    // 现在直接加载 public/mp3
    return loadMusicLibrary()
  }
  
  /**
   * 播放指定索引的曲目
   */
  async function playTrack(index: number): Promise<void> {
    if (index < 0 || index >= tracks.value.length) {
      console.warn('无效的曲目索引:', index)
      return
    }
    
    try {
      const track = tracks.value[index]
      console.log('尝试播放曲目:', track.name, '路径:', track.path)
      
      // 加载音频文件
      await audioService.load(track.path)
      console.log('音频加载成功')
      
      // 更新状态
      currentTrackIndex.value = index
      duration.value = audioService.getDuration()
      currentTime.value = 0
      console.log('音频时长:', duration.value)
      
      // 加载歌词
      await loadLyrics(track.path)
      
      // 开始播放
      audioService.play()
      isPlaying.value = true
      
      console.log('正在播放:', track.name)
    } catch (error) {
      console.error('播放曲目失败:', error)
      alert(`播放失败: ${error instanceof Error ? error.message : '未知错误'}`)
      throw error
    }
  }
  
  /**
   * 播放当前曲目
   */
  function play(): void {
    if (currentTrack.value) {
      audioService.play()
      isPlaying.value = true
    }
  }
  
  /**
   * 暂停播放
   */
  function pause(): void {
    audioService.pause()
    isPlaying.value = false
  }
  
  /**
   * 播放下一曲
   */
  async function next(): Promise<void> {
    if (tracks.value.length === 0) return

    let nextIndex: number

    switch (playMode.value) {
      case PlayMode.SINGLE:
        // 单曲循环，重新播放当前曲目
        nextIndex = currentTrackIndex.value
        break

      case PlayMode.SHUFFLE:
        // 随机播放
        nextIndex = getRandomTrackIndex()
        break

      case PlayMode.LOOP:
        // 列表循环
        if (currentTrackIndex.value >= tracks.value.length - 1) {
          nextIndex = 0
        } else {
          nextIndex = currentTrackIndex.value + 1
        }
        break

      case PlayMode.SEQUENCE:
      default:
        // 顺序播放
        if (hasNext.value) {
          nextIndex = currentTrackIndex.value + 1
        } else {
          // 到达列表末尾，停止播放
          pause()
          console.log('已到达播放列表末尾')
          return
        }
        break
    }

    await playTrack(nextIndex)
  }

  /**
   * 获取随机曲目索引（避免重复）
   */
  function getRandomTrackIndex(): number {
    if (tracks.value.length === 1) {
      return 0
    }

    // 如果历史记录太长，清空一部分
    if (shuffleHistory.value.length >= tracks.value.length) {
      shuffleHistory.value = shuffleHistory.value.slice(-Math.floor(tracks.value.length / 2))
    }

    let randomIndex: number
    let attempts = 0
    const maxAttempts = 50

    do {
      randomIndex = Math.floor(Math.random() * tracks.value.length)
      attempts++
    } while (
      shuffleHistory.value.includes(randomIndex) &&
      attempts < maxAttempts
    )

    shuffleHistory.value.push(randomIndex)
    return randomIndex
  }
  
  /**
   * 播放上一曲
   */
  async function previous(): Promise<void> {
    if (hasPrevious.value) {
      await playTrack(currentTrackIndex.value - 1)
    }
  }
  
  /**
   * 跳转到指定时间
   */
  function seek(time: number): void {
    audioService.seek(time)
    currentTime.value = time
  }
  
  /**
   * 设置音量
   */
  function setVolume(newVolume: number): void {
    // 限制在 0-100 范围内
    const clampedVolume = Math.max(0, Math.min(100, newVolume))
    volume.value = clampedVolume
    audioService.setVolume(clampedVolume)
    saveVolumeToStorage()
  }
  
  /**
   * 更新当前播放时间
   */
  function updateCurrentTime(time: number): void {
    currentTime.value = time
  }
  
  /**
   * 加载歌词
   */
  async function loadLyrics(trackPath: string): Promise<void> {
    try {
      const lyricsContent = await publicMusicService.readLyricsFile(trackPath)
      
      if (lyricsContent) {
        lyrics.value = lyricsService.parseLRC(lyricsContent)
        console.log(`已加载 ${lyrics.value.length} 行歌词`)
      } else {
        lyrics.value = []
        console.log('未找到歌词文件')
      }
    } catch (error) {
      console.error('加载歌词失败:', error)
      lyrics.value = []
    }
  }
  
  /**
   * 切换播放模式
   */
  function togglePlayMode(): void {
    const modes = [PlayMode.LOOP, PlayMode.SINGLE, PlayMode.SHUFFLE, PlayMode.SEQUENCE]
    const currentIndex = modes.indexOf(playMode.value)
    const nextIndex = (currentIndex + 1) % modes.length
    playMode.value = modes[nextIndex]
    savePlayModeToStorage()

    // 切换到随机模式时，清空历史
    if (playMode.value === PlayMode.SHUFFLE) {
      shuffleHistory.value = []
    }

    console.log('播放模式:', getPlayModeName())
  }

  /**
   * 获取播放模式名称
   */
  function getPlayModeName(): string {
    const names = {
      [PlayMode.LOOP]: '列表循环',
      [PlayMode.SINGLE]: '单曲循环',
      [PlayMode.SHUFFLE]: '随机播放',
      [PlayMode.SEQUENCE]: '顺序播放',
    }
    return names[playMode.value]
  }

  /**
   * 保存播放模式到本地存储
   */
  function savePlayModeToStorage(): void {
    try {
      localStorage.setItem(PLAY_MODE_STORAGE_KEY, playMode.value)
    } catch (error) {
      console.error('保存播放模式失败:', error)
    }
  }

  /**
   * 从本地存储加载播放模式
   */
  function loadPlayModeFromStorage(): void {
    try {
      const savedMode = localStorage.getItem(PLAY_MODE_STORAGE_KEY)
      if (savedMode && Object.values(PlayMode).includes(savedMode as PlayMode)) {
        playMode.value = savedMode as PlayMode
      }
    } catch (error) {
      console.error('加载播放模式失败:', error)
    }
  }
  
  /**
   * 保存音量到本地存储
   */
  function saveVolumeToStorage(): void {
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, volume.value.toString())
    } catch (error) {
      console.error('保存音量失败:', error)
    }
  }

  /**
   * 从本地存储加载音量
   */
  function loadVolumeFromStorage(): void {
    try {
      const savedVolume = localStorage.getItem(VOLUME_STORAGE_KEY)
      if (savedVolume !== null) {
        const parsedVolume = parseInt(savedVolume, 10)
        if (!isNaN(parsedVolume)) {
          setVolume(parsedVolume)
        }
      }
    } catch (error) {
      console.error('加载音量失败:', error)
    }
  }
  
  /**
   * 初始化播放器
   */
  function initialize(): void {
    // 加载保存的音量和播放模式
    loadVolumeFromStorage()
    loadPlayModeFromStorage()
    
    // 自动加载音乐库
    loadMusicLibrary()
    
    // 设置音频事件监听
    audioService.onTimeUpdate((time) => {
      updateCurrentTime(time)
    })
    
    audioService.onEnded(() => {
      // 播放结束，自动播放下一曲
      next()
    })
    
    console.log('播放器已初始化')
  }

  return {
    // State
    tracks,
    currentTrackIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    lyrics,
    currentFolder,
    playMode,
    
    // Computed
    currentTrack,
    hasPrevious,
    hasNext,
    activeLyricIndex,
    
    // Actions
    loadMusicLibrary,
    loadFolder,
    playTrack,
    play,
    pause,
    next,
    previous,
    seek,
    setVolume,
    updateCurrentTime,
    loadLyrics,
    togglePlayMode,
    getPlayModeName,
    saveVolumeToStorage,
    loadVolumeFromStorage,
    savePlayModeToStorage,
    loadPlayModeFromStorage,
    initialize,
  }
})
