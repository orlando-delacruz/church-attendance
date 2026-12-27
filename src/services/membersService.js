// src/services/membersService.js
import { supabase } from '../lib/supabase'

const cleanName = (name) => {
    const value = name.trim()
    if (!value) throw new Error('Name is required')
    return value
}

export const getFamilies = async () => {
    const { data, error } = await supabase
        .from('families')
        .select(`*, members (*)`)
        .order('family_name')

    if (error) throw error
    return data
}

export const addFamily = async (familyName) => {
    const { data, error } = await supabase
        .from('families')
        .insert({ family_name: cleanName(familyName) })
        .select()
        .single()

    if (error) throw error
    return data
}

export const editFamily = async (familyId, familyName) => {
    const { data, error } = await supabase
        .from('families')
        .update({ family_name: cleanName(familyName) })
        .eq('id', familyId)
        .select()
        .single()

    if (error) throw error
    return data
}

export const addMember = async (familyId, name, category) => {
    const { data, error } = await supabase
        .from('members')
        .insert({ family_id: familyId, name: cleanName(name), category })
        .select()
        .single()

    if (error) throw error
    return data
}

export const editMember = async (memberId, name, category, familyId) => {
    const { data, error } = await supabase
        .from('members')
        .update({ name: cleanName(name), category, family_id: familyId })
        .eq('id', memberId)
        .select()
        .single()

    if (error) throw error
    return data
}

export const deleteMember = async (memberId) => {
    const { error } = await supabase
        .from('members')
        .delete()
        .eq('id', memberId)

    if (error) throw error
    return true
}

export const deleteFamily = async (familyId) => {
    const { error } = await supabase
        .from('families')
        .delete()
        .eq('id', familyId)

    if (error) throw error
    return true
}