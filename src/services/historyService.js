// src/services/historyService.js
import { supabase } from '../lib/supabase'

export const getAllSessions = async () => {
  const { data, error } = await supabase
    .from('attendance_sessions')
    .select(`
      *,
      attendance_records (
        present,
        members (category)
      )
    `)
    .order('date', { ascending: false })

  if (error) throw error
  return data
}

export const getSessionDetail = async (sessionId) => {
  const { data, error } = await supabase
    .from('attendance_sessions')
    .select(`
      *,
      attendance_records (
        present,
        members (
          id,
          name,
          category,
          family_id,
          families (family_name)
        )
      )
    `)
    .eq('id', sessionId)
    .single()

  if (error) throw error
  return data
}

export const deleteSession = async (sessionId) => {
  const { error } = await supabase
    .from('attendance_sessions')
    .delete()
    .eq('id', sessionId)

  if (error) throw error
  return true
}