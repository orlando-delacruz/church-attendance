// src/pages/MembersPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Swal from 'sweetalert2'
import Layout from '../components/Layout'
import { getFamilies, addFamily, editFamily, addMember, editMember, deleteMember, deleteFamily } from '../services/membersService'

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

    const { data: families = [], isLoading } = useQuery({
        queryKey: ['families'],
        queryFn: getFamilies,
    })

    const { mutate: handleAddFamily } = useMutation({
        mutationFn: () => addFamily(newFamilyName),
        onSuccess: () => {
            queryClient.invalidateQueries(['families'])
            setNewFamilyName('')
            setShowAddFamily(false)
            Swal.fire({
                icon: 'success',
                title: 'Family Added!',
                showConfirmButton: false,
                timer: 1500,
                timerProgressBar: true,
            })
        }
    })

    const { mutate: handleAddMember } = useMutation({
        mutationFn: () => addMember(selectedFamilyId, newMemberName, newMemberCategory),
        onSuccess: () => {
            queryClient.invalidateQueries(['families'])
            queryClient.invalidateQueries(['members'])
            setNewMemberName('')
            setSelectedFamilyId('')
            setShowAddMember(false)
            Swal.fire({
                icon: 'success',
                title: 'Member Added!',
                showConfirmButton: false,
                timer: 1500,
                timerProgressBar: true,
            })
        }
    })

    const { mutate: handleDeleteMember } = useMutation({
        mutationFn: (memberId) => deleteMember(memberId),
        onSuccess: () => {
            queryClient.invalidateQueries(['families'])
            queryClient.invalidateQueries(['members'])
            Swal.fire({
                icon: 'success',
                title: 'Member Deleted!',
                showConfirmButton: false,
                timer: 1500,
                timerProgressBar: true,
            })
        }
    })

    const { mutate: handleDeleteFamily } = useMutation({
        mutationFn: (familyId) => deleteFamily(familyId),
        onSuccess: () => {
            queryClient.invalidateQueries(['families'])
            Swal.fire({
                icon: 'success',
                title: 'Family Deleted!',
                showConfirmButton: false,
                timer: 1500,
                timerProgressBar: true,
            })
        }
    })

    const { mutate: handleEditFamily } = useMutation({
        mutationFn: () => editFamily(editingFamily.id, editFamilyName),
        onSuccess: () => {
            queryClient.invalidateQueries(['families'])
            setShowEditFamily(false)
            setEditingFamily(null)
            Swal.fire({
                icon: 'success',
                title: 'Family Updated!',
                showConfirmButton: false,
                timer: 1500,
                timerProgressBar: true,
            })
        }
    })

    const { mutate: handleEditMember } = useMutation({
        mutationFn: () => editMember(editingMember.id, editMemberName, editMemberCategory, editMemberFamilyId),
        onSuccess: () => {
            queryClient.invalidateQueries(['families'])
            queryClient.invalidateQueries(['members'])
            setShowEditMember(false)
            setEditingMember(null)
            Swal.fire({
                icon: 'success',
                title: 'Member Updated!',
                showConfirmButton: false,
                timer: 1500,
                timerProgressBar: true,
            })
        }
    })

    const confirmDeleteMember = async (member) => {
        const result = await Swal.fire({
            title: 'Delete Member?',
            text: `"${member.name}" will be permanently removed.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete!',
            cancelButtonText: 'Cancel',
        })
        if (result.isConfirmed) {
            handleDeleteMember(member.id)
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
        if (result.isConfirmed) {
            handleDeleteFamily(family.id)
        }
    }

    const filteredFamilies = families.map((family) => ({
        ...family,
        members: (family.members || []).filter((m) => {
            const matchSearch = m.name.toLowerCase().includes(search.toLowerCase())
            const matchFilter = filter === 'All' || m.category === filter
            return matchSearch && matchFilter
        })
    })).filter((family) => family.members.length > 0)

    return (
        <Layout>
            <BackButton onClick={() => navigate('/dashboard')}>← Back</BackButton>
            <PageTitle>Members</PageTitle>
            <PageSubtitle>Manage all Members</PageSubtitle>

            <SearchInput
                placeholder="Search member..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <FilterRow>
                {['All', 'Youth', 'Adult', 'Children'].map((f) => (
                    <FilterButton
                        key={f}
                        active={filter === f}
                        onClick={() => setFilter(f)}
                    >
                        {f}
                    </FilterButton>
                ))}
            </FilterRow>

            <AddRow>
                <AddButton onClick={() => setShowAddFamily(true)}>+ Add Family</AddButton>
                <AddButton onClick={() => setShowAddMember(true)}>+ Add Member</AddButton>
            </AddRow>

            {/* Add Family Modal */}
            {showAddFamily && (
                <Modal>
                    <ModalCard>
                        <ModalTitle>Add New Family</ModalTitle>
                        <ModalInput
                            placeholder="Family name..."
                            value={newFamilyName}
                            onChange={(e) => setNewFamilyName(e.target.value)}
                        />
                        <ModalButtons>
                            <ModalCancel onClick={() => setShowAddFamily(false)}>Cancel</ModalCancel>
                            <ModalConfirm onClick={() => handleAddFamily()} disabled={!newFamilyName}>
                                Add
                            </ModalConfirm>
                        </ModalButtons>
                    </ModalCard>
                </Modal>
            )}

            {/* Add Member Modal */}
            {showAddMember && (
                <Modal>
                    <ModalCard>
                        <ModalTitle>Add New Member</ModalTitle>
                        <ModalSelect
                            value={selectedFamilyId}
                            onChange={(e) => setSelectedFamilyId(e.target.value)}
                        >
                            <option value="">Select family...</option>
                            {families.map((f) => (
                                <option key={f.id} value={f.id}>{f.family_name}</option>
                            ))}
                        </ModalSelect>
                        <ModalInput
                            placeholder="Member name..."
                            value={newMemberName}
                            onChange={(e) => setNewMemberName(e.target.value)}
                        />
                        <ModalSelect
                            value={newMemberCategory}
                            onChange={(e) => setNewMemberCategory(e.target.value)}
                        >
                            <option value="Youth">Youth</option>
                            <option value="Adult">Adult</option>
                            <option value="Children">Children</option>
                        </ModalSelect>
                        <ModalButtons>
                            <ModalCancel onClick={() => setShowAddMember(false)}>Cancel</ModalCancel>
                            <ModalConfirm
                                onClick={() => handleAddMember()}
                                disabled={!newMemberName || !selectedFamilyId}
                            >
                                Add
                            </ModalConfirm>
                        </ModalButtons>
                    </ModalCard>
                </Modal>
            )}

            {/* Edit Family Modal */}
            {showEditFamily && (
                <Modal>
                    <ModalCard>
                        <ModalTitle>Edit Family</ModalTitle>
                        <ModalInput
                            placeholder="Family name..."
                            value={editFamilyName}
                            onChange={(e) => setEditFamilyName(e.target.value)}
                        />
                        <ModalButtons>
                            <ModalCancel onClick={() => setShowEditFamily(false)}>Cancel</ModalCancel>
                            <ModalConfirm onClick={() => handleEditFamily()} disabled={!editFamilyName}>
                                Save
                            </ModalConfirm>
                        </ModalButtons>
                    </ModalCard>
                </Modal>
            )}

            {/* Edit Member Modal */}
            {showEditMember && (
                <Modal>
                    <ModalCard>
                        <ModalTitle>Edit Member</ModalTitle>
                        <ModalSelect
                            value={editMemberFamilyId}
                            onChange={(e) => setEditMemberFamilyId(e.target.value)}
                        >
                            <option value="">Select family...</option>
                            {families.map((f) => (
                                <option key={f.id} value={f.id}>{f.family_name}</option>
                            ))}
                        </ModalSelect>
                        <ModalInput
                            placeholder="Member name..."
                            value={editMemberName}
                            onChange={(e) => setEditMemberName(e.target.value)}
                        />
                        <ModalSelect
                            value={editMemberCategory}
                            onChange={(e) => setEditMemberCategory(e.target.value)}
                        >
                            <option value="Youth">Youth</option>
                            <option value="Adult">Adult</option>
                            <option value="Children">Children</option>
                        </ModalSelect>
                        <ModalButtons>
                            <ModalCancel onClick={() => setShowEditMember(false)}>Cancel</ModalCancel>
                            <ModalConfirm
                                onClick={() => handleEditMember()}
                                disabled={!editMemberName || !editMemberFamilyId}
                            >
                                Save
                            </ModalConfirm>
                        </ModalButtons>
                    </ModalCard>
                </Modal>
            )}

            {isLoading && <LoadingText>Loading members...</LoadingText>}

            <MemberList>
                {filteredFamilies.map((family) => (
                    <FamilyGroup key={family.id}>
                        <FamilyHeader>
                            <FamilyName>{family.family_name}</FamilyName>
                            <ActionButtons>
                                <EditButton onClick={() => {
                                    setEditingFamily(family)
                                    setEditFamilyName(family.family_name)
                                    setShowEditFamily(true)
                                }}>✏️</EditButton>
                                <DeleteFamilyButton onClick={() => confirmDeleteFamily(family)}>
                                    🗑
                                </DeleteFamilyButton>
                            </ActionButtons>
                        </FamilyHeader>
                        {family.members.map((member) => (
                            <MemberItem key={member.id}>
                                <MemberInfo>
                                    <MemberName>{member.name}</MemberName>
                                    <MemberCategory>({member.category})</MemberCategory>
                                </MemberInfo>
                                <ActionButtons>
                                    <EditButton onClick={() => {
                                        setEditingMember(member)
                                        setEditMemberName(member.name)
                                        setEditMemberCategory(member.category)
                                        setEditMemberFamilyId(member.family_id)
                                        setShowEditMember(true)
                                    }}>✏️</EditButton>
                                    <DeleteButton onClick={() => confirmDeleteMember(member)}>
                                        🗑
                                    </DeleteButton>
                                </ActionButtons>
                            </MemberItem>
                        ))}
                    </FamilyGroup>
                ))}
            </MemberList>
        </Layout>
    )
}

const BackButton = styled.button`
  background: none;
  border: none;
  color: #4f46e5;
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  margin-bottom: 8px;
`

const PageTitle = styled.h2`
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 4px;
`

const PageSubtitle = styled.p`
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 16px;
`

const SearchInput = styled.input`
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  margin-bottom: 12px;
  box-sizing: border-box;

  &:focus {
    border-color: #4f46e5;
  }
`

const FilterRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
`

const FilterButton = styled.button`
  padding: 6px 14px;
  border-radius: 20px;
  border: 1px solid ${p => p.active ? '#4f46e5' : '#d1d5db'};
  background: ${p => p.active ? '#4f46e5' : 'white'};
  color: ${p => p.active ? 'white' : '#6b7280'};
  font-size: 13px;
  cursor: pointer;
`

const AddRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
`

const AddButton = styled.button`
  flex: 1;
  padding: 10px;
  background: white;
  border: 1px dashed #4f46e5;
  color: #4f46e5;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: #ede9fe;
  }
`

const Modal = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 24px;
`

const ModalCard = styled.div`
  background: white;
  border-radius: 16px;
  padding: 24px;
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`

const ModalTitle = styled.h3`
  font-size: 16px;
  font-weight: 700;
  color: #1a1a2e;
`

const ModalInput = styled.input`
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;

  &:focus {
    border-color: #4f46e5;
  }
`

const ModalSelect = styled.select`
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  background: white;
`

const ModalButtons = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 4px;
`

const ModalCancel = styled.button`
  flex: 1;
  padding: 10px;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
`

const ModalConfirm = styled.button`
  flex: 1;
  padding: 10px;
  background: #4f46e5;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`

const MemberList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 40px;
`

const FamilyGroup = styled.div``

const FamilyHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`

const FamilyName = styled.p`
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`

const DeleteFamilyButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #ef4444;
`

const MemberItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px 16px;
  margin-bottom: 8px;
`

const MemberInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`

const MemberName = styled.p`
  font-size: 14px;
  font-weight: 500;
  color: #1a1a2e;
`

const MemberCategory = styled.p`
  font-size: 12px;
  color: #6b7280;
`

const DeleteButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #ef4444;
`

const LoadingText = styled.p`
  color: #6b7280;
  text-align: center;
  padding: 20px;
`

const ActionButtons = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`

const EditButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
`

export default MembersPage