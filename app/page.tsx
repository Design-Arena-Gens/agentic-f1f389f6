'use client'

import { useState, useEffect, useRef } from 'react'

type CleaningMode = 'auto' | 'manual' | 'vibration' | null

export default function Home() {
  const [mode, setMode] = useState<CleaningMode>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [frequency, setFrequency] = useState(165)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(50)

  const audioContextRef = useRef<AudioContext | null>(null)
  const oscillatorRef = useRef<OscillatorNode | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    return () => {
      stopSound()
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    return audioContextRef.current
  }

  const playSound = (freq: number) => {
    stopSound()

    const audioContext = initAudioContext()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(freq, audioContext.currentTime)
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.start()

    oscillatorRef.current = oscillator
    gainNodeRef.current = gainNode
    setIsPlaying(true)
  }

  const stopSound = () => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop()
      oscillatorRef.current.disconnect()
      oscillatorRef.current = null
    }
    if (gainNodeRef.current) {
      gainNodeRef.current.disconnect()
      gainNodeRef.current = null
    }
    setIsPlaying(false)
  }

  const startAutoCleaning = () => {
    setMode('auto')
    setProgress(0)
    setDuration(50)

    let currentProgress = 0
    const frequencies = [165, 250, 300, 350, 400, 450, 500]
    let freqIndex = 0

    playSound(frequencies[freqIndex])

    intervalRef.current = setInterval(() => {
      currentProgress += 2
      setProgress(currentProgress)

      if (currentProgress % 14 === 0) {
        freqIndex = (freqIndex + 1) % frequencies.length
        stopSound()
        playSound(frequencies[freqIndex])
      }

      if (currentProgress >= 100) {
        stopCleaning()
      }
    }, 1000)
  }

  const startManualCleaning = () => {
    setMode('manual')
    playSound(frequency)
  }

  const startVibration = () => {
    setMode('vibration')
    setProgress(0)
    setDuration(30)

    if ('vibrate' in navigator) {
      let currentProgress = 0

      intervalRef.current = setInterval(() => {
        navigator.vibrate(200)
        currentProgress += 3.33
        setProgress(currentProgress)

        if (currentProgress >= 100) {
          stopCleaning()
        }
      }, 1000)
    } else {
      alert('Vibration is not supported on this device')
      setMode(null)
    }
  }

  const stopCleaning = () => {
    stopSound()
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    if (mode === 'vibration') {
      navigator.vibrate(0)
    }
    setIsPlaying(false)
    setMode(null)
    setProgress(0)
  }

  const handleFrequencyChange = (newFreq: number) => {
    setFrequency(newFreq)
    if (isPlaying && mode === 'manual') {
      playSound(newFreq)
    }
  }

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            🔊 Speaker Cleaner
          </h1>
          <p className="text-white/90 text-lg">
            Remove Water & Dust from Your Speaker
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-10 mb-6">
          {/* Speaker Visualization */}
          <div className="flex justify-center mb-8">
            <div className={`relative w-48 h-48 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center ${
              isPlaying ? 'animate-pulse-slow' : ''
            }`}>
              <div className="w-40 h-40 rounded-full bg-white flex items-center justify-center">
                <div className={`w-32 h-32 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center ${
                  isPlaying ? 'animate-spin-slow' : ''
                }`}>
                  <span className="text-6xl">
                    {mode === 'vibration' ? '📳' : '🔊'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          {(mode === 'auto' || mode === 'vibration') && (
            <div className="mb-8">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Cleaning Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-center text-sm text-gray-500 mt-2">
                Estimated time: {duration} seconds
              </p>
            </div>
          )}

          {/* Manual Mode Frequency Slider */}
          {mode === 'manual' && (
            <div className="mb-8">
              <label className="block text-center text-lg font-semibold text-gray-700 mb-4">
                Frequency: {frequency} Hz
              </label>
              <input
                type="range"
                min="100"
                max="800"
                value={frequency}
                onChange={(e) => handleFrequencyChange(Number(e.target.value))}
                className="w-full h-3 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>100 Hz</span>
                <span>800 Hz</span>
              </div>
            </div>
          )}

          {/* Mode Selection */}
          {!mode && (
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <button
                onClick={startAutoCleaning}
                className="p-6 rounded-2xl bg-gradient-to-br from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white transition-all transform hover:scale-105 shadow-lg"
              >
                <div className="text-4xl mb-3">⚡</div>
                <h3 className="font-bold text-lg mb-2">AUTO CLEAN</h3>
                <p className="text-sm text-white/90">
                  Automated 50-second cleaning process
                </p>
              </button>

              <button
                onClick={startManualCleaning}
                className="p-6 rounded-2xl bg-gradient-to-br from-secondary to-secondary/80 hover:from-secondary/90 hover:to-secondary/70 text-white transition-all transform hover:scale-105 shadow-lg"
              >
                <div className="text-4xl mb-3">🎛️</div>
                <h3 className="font-bold text-lg mb-2">MANUAL CLEAN</h3>
                <p className="text-sm text-white/90">
                  Select custom frequency for targeted cleaning
                </p>
              </button>

              <button
                onClick={startVibration}
                className="p-6 rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 hover:from-purple-500 hover:to-purple-700 text-white transition-all transform hover:scale-105 shadow-lg"
              >
                <div className="text-4xl mb-3">📳</div>
                <h3 className="font-bold text-lg mb-2">VIBRATION MODE</h3>
                <p className="text-sm text-white/90">
                  Use vibrations to dislodge dust and water
                </p>
              </button>
            </div>
          )}

          {/* Stop Button */}
          {mode && (
            <div className="flex justify-center">
              <button
                onClick={stopCleaning}
                className="px-8 py-4 rounded-full bg-red-500 hover:bg-red-600 text-white font-bold text-lg transition-all transform hover:scale-105 shadow-lg"
              >
                🛑 STOP CLEANING
              </button>
            </div>
          )}
        </div>

        {/* Features */}
        <div className="bg-white/95 rounded-3xl shadow-xl p-6 md:p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            ✨ Amazing Features
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start space-x-3">
              <span className="text-2xl">⚡</span>
              <div>
                <h4 className="font-semibold text-gray-800">Water Remover</h4>
                <p className="text-sm text-gray-600">Effectively eject water from speaker</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-2xl">🎯</span>
              <div>
                <h4 className="font-semibold text-gray-800">Effortless Design</h4>
                <p className="text-sm text-gray-600">User-friendly and easy to use</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-2xl">🔊</span>
              <div>
                <h4 className="font-semibold text-gray-800">Comprehensive Cleaning</h4>
                <p className="text-sm text-gray-600">Addresses both water and dust issues</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <span className="text-2xl">🔄</span>
              <div>
                <h4 className="font-semibold text-gray-800">Repeat Usage</h4>
                <p className="text-sm text-gray-600">Use whenever needed for sound issues</p>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white/95 rounded-3xl shadow-xl p-6 md:p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
            💡 How It Works
          </h2>
          <p className="text-gray-700 text-center mb-4">
            This app uses advanced sound wave technology and vibrations to remove water and dust particles from your phone speaker.
            Different frequencies help dislodge trapped particles, while vibrations provide an additional mechanical cleaning method.
          </p>
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
            <p className="text-sm text-yellow-800">
              <strong>💡 Tips:</strong> For best results, point your speaker downward while cleaning.
              If water persists, try multiple cleaning cycles with different frequencies.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-white/80 text-sm">
          <p>🎉 Revitalize Your Sound - Remove Water and Dust!</p>
        </div>
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: linear-gradient(135deg, #4f46e5, #06b6d4);
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        }

        .slider::-moz-range-thumb {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: linear-gradient(135deg, #4f46e5, #06b6d4);
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        }
      `}</style>
    </main>
  )
}
