import { useState, useEffect, useRef, useCallback } from 'react'
import { Timer, Play, Pause, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

type Phase = 'idle' | 'work' | 'rest' | 'done'

export default function TabataTimer() {
  const [rounds, setRounds] = useState(8)
  const [workSec, setWorkSec] = useState(20)
  const [restSec, setRestSec] = useState(10)

  const [phase, setPhase] = useState<Phase>('idle')
  const [currentRound, setCurrentRound] = useState(1)
  const [timeLeft, setTimeLeft] = useState(0)
  const [running, setRunning] = useState(false)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const audioRef = useRef<AudioContext | null>(null)

  const beep = useCallback(() => {
    try {
      if (!audioRef.current) audioRef.current = new AudioContext()
      const ctx = audioRef.current
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.frequency.value = phase === 'work' ? 880 : 660
      gain.gain.value = 0.3
      osc.start()
      osc.stop(ctx.currentTime + 0.15)
    } catch {
      // Audio not available
    }
  }, [phase])

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          beep()
          if (phase === 'work') {
            if (currentRound >= rounds) {
              setPhase('done')
              setRunning(false)
              return 0
            }
            setPhase('rest')
            return restSec
          }
          if (phase === 'rest') {
            setCurrentRound(r => r + 1)
            setPhase('work')
            return workSec
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [running, phase, currentRound, rounds, workSec, restSec, beep])

  function start() {
    setPhase('work')
    setCurrentRound(1)
    setTimeLeft(workSec)
    setRunning(true)
  }

  function toggle() {
    if (phase === 'idle' || phase === 'done') {
      start()
    } else {
      setRunning(r => !r)
    }
  }

  function reset() {
    setRunning(false)
    setPhase('idle')
    setCurrentRound(1)
    setTimeLeft(0)
  }

  const phaseColors: Record<Phase, string> = {
    idle: 'text-gray-400',
    work: 'text-emerald-400',
    rest: 'text-amber-400',
    done: 'text-emerald-400',
  }

  const phaseLabels: Record<Phase, string> = {
    idle: 'Pronto',
    work: 'TRABALHO',
    rest: 'DESCANSO',
    done: 'COMPLETO!',
  }

  const progress = phase === 'idle' || phase === 'done'
    ? phase === 'done' ? 100 : 0
    : phase === 'work'
      ? ((workSec - timeLeft) / workSec) * 100
      : ((restSec - timeLeft) / restSec) * 100

  function Stepper({ label, value, onChange, min, max, step }: {
    label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number
  }) {
    const disabled = running || phase !== 'idle'
    return (
      <div className="flex flex-col items-center gap-1.5">
        <span className="text-xs text-gray-400">{label}</span>
        <div className="flex items-center gap-2">
          <button
            disabled={disabled || value <= min}
            onClick={() => onChange(Math.max(min, value - step))}
            className="w-8 h-8 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 font-bold disabled:opacity-30 transition-all duration-300 active:scale-95"
          >
            -
          </button>
          <span className="w-10 text-center text-white font-semibold">{value}</span>
          <button
            disabled={disabled || value >= max}
            onClick={() => onChange(Math.min(max, value + step))}
            className="w-8 h-8 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 font-bold disabled:opacity-30 transition-all duration-300 active:scale-95"
          >
            +
          </button>
        </div>
      </div>
    )
  }

  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-emerald-600/20 flex items-center justify-center">
          <Timer className="w-5 h-5 text-emerald-500" />
        </div>
        <div>
          <h3 className="font-semibold text-white text-lg">Timer Tabata</h3>
          <p className="text-xs text-gray-400">HIIT com intervalos configuráveis</p>
        </div>
      </div>

      <div className="flex justify-center gap-6">
        <Stepper label="Rounds" value={rounds} onChange={setRounds} min={1} max={20} step={1} />
        <Stepper label="Work (s)" value={workSec} onChange={setWorkSec} min={5} max={120} step={5} />
        <Stepper label="Rest (s)" value={restSec} onChange={setRestSec} min={5} max={120} step={5} />
      </div>

      <div className="relative flex flex-col items-center justify-center py-8">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#1f2937" strokeWidth="6" />
            <circle
              cx="50" cy="50" r="45" fill="none"
              stroke={phase === 'rest' ? '#f59e0b' : '#10b981'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
              className="transition-all duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={cn('text-xs font-bold uppercase tracking-wider', phaseColors[phase])}>
              {phaseLabels[phase]}
            </span>
            <span className="text-4xl font-bold text-white tabular-nums mt-1">
              {mins}:{secs.toString().padStart(2, '0')}
            </span>
            <span className="text-xs text-gray-500 mt-1">
              Round {currentRound}/{rounds}
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={toggle}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all duration-300 active:scale-95',
            running
              ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20'
              : 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
          )}
        >
          {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {phase === 'idle' || phase === 'done' ? 'Iniciar' : running ? 'Pausar' : 'Retomar'}
        </button>
        <button
          onClick={reset}
          className="px-4 py-3 rounded-xl bg-gray-800 border border-gray-700 text-gray-300 transition-all duration-300 active:scale-95"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
