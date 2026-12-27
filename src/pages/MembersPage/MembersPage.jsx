// src/pages/MembersPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Icon } from '@iconify/react'
import Swal from 'sweetalert2'
import Layout from '../../components/layout'
import { getFamilies, addFamily, editFamily, addMember, editMember, deleteMember, deleteFamily } from '../../services/membersService'
import { LoadingSpinner } from '../../components/loading/loading'  // <-- Import loading spinner

import LoadError from '../../components/LoadError'
import { confirmDuplicateFamily } from '../../lib/dialogs'

import * as S from './MemberPage.styled'

function MembersPage() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('All')

    const [showAddFamily, setShowAddFamily] = useState(false)
    const [showAddMember, setShowAddMember] = useState(false)
    const [newFamilyName, setNewFamilyName] = useState('')
    const [selectedFamilyId, setSelectedFamilyId] = useState('')
    const [newMemberName, setNewMemberName] = useState('')
    const [newMemberCategory, setNewMemberCategory] = useState('Youth')

    const [showEditFamily, setShowEditFamily] = useState(false)
    const [showEditMember, setShowEditMember] = useState(false)
    const [editingFamily, setEditingFamily] = useState(null)
    const [editingMember, setEditingMember] = useState(null)
    const [editFamilyName, setEditFamilyName] = useState('')
    const [editMemberName, setEditMemberName] = useState('')
    const [editMemberCategory, setEditMemberCategory] = useState('Youth')
    const [editMemberFamilyId, setEditMemberFamilyId] = useState('')

    const { data: families = [], isLoading, isLoadingError, refetch } = useQuery({
        queryKey: ['families'],
        queryFn: getFamilies,
    })

    const { mutate: createFamily, isPending: addingFamily } = useMutation({
        mutationFn: (name) => addFamily(name),
        onSuccess: () => {
            queryClient.invalidateQueries()
            setNewFamilyName('')
            setShowAddFamily(false)
            Swal.fire({ icon: 'success', title: 'Family Added!', showConfirmButton: false, timer: 1500, timerProgressBar: true })
        }
    })

    const { mutate: handleAddMember, isPending: addingMember } = useMutation({
        mutationFn: () => addMember(selectedFamilyId, newMemberName, newMemberCategory),
        onSuccess: () => {
            queryClient.invalidateQueries()
            setNewMemberName(''); setSelectedFamilyId(''); setShowAddMember(false)
            Swal.fire({ icon: 'success', title: 'Member Added!', showConfirmButton: false, timer: 1500, timerProgressBar: true })
        }
    })

    const { mutate: handleDeleteMember } = useMutation({
        mutationFn: (memberId) => deleteMember(memberId),
        onSuccess: () => {
            queryClient.invalidateQueries()
            Swal.fire({ icon: 'success', title: 'Member Deleted!', showConfirmButton: false, timer: 1500, timerProgressBar: true })
        }
    })

    const { mutate: handleDeleteFamily } = useMutation({
        mutationFn: (familyId) => deleteFamily(familyId),
        onSuccess: () => {
            queryClient.invalidateQueries()
            Swal.fire({ icon: 'success', title: 'Family Deleted!', showConfirmButton: false, timer: 1500, timerProgressBar: true })
        }
    })

    const { mutate: updateFamily, isPending: savingFamily } = useMutation({
        mutationFn: ({ id, name }) => editFamily(id, name),
        onSuccess: () => {
            queryClient.invalidateQueries()
            setShowEditFamily(false); setEditingFamily(null)
            Swal.fire({ icon: 'success', title: 'Family Updated!', showConfirmButton: false, timer: 1500, timerProgressBar: true })
        }
    })

    const { mutate: handleEditMember, isPending: savingMember } = useMutation({
        mutationFn: () => editMember(editingMember.id, editMemberName, editMemberCategory, editMemberFamilyId),
        onSuccess: () => {
            queryClient.invalidateQueries()
            setShowEditMember(false); setEditingMember(null)
            Swal.fire({ icon: 'success', title: 'Member Updated!', showConfirmButton: false, timer: 1500, timerProgressBar: true })
        }
    })

    const handleAddFamily = async () => {
        if (!newFamilyName.trim() || addingFamily) return
        const confirmed = await confirmDuplicateFamily(newFamilyName, families)
        // isMutating is up to date at once, unlike isPending: stops a second fast click.
        if (confirmed && !queryClient.isMutating()) createFamily(newFamilyName)
    }

    const handleEditFamily = async () => {
        if (!editFamilyName.trim() || savingFamily) return
        const confirmed = await confirmDuplicateFamily(editFamilyName, families, editingFamily.id)
        if (confirmed && !queryClient.isMutating()) {
            updateFamily({ id: editingFamily.id, name: editFamilyName })
        }
    }

    const confirmDeleteMember = async (member) => {
        const result = await Swal.fire({
            title: 'Delete Member?',
            text: `"${member.name}" will be permanently removed.`,
            icon: 'warning', showCancelButton: true,
            confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete!', cancelButtonText: 'Cancel',
        })
        if (result.isConfirmed) handleDeleteMember(member.id)
    }

    const confirmDeleteFamily = async (family) => {
        const result = await Swal.fire({
            title: 'Delete Family?',
            text: `"${family.family_name}" and all its members will be permanently removed.`,
            icon: 'warning', showCancelButton: true,
            confirmButtonColor: '#ef4444', cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete!', cancelButtonText: 'Cancel',
        })
        if (result.isConfirmed) handleDeleteFamily(family.id)
    }

    const filteredFamilies = families
        .map((family) => ({
            ...family,
            members: (family.members || []).filter((m) => {
                const matchSearch = m.name.toLowerCase().includes(search.toLowerCase())
                const matchFilter = filter === 'All' || m.category === filter
                return matchSearch && matchFilter
            })
        }))
        // New families with no members yet stay visible until a search or filter is applied.
        .filter((family) => family.members.length > 0 || (!search && filter === 'All'))

    return (
        <Layout>
            <S.PageWrapper>

                {/* Back */}
                <S.BackButton onClick={() => navigate(-1)}>
                    <S.BackIconWrap>
                        <Icon icon="mdi:chevron-left" width={14} color="#fff" />
                    </S.BackIconWrap>
                    Back
                </S.BackButton>

                {/* Header */}
                <S.PageHeader>
                    <Icon icon="mdi:account-group" width={40} color="#F9A825" />
                    <S.HeaderText>
                        <S.PageTitle>Members</S.PageTitle>
                        <S.PageSubtitle>Manage all Members</S.PageSubtitle>
                    </S.HeaderText>
                </S.PageHeader>

                {/* Search */}
                <S.SearchRow>
                    <S.SearchWrap>
                        <S.SearchInput
                            placeholder="Search member..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <S.SearchIconBtn>
                            <Icon icon="mdi:magnify" width={20} color="#fff" />
                        </S.SearchIconBtn>
                    </S.SearchWrap>
                </S.SearchRow>

                {/* Filters */}
                <S.FilterRow>
                    {['All', 'Youth', 'Adult', 'Children'].map((f) => (
                        <S.FilterButton key={f} $active={filter === f} onClick={() => setFilter(f)}>
                            {f}
                        </S.FilterButton>
                    ))}
                </S.FilterRow>

                {/* Members Section */}
                <S.MembersSection>
                    <S.SectionHeader>
                        <S.SectionTitleRow>
                            <Icon icon="mdi:account-multiple" width={20} color="#F9A825" />
                            <S.SectionTitle>Members</S.SectionTitle>
                        </S.SectionTitleRow>
                        <S.AddRow>
                            <S.AddButton onClick={() => setShowAddFamily(true)}>
                                Add Family
                                <Icon icon="mdi:plus" width={20} color="#fff" />
                            </S.AddButton>
                            <S.AddButton onClick={() => setShowAddMember(true)}>
                                Add Member
                                <Icon icon="mdi:plus" width={20} color="#fff" />
                            </S.AddButton>
                        </S.AddRow>
                    </S.SectionHeader>

                    {isLoading && <LoadingSpinner size={40} />}  {/* <-- Replaced loading text */}
                    {isLoadingError && <LoadError onRetry={refetch} />}

                    <S.MemberList>
                        {filteredFamilies.map((family) => (
                            <S.FamilyCard key={family.id}>
                                <S.FamilyCardHeader>
                                    <S.FamilyName>{family.family_name}</S.FamilyName>
                                    <S.CardActions>
                                        <S.IconBtn onClick={() => {
                                            setEditingFamily(family)
                                            setEditFamilyName(family.family_name)
                                            setShowEditFamily(true)
                                        }}>
                                            <Icon icon="mdi:pencil" width={16} />
                                        </S.IconBtn>
                                        <S.IconBtn $danger onClick={() => confirmDeleteFamily(family)}>
                                            <Icon icon="mdi:trash-can-outline" width={16} />
                                        </S.IconBtn>
                                    </S.CardActions>
                                </S.FamilyCardHeader>

                                <S.MemberDivider>
                                    {family.members.map((member) => (
                                        <S.MemberItem key={member.id}>
                                            <S.MemberInfo>
                                                <S.MemberName>{member.name}</S.MemberName>
                                                <S.MemberCategory>({member.category})</S.MemberCategory>
                                            </S.MemberInfo>
                                            <S.MemberActions>
                                                <S.SmallIconBtn onClick={() => {
                                                    setEditingMember(member)
                                                    setEditMemberName(member.name)
                                                    setEditMemberCategory(member.category)
                                                    setEditMemberFamilyId(member.family_id)
                                                    setShowEditMember(true)
                                                }}>
                                                    <Icon icon="mdi:pencil" width={14} />
                                                </S.SmallIconBtn>
                                                <S.SmallIconBtn $danger onClick={() => confirmDeleteMember(member)}>
                                                    <Icon icon="mdi:minus" width={14} />
                                                </S.SmallIconBtn>
                                            </S.MemberActions>
                                        </S.MemberItem>
                                    ))}
                                </S.MemberDivider>
                            </S.FamilyCard>
                        ))}
                    </S.MemberList>
                </S.MembersSection>

                {/* Add Family Modal */}
                {showAddFamily && (
                    <S.Overlay>
                        <S.ModalCard>
                            <S.ModalTitle>Add New Family</S.ModalTitle>
                            <S.ModalInput
                                placeholder="Family name..."
                                value={newFamilyName}
                                onChange={(e) => setNewFamilyName(e.target.value)}
                            />
                            <S.ModalButtons>
                                <S.ModalCancel onClick={() => setShowAddFamily(false)}>Cancel</S.ModalCancel>
                                <S.ModalConfirm onClick={() => handleAddFamily()} disabled={!newFamilyName.trim() || addingFamily}>Add</S.ModalConfirm>
                            </S.ModalButtons>
                        </S.ModalCard>
                    </S.Overlay>
                )}

                {/* Add Member Modal */}
                {showAddMember && (
                    <S.Overlay>
                        <S.ModalCard>
                            <S.ModalTitle>Add New Member</S.ModalTitle>
                            <S.SelectWrapper>
                                <S.ModalSelect value={selectedFamilyId} onChange={(e) => setSelectedFamilyId(e.target.value)}>
                                    <option value="">Select family...</option>
                                    {families.map((f) => <option key={f.id} value={f.id}>{f.family_name}</option>)}
                                </S.ModalSelect>
                            </S.SelectWrapper>
                            <S.ModalInput
                                placeholder="Member name..."
                                value={newMemberName}
                                onChange={(e) => setNewMemberName(e.target.value)}
                            />
                            <S.SelectWrapper>
                                <S.ModalSelect value={newMemberCategory} onChange={(e) => setNewMemberCategory(e.target.value)}>
                                    <option value="Youth">Youth</option>
                                    <option value="Adult">Adult</option>
                                    <option value="Children">Children</option>
                                </S.ModalSelect>
                            </S.SelectWrapper>
                            <S.ModalButtons>
                                <S.ModalCancel onClick={() => setShowAddMember(false)}>Cancel</S.ModalCancel>
                                <S.ModalConfirm onClick={() => queryClient.isMutating() || handleAddMember()} disabled={!newMemberName.trim() || !selectedFamilyId || addingMember}>Add</S.ModalConfirm>
                            </S.ModalButtons>
                        </S.ModalCard>
                    </S.Overlay>
                )}

                {/* Edit Family Modal */}
                {showEditFamily && (
                    <S.Overlay>
                        <S.ModalCard>
                            <S.ModalTitle>Edit Family</S.ModalTitle>
                            <S.ModalInput
                                placeholder="Family name..."
                                value={editFamilyName}
                                onChange={(e) => setEditFamilyName(e.target.value)}
                            />
                            <S.ModalButtons>
                                <S.ModalCancel onClick={() => setShowEditFamily(false)}>Cancel</S.ModalCancel>
                                <S.ModalConfirm onClick={() => handleEditFamily()} disabled={!editFamilyName.trim() || savingFamily}>Save</S.ModalConfirm>
                            </S.ModalButtons>
                        </S.ModalCard>
                    </S.Overlay>
                )}

                {/* Edit Member Modal */}
                {showEditMember && (
                    <S.Overlay>
                        <S.ModalCard>
                            <S.ModalTitle>Edit Member</S.ModalTitle>
                            <S.SelectWrapper>
                                <S.ModalSelect value={editMemberFamilyId} onChange={(e) => setEditMemberFamilyId(e.target.value)}>
                                    <option value="">Select family...</option>
                                    {families.map((f) => <option key={f.id} value={f.id}>{f.family_name}</option>)}
                                </S.ModalSelect>
                            </S.SelectWrapper>
                            <S.ModalInput
                                placeholder="Member name..."
                                value={editMemberName}
                                onChange={(e) => setEditMemberName(e.target.value)}
                            />
                            <S.SelectWrapper>
                                <S.ModalSelect value={editMemberCategory} onChange={(e) => setEditMemberCategory(e.target.value)}>
                                    <option value="Youth">Youth</option>
                                    <option value="Adult">Adult</option>
                                    <option value="Children">Children</option>
                                </S.ModalSelect>
                            </S.SelectWrapper>
                            <S.ModalButtons>
                                <S.ModalCancel onClick={() => setShowEditMember(false)}>Cancel</S.ModalCancel>
                                <S.ModalConfirm onClick={() => handleEditMember()} disabled={!editMemberName.trim() || !editMemberFamilyId || savingMember}>Save</S.ModalConfirm>
                            </S.ModalButtons>
                        </S.ModalCard>
                    </S.Overlay>
                )}

            </S.PageWrapper>
        </Layout>
    )
}

export default MembersPage