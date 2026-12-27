import Swal from 'sweetalert2'

export const showError = (error) =>
    Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: error?.message,
        confirmButtonColor: '#F9A825',
    })

export const confirmDiscard = async () => {
    const { isConfirmed } = await Swal.fire({
        icon: 'warning',
        title: 'Discard unsaved attendance?',
        text: 'Your changes have not been saved.',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Discard',
        focusCancel: true,
        cancelButtonText: 'Stay',
    })
    return isConfirmed
}

// Resolves true when the name is new, or the user chooses to use it anyway.
export const confirmDuplicateFamily = async (name, families, ownId) => {
    const wanted = name.trim().toLowerCase()
    const taken = families.some(
        (f) => f.id !== ownId && f.family_name.trim().toLowerCase() === wanted
    )
    if (!taken) return true

    const { isConfirmed } = await Swal.fire({
        icon: 'warning',
        title: 'Family name already exists',
        text: `There is already a "${name.trim()}" family.`,
        showCancelButton: true,
        confirmButtonColor: '#F9A825',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Use it anyway',
        cancelButtonText: 'Cancel',
    })
    return isConfirmed
}
