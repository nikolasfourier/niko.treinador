import { useState } from 'react'
import { Calculator, Timer, History } from 'lucide-react'
import { cn } from '@/lib/utils'
import Calculator1RM from '@/components/aluno/tools/Calculator1RM'
import TabataTimer from '@/components/aluno/tools/TabataTimer'
import HistoricoCargas from '@/components/aluno/tools/HistoricoCargas'

const tabs = [
  { key: 'calc', label: '1RM', icon: Calculator },
  { key: 'tabata', label: 'Tabata', icon: Timer },
  { key: 'historico', label: 'Cargas', icon: History },
] as const

type TabKey = (typeof tabs)[number]['key']

export default function FerramentasPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('calc')

  return (
    <div className="p-4 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-white mb-4">Ferramentas</h1>

      <div className="flex gap-2 mb-5">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 active:scale-95',
              activeTab === tab.key
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                : 'bg-gray-800/60 text-gray-400 border border-gray-700/50'
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-gray-900/50 rounded-2xl p-5 border border-gray-800">
        {activeTab === 'calc' && <Calculator1RM />}
        {activeTab === 'tabata' && <TabataTimer />}
        {activeTab === 'historico' && <HistoricoCargas />}
      </div>
    </div>
  )
}
