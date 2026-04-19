import { supabase } from '../lib/supabase'

export const getMembers = async () => {
    const { data, error } = await supabase
        .from('members')
        .select(`*, families (family_name)`)
        .order('family_id')

    if (error) throw error
    return data
}

export const getOrCreateSession = async (date) => {
    const { data: existing } = await supabase
        .from('attendance_sessions')
        .select('*')
        .eq('date', date)
        .single()

    if (existing) return existing

    const { data: newSession, error } = await supabase
        .from('attendance_sessions')
        .insert({ date })
        .select()
        .single()

    if (error) throw error
    return newSession
}

export const getTodaySession = async (date) => {
    const { data, error } = await supabase
        .from('attendance_sessions')
        .select(`*, attendance_records (member_id, present)`)
        .eq('date', date)
        .single()

    if (error) return null
    return data
}

export const saveAttendance = async (sessionId, presentMemberIds) => {
    const { data: allMembers } = await supabase
        .from('members')
        .select('id')

    await supabase
        .from('attendance_records')
        .delete()
        .eq('session_id', sessionId)

    const records = allMembers.map((member) => ({
        session_id: sessionId,
        member_id: member.id,
        present: presentMemberIds.includes(member.id),
    }))

    const { error } = await supabase
        .from('attendance_records')
        .insert(records)

    if (error) throw error
    return true
}