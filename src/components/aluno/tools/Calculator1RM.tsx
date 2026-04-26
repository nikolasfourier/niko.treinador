import { useState } from 'react'
import { Calculator } from 'lucide-react'
import { cn } from '@/lib/utils'

type Formula = 'brzycki' | 'epley' | 'lander'

function calc1RM(peso: number, reps: number, formula: Formula): number {
  if (reps === 1) return peso
  switch (formula) {
    case 'brzycki':
      return peso * (36 / (37 - reps))
    case 'epley':
      return peso * (1 + reps / 30)
    case 'lander':
      return (100 * peso) / (101.3 - 2.67123 * reps)
  }
}

const formulas: { key: Formula; label: string }[] = [
  { key: 'brzycki', label: 'Brzycki' },
  { key: 'epley', label: 'Epley' },
  { key: 'lander', label: 'Lander' },
]

const percentuais = [100, 95, 90, 85, 80, 75, 70, 65, 60]

export default function Calculator1RM() {
  const [peso, setPeso] = useState('')
  const [reps, setReps] = useState('')
  const [formula, setFormula] = useState<Formula>('brzycki')
  const [resultado, setResultado] = useState<number | null>(null)

  function handleCalc() {
    const p = parseFloat(peso)
    const r = parseInt(reps)
    if (!p || !r || r < 1 || r > 30) return
    setResultado(calc1RM(p, r, formula))
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-emerald-600/20 flex items-center justify-center">
          <Calculator className="w-5 h-5 text-emerald-500" />
        </div>
        <div>
          <h3 className="font-semibold text-white text-lg">Calculadora 1RM</h3>
          <p className="text-xs text-gray-400">Estime sua carga máxima</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Peso (kg)</label>
          <input
            type="number"
            inputMode="decimal"
            value={peso}
            onChange={e => setPeso(e.target.value)}
            placeholder="80"
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-emerald-500 transition-all duration-300"
          />
        </div>
        <div>
          <label className="text-xs text-gray-400 mb-1 block">Repetições</label>
          <input
            type="number"
            inputMode="numeric"
            value={reps}
            onChange={e => setReps(e.target.value)}
            placeholder="5"
            min={1}
            max={30}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-emerald-500 transition-all duration-300"
          />
        </div>
      </div>

      <div>
        <label className="text-xs text-gray-400 mb-2 block">Fórmula</label>
        <div className="flex gap-2">
          {formulas.map(f => (
            <button
              key={f.key}
              onClick={() => setFormula(f.key)}
              className={cn(
                'flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-300 active:scale-95',
                formula === f.key
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-gray-800 text-gray-400 border border-gray-700'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleCalc}
        className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/20 transition-all duration-300 active:scale-95"
      >
        Calcular
      </button>

      {resultado !== null && (
        <div className="bg-gray-800/50 rounded-2xl p-5 border border-gray-700 space-y-4">
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wider">1RM estimado</p>
            <p className="text-4xl font-bold text-emerald-400 mt-1">
              {resultado.toFixed(1)} <span className="text-lg text-gray-400">kg</span>
            </p>
          </div>
          <div className="space-y-1.5">
            {percentuais.map(pct => (
              <div key={pct} className="flex justify-between items-center text-sm">
                <span className="text-gray-400">{pct}%</span>
                <div className="flex-1 mx-3 h-px bg-gray-700" />
                <span className="text-white font-medium">
                  {((resultado * pct) / 100).toFixed(1)} kg
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
