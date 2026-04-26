import { supabase } from './client'
import type { HistoricoCarga, HistoricoCargaInsert } from '@/types/historico'

export async function getHistorico(userId: string, exercicio?: string) {
  let query = supabase
    .from('historico_cargas')
    .select('*')
    .eq('user_id', userId)
    .order('data', { ascending: true })

  if (exercicio) {
    query = query.eq('exercicio', exercicio)
  }

  const { data, error } = await query
  if (error) throw error
  return data as HistoricoCarga[]
}

export async function addHistorico(registro: HistoricoCargaInsert) {
  const { data, error } = await supabase
    .from('historico_cargas')
    .insert(registro)
    .select()
    .single()

  if (error) throw error
  return data as HistoricoCarga
}

export async function deleteHistorico(id: string) {
  const { error } = await supabase
    .from('historico_cargas')
    .delete()
    .eq('id', id)

  if (error) throw error
}

export async function getExerciciosUnicos(userId: string) {
  const { data, error } = await supabase
    .from('historico_cargas')
    .select('exercicio')
    .eq('user_id', userId)

  if (error) throw error
  const unique = [...new Set((data as { exercicio: string }[]).map(d => d.exercicio))]
  return unique.sort()
}
