import { Outlet } from 'react-router-dom'
import AlunoBottomNav from './AlunoBottomNav'

export default function AlunoLayout() {
  return (
    <div className="min-h-screen bg-gray-950 pb-20">
      <Outlet />
      <AlunoBottomNav />
    </div>
  )
}
