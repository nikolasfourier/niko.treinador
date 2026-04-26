import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AlunoLayout from '@/components/aluno/AlunoLayout'
import HomePage from '@/pages/aluno/HomePage'
import TreinosPage from '@/pages/aluno/TreinosPage'
import FerramentasPage from '@/pages/aluno/FerramentasPage'
import PerfilPage from '@/pages/aluno/PerfilPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/aluno" element={<AlunoLayout />}>
          <Route index element={<HomePage />} />
          <Route path="treinos" element={<TreinosPage />} />
          <Route path="ferramentas" element={<FerramentasPage />} />
          <Route path="perfil" element={<PerfilPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/aluno" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
