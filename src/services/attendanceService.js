import { supabase } from '../lib/supabase'

export const getMembers = async () => {
    const { data, error } = await supabase
        .from('members')
        .select(`*, families (family_name)`)
        .order('family_id')

    if (error) throw error
    return data
}

// Returns null only when the date has no session; a failed request throws.
// One date can already have duplicate sessions (old double-submit bug), so take the fullest one.
export const getTodaySession = async (date) => {
    const { data, error } = await supabase
        .from('attendance_sessions')
        .select(`*, attendance_records (member_id, present)`)
        .eq('date', date)
        .order('id')

    if (error) throw error
    return data.reduce(
        (best, s) =>
            !best || s.attendance_records.length > best.attendance_records.length ? s : best,
        null
    )
}

export const getOrCreateSession = async (date) => {
    const existing = await getTodaySession(date)
    if (existing) return existing

    const { data: newSession, error } = await supabase
        .from('attendance_sessions')
        .insert({ date })
        .select()
        .single()

    if (error) throw error
    return newSession
}

export const saveAttendance = async (sessionId, presentMemberIds) => {
    const { data: allMembers, error: membersError } = await supabase
        .from('members')
        .select('id')

    if (membersError) throw membersError

    // shortcut: delete then insert is not a transaction; replace with a database function (Phase 2).
    const { error: deleteError } = await supabase
        .from('attendance_records')
        .delete()
        .eq('session_id', sessionId)

    if (deleteError) throw deleteError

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