import { describe, it, expect } from 'vitest'
import {
  isSupportedAudioFormat,
  generateTrackId,
  extractFileName,
  extractFileExtension,
  formatTime,
  parseTime,
  SUPPORTED_AUDIO_FORMATS,
} from './index'

describe('Audio Format Utils', () => {
  describe('isSupportedAudioFormat', () => {
    it('should return true for supported formats', () => {
      expect(isSupportedAudioFormat('.mp3')).toBe(true)
      expect(isSupportedAudioFormat('.flac')).toBe(true)
      expect(isSupportedAudioFormat('.wav')).toBe(true)
      expect(isSupportedAudioFormat('.ogg')).toBe(true)
    })

    it('should be case insensitive', () => {
      expect(isSupportedAudioFormat('.MP3')).toBe(true)
      expect(isSupportedAudioFormat('.FLAC')).toBe(true)
    })

    it('should return false for unsupported formats', () => {
      expect(isSupportedAudioFormat('.txt')).toBe(false)
      expect(isSupportedAudioFormat('.mp4')).toBe(false)
      expect(isSupportedAudioFormat('.avi')).toBe(false)
    })
  })

  describe('generateTrackId', () => {
    it('should generate consistent IDs for same path', () => {
      const path = '/music/song.mp3'
      const id1 = generateTrackId(path)
      const id2 = generateTrackId(path)
      expect(id1).toBe(id2)
    })

    it('should generate different IDs for different paths', () => {
      const id1 = generateTrackId('/music/song1.mp3')
      const id2 = generateTrackId('/music/song2.mp3')
      expect(id1).not.toBe(id2)
    })

    it('should generate valid string IDs', () => {
      const id = generateTrackId('/music/song.mp3')
      expect(typeof id).toBe('string')
      expect(id.length).toBeGreaterThan(0)
    })
  })

  describe('extractFileName', () => {
    it('should extract filename without extension', () => {
      expect(extractFileName('/music/song.mp3')).toBe('song')
      expect(extractFileName('C:\\Music\\album\\track.flac')).toBe('track')
    })

    it('should handle files without extension', () => {
      expect(extractFileName('/music/song')).toBe('song')
    })

    it('should handle files with multiple dots', () => {
      expect(extractFileName('/music/my.favorite.song.mp3')).toBe('my.favorite.song')
    })
  })

  describe('extractFileExtension', () => {
    it('should extract file extension', () => {
      expect(extractFileExtension('/music/song.mp3')).toBe('.mp3')
      expect(extractFileExtension('track.flac')).toBe('.flac')
    })

    it('should return empty string for files without extension', () => {
      expect(extractFileExtension('/music/song')).toBe('')
    })

    it('should handle files with multiple dots', () => {
      expect(extractFileExtension('my.song.mp3')).toBe('.mp3')
    })
  })

  describe('formatTime', () => {
    it('should format seconds to mm:ss', () => {
      expect(formatTime(0)).toBe('00:00')
      expect(formatTime(30)).toBe('00:30')
      expect(formatTime(60)).toBe('01:00')
      expect(formatTime(90)).toBe('01:30')
      expect(formatTime(3661)).toBe('61:01')
    })

    it('should handle invalid inputs', () => {
      expect(formatTime(-1)).toBe('00:00')
      expect(formatTime(NaN)).toBe('00:00')
      expect(formatTime(Infinity)).toBe('00:00')
    })

    it('should pad single digits with zero', () => {
      expect(formatTime(5)).toBe('00:05')
      expect(formatTime(65)).toBe('01:05')
    })
  })

  describe('parseTime', () => {
    it('should parse mm:ss format', () => {
      expect(parseTime('00:00')).toBe(0)
      expect(parseTime('00:30')).toBe(30)
      expect(parseTime('01:00')).toBe(60)
      expect(parseTime('01:30')).toBe(90)
    })

    it('should parse mm:ss.xx format', () => {
      expect(parseTime('00:30.50')).toBe(30.5)
      expect(parseTime('01:15.75')).toBe(75.75)
    })

    it('should handle invalid formats', () => {
      expect(parseTime('invalid')).toBe(0)
      expect(parseTime('1:2:3')).toBe(0)
      expect(parseTime('')).toBe(0)
    })

    it('should handle invalid numbers', () => {
      expect(parseTime('aa:bb')).toBe(0)
      expect(parseTime('01:xx')).toBe(0)
    })
  })
})

describe('Constants', () => {
  it('should have correct supported formats', () => {
    expect(SUPPORTED_AUDIO_FORMATS).toEqual(['.mp3', '.flac', '.wav', '.ogg'])
  })
})
