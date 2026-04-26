import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { History, Plus, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { HistoricoCarga } from '@/types/historico'
import { getHistorico, addHistorico, deleteHistorico, getExerciciosUnicos } from '@/integrations/supabase/historico'

const DEMO_MODE = true

const demoData: HistoricoCarga[] = [
  { id: '1', user_id: 'demo', exercicio: 'Supino Reto', carga_kg: 60, repeticoes: 10, data: '2026-03-01', created_at: '' },
  { id: '2', user_id: 'demo', exercicio: 'Supino Reto', carga_kg: 65, repeticoes: 10, data: '2026-03-08', created_at: '' },
  { id: '3', user_id: 'demo', exercicio: 'Supino Reto', carga_kg: 67.5, repeticoes: 8, data: '2026-03-15', created_at: '' },
  { id: '4', user_id: 'demo', exercicio: 'Supino Reto', carga_kg: 70, repeticoes: 8, data: '2026-03-22', created_at: '' },
  { id: '5', user_id: 'demo', exercicio: 'Agachamento', carga_kg: 80, repeticoes: 8, data: '2026-03-01', created_at: '' },
  { id: '6', user_id: 'demo', exercicio: 'Agachamento', carga_kg: 85, repeticoes: 8, data: '2026-03-08', created_at: '' },
  { id: '7', user_id: 'demo', exercicio: 'Agachamento', carga_kg: 90, repeticoes: 6, data: '2026-03-15', created_at: '' },
]

export default function HistoricoCargas() {
  const [historico, setHistorico] = useState<HistoricoCarga[]>(DEMO_MODE ? demoData : [])
  const [exercicios, setExercicios] = useState<string[]>(DEMO_MODE ? ['Supino Reto', 'Agachamento'] : [])
  const [selectedExercicio, setSelectedExercicio] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [novoExercicio, setNovoExercicio] = useState('')
  const [novaCarga, setNovaCarga] = useState('')
  const [novasReps, setNovasReps] = useState('')
  const [novaData, setNovaData] = useState(new Date().toISOString().split('T')[0])

  const userId = 'demo'

  useEffect(() => {
    if (DEMO_MODE) return
    loadExercicios()
  }, [])

  useEffect(() => {
    if (DEMO_MODE) {
      return
    }
    if (selectedExercicio) loadHistorico(selectedExercicio)
  }, [selectedExercicio])

  async function loadExercicios() {
    try {
      const data = await getExerciciosUnicos(userId)
      setExercicios(data)
      if (data.length > 0 && !selectedExercicio) setSelectedExercicio(data[0])
    } catch {
      // handle error
    }
  }

  async function loadHistorico(exercicio: string) {
    try {
      const data = await getHistorico(userId, exercicio)
      setHistorico(data)
    } catch {
      // handle error
    }
  }

  async function handleAdd() {
    const exerc = novoExercicio.trim()
    const carga = parseFloat(novaCarga)
    const reps = parseInt(novasReps)
    if (!exerc || !carga || !reps) return

    if (DEMO_MODE) {
      const novo: HistoricoCarga = {
        id: crypto.randomUUID(),
        user_id: userId,
        exercicio: exerc,
        carga_kg: carga,
        repeticoes: reps,
        data: novaData,
        created_at: '',
      }
      setHistorico(prev => [...prev, novo])
      if (!exercicios.includes(exerc)) setExercicios(prev => [...prev, exerc].sort())
      if (!selectedExercicio) setSelectedExercicio(exerc)
    } else {
      await addHistorico({ user_id: userId, exercicio: exerc, carga_kg: carga, repeticoes: reps, data: novaData })
      await loadExercicios()
      if (exerc === selectedExercicio) await loadHistorico(exerc)
    }
    setNovoExercicio('')
    setNovaCarga('')
    setNovasReps('')
    setShowForm(false)
  }

  async function handleDelete(id: string) {
    if (DEMO_MODE) {
      setHistorico(prev => prev.filter(h => h.id !== id))
    } else {
      await deleteHistorico(id)
      if (selectedExercicio) await loadHistorico(selectedExercicio)
    }
  }

  const filteredData = selectedExercicio
    ? historico.filter(h => h.exercicio === selectedExercicio)
    : historico

  const chartData = filteredData.map(h => ({
    data: h.data.slice(5),
    carga: h.carga_kg,
  }))

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-emerald-600/20 flex items-center justify-center">
          <History className="w-5 h-5 text-emerald-500" />
        </div>
        <div>
          <h3 className="font-semibold text-white text-lg">Histórico de Cargas</h3>
          <p className="text-xs text-gray-400">Acompanhe sua evolução</p>
        </div>
      </div>

      {exercicios.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {exercicios.map(ex => (
            <button
              key={ex}
              onClick={() => setSelectedExercicio(ex)}
              className={cn(
                'shrink-0 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-300 active:scale-95',
                selectedExercicio === ex
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-gray-800 text-gray-400 border border-gray-700'
              )}
            >
              {ex}
            </button>
          ))}
        </div>
      )}

      {chartData.length >= 2 && (
        <div className="bg-gray-800/50 rounded-2xl p-4 border border-gray-700">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="data" stroke="#6b7280" fontSize={11} />
              <YAxis stroke="#6b7280" fontSize={11} unit=" kg" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '12px', color: '#fff' }}
                labelStyle={{ color: '#9ca3af' }}
              />
              <Line
                type="monotone"
                dataKey="carga"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: '#10b981', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {filteredData.length > 0 && (
        <div className="space-y-2">
          {filteredData.map(h => (
            <div key={h.id} className="flex items-center justify-between bg-gray-800/50 rounded-xl px-4 py-3 border border-gray-700">
              <div>
                <span className="text-white font-medium">{h.carga_kg} kg</span>
                <span className="text-gray-500 mx-2">×</span>
                <span className="text-gray-300">{h.repeticoes} reps</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500">{h.data}</span>
                <button onClick={() => handleDelete(h.id)} className="text-gray-600 hover:text-red-400 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/20 transition-all duration-300 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Registrar Carga
        </button>
      ) : (
        <div className="bg-gray-800/50 rounded-2xl p-4 border border-gray-700 space-y-3">
          <input
            type="text"
            value={novoExercicio}
            onChange={e => setNovoExercicio(e.target.value)}
            placeholder="Nome do exercício"
            list="exercicios-list"
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-emerald-500 transition-all duration-300"
          />
          <datalist id="exercicios-list">
            {exercicios.map(ex => <option key={ex} value={ex} />)}
          </datalist>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              inputMode="decimal"
              value={novaCarga}
              onChange={e => setNovaCarga(e.target.value)}
              placeholder="Carga (kg)"
              className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-emerald-500 transition-all duration-300"
            />
            <input
              type="number"
              inputMode="numeric"
              value={novasReps}
              onChange={e => setNovasReps(e.target.value)}
              placeholder="Reps"
              className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-emerald-500 transition-all duration-300"
            />
            <input
              type="date"
              value={novaData}
              onChange={e => setNovaData(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-emerald-500 transition-all duration-300"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-lg shadow-emerald-500/20 transition-all duration-300 active:scale-95"
            >
              Salvar
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 bg-gray-800 border border-gray-700 text-gray-300 rounded-xl transition-all duration-300 active:scale-95"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
