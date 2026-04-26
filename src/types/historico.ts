export interface HistoricoCarga {
  id: string
  user_id: string
  exercicio: string
  carga_kg: number
  repeticoes: number
  data: string
  observacao?: string
  created_at: string
}

export interface HistoricoCargaInsert {
  user_id: string
  exercicio: string
  carga_kg: number
  repeticoes: number
  data: string
  observacao?: string
}
