import { useLocation, useNavigate } from 'react-router-dom'
import { Home, Dumbbell, Wrench, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { label: 'Início', icon: Home, path: '/aluno' },
  { label: 'Treinos', icon: Dumbbell, path: '/aluno/treinos' },
  { label: 'Ferramentas', icon: Wrench, path: '/aluno/ferramentas' },
  { label: 'Perfil', icon: User, path: '/aluno/perfil' },
]

export default function AlunoBottomNav() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900/95 backdrop-blur-md border-t border-gray-800 safe-area-pb">
      <div className="flex items-center justify-around max-w-lg mx-auto h-16">
        {navItems.map(item => {
          const active = location.pathname === item.path
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                'flex flex-col items-center gap-0.5 px-3 py-1.5 transition-all duration-300 active:scale-95',
                active ? 'text-emerald-500' : 'text-gray-500'
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
