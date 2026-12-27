// src/pages/FamilyPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Icon } from '@iconify/react'
import Swal from 'sweetalert2'
import Layout from '../../components/layout'
import {
    getFamilies,
    addFamily,
    editFamily,
    deleteFamily,
} from '../../services/membersService'
import { LoadingSpinner } from '../../components/loading/loading'  // <-- Import loading spinner

import LoadError from '../../components/LoadError'
import { confirmDuplicateFamily } from '../../lib/dialogs'

import * as S from './FamilyPage.styled'

function FamilyPage() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [search, setSearch] = useState('')

    const [showAddFamily, setShowAddFamily] = useState(false)
    const [newFamilyName, setNewFamilyName] = useState('')

    const [showEditFamily, setShowEditFamily] = useState(false)
    const [editingFamily, setEditingFamily] = useState(null)
    const [editFamilyName, setEditFamilyName] = useState('')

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
            Swal.fire({
                icon: 'success',
                title: 'Family Added!',
                showConfirmButton: false,
                timer: 1500,
                timerProgressBar: true,
            })
        },
    })

    const { mutate: updateFamily, isPending: savingFamily } = useMutation({
        mutationFn: ({ id, name }) => editFamily(id, name),
        onSuccess: () => {
            queryClient.invalidateQueries()
            setShowEditFamily(false)
            setEditingFamily(null)
            Swal.fire({
                icon: 'success',
                title: 'Family Updated!',
                showConfirmButton: false,
                timer: 1500,
                timerProgressBar: true,
            })
        },
    })

    const { mutate: handleDeleteFamily } = useMutation({
        mutationFn: (familyId) => deleteFamily(familyId),
        onSuccess: () => {
            queryClient.invalidateQueries()
            Swal.fire({
                icon: 'success',
                title: 'Family Deleted!',
                showConfirmButton: false,
                timer: 1500,
                timerProgressBar: true,
            })
        },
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

    const confirmDeleteFamily = async (family) => {
        const result = await Swal.fire({
            title: 'Delete Family?',
            text: `"${family.family_name}" and all its members will be permanently removed.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete!',
            cancelButtonText: 'Cancel',
        })
        if (result.isConfirmed) handleDeleteFamily(family.id)
    }

    const filteredFamilies = families.filter((f) =>
        f.family_name.toLowerCase().includes(search.toLowerCase())
    )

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
                    <Icon icon="mdi:home-group" width={40} color="#F9A825" />
                    <S.HeaderText>
                        <S.PageTitle>Families</S.PageTitle>
                        <S.PageSubtitle>Manage all Families</S.PageSubtitle>
                    </S.HeaderText>
                </S.PageHeader>

                {/* Search */}
                <S.SearchRow>
                    <S.SearchWrap>
                        <S.SearchInput
                            placeholder="Search family..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <S.SearchIconBtn>
                            <Icon icon="mdi:magnify" width={20} color="#fff" />
                        </S.SearchIconBtn>
                    </S.SearchWrap>
                </S.SearchRow>

                {/* Section */}
                <S.FamiliesSection>
                    <S.SectionHeader>
                        <S.SectionTitleRow>
                            <Icon icon="mdi:home-group" width={20} color="#F9A825" />
                            <S.SectionTitle>All Families</S.SectionTitle>
                            <S.CountBadge>{filteredFamilies.length}</S.CountBadge>
                        </S.SectionTitleRow>
                        <S.AddButton onClick={() => setShowAddFamily(true)}>
                            Add Family
                            <Icon icon="mdi:plus" width={20} color="#fff" />
                        </S.AddButton>
                    </S.SectionHeader>

                    {isLoading && <LoadingSpinner size={40} />}
                    {isLoadingError && <LoadError onRetry={refetch} />}
                    {!isLoading && !isLoadingError && filteredFamilies.length === 0 && (
                        <S.EmptyState>
                            <Icon icon="mdi:home-group" width={48} color="#d1d5db" />
                            <S.EmptyText>No families found.</S.EmptyText>
                        </S.EmptyState>
                    )}

                    <S.FamilyList>
                        {filteredFamilies.map((family) => {
                            const memberCount = family.members?.length ?? 0
                            return (
                                <S.FamilyCard key={family.id}>
                                    <S.FamilyCardLeft>
                                        <S.FamilyAvatar>
                                            <Icon icon="mdi:home" width={20} color="#F9A825" />
                                        </S.FamilyAvatar>
                                        <S.FamilyInfo>
                                            <S.FamilyName>{family.family_name}</S.FamilyName>
                                            <S.MemberCount>
                                                {memberCount} {memberCount === 1 ? 'member' : 'members'}
                                            </S.MemberCount>
                                        </S.FamilyInfo>
                                    </S.FamilyCardLeft>

                                    <S.CardActions>
                                        <S.IconBtn
                                            title="Edit family"
                                            onClick={() => {
                                                setEditingFamily(family)
                                                setEditFamilyName(family.family_name)
                                                setShowEditFamily(true)
                                            }}
                                        >
                                            <Icon icon="mdi:pencil" width={16} />
                                        </S.IconBtn>
                                        <S.IconBtn
                                            $danger
                                            title="Delete family"
                                            onClick={() => confirmDeleteFamily(family)}
                                        >
                                            <Icon icon="mdi:trash-can-outline" width={16} />
                                        </S.IconBtn>
                                    </S.CardActions>
                                </S.FamilyCard>
                            )
                        })}
                    </S.FamilyList>
                </S.FamiliesSection>

                {/* Add Family Modal */}
                {showAddFamily && (
                    <S.Overlay>
                        <S.ModalCard>
                            <S.ModalTitle>Add New Family</S.ModalTitle>
                            <S.ModalInput
                                placeholder="Family name..."
                                value={newFamilyName}
                                onChange={(e) => setNewFamilyName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddFamily()}
                                autoFocus
                            />
                            <S.ModalButtons>
                                <S.ModalCancel onClick={() => { setShowAddFamily(false); setNewFamilyName('') }}>
                                    Cancel
                                </S.ModalCancel>
                                <S.ModalConfirm onClick={() => handleAddFamily()} disabled={!newFamilyName.trim() || addingFamily}>
                                    Add
                                </S.ModalConfirm>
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
                                onKeyDown={(e) => e.key === 'Enter' && handleEditFamily()}
                                autoFocus
                            />
                            <S.ModalButtons>
                                <S.ModalCancel onClick={() => { setShowEditFamily(false); setEditingFamily(null) }}>
                                    Cancel
                                </S.ModalCancel>
                                <S.ModalConfirm onClick={() => handleEditFamily()} disabled={!editFamilyName.trim() || savingFamily}>
                                    Save
                                </S.ModalConfirm>
                            </S.ModalButtons>
                        </S.ModalCard>
                    </S.Overlay>
                )}

            </S.PageWrapper>
        </Layout>
    )
}

export default FamilyPage