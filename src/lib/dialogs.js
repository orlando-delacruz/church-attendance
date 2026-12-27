import Swal from 'sweetalert2'

// An open BottomSheet covers the whole page, so a question or error must be drawn inside it.
const openSheet = () => document.querySelector('dialog[open]') || document.body

export const showError = (error) =>
    Swal.fire({
        target: openSheet(),
        icon: 'error',
        title: 'Error!',
        text: error?.message,
        confirmButtonColor: '#004B3C',
    })

export const confirmDiscard = async () => {
    const { isConfirmed } = await Swal.fire({
        target: openSheet(),
        icon: 'warning',
        title: 'Discard unsaved attendance?',
        text: 'Your changes have not been saved.',
        showCancelButton: true,
        confirmButtonColor: '#B3261E',
        cancelButtonColor: '#4F625B',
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
        target: openSheet(),
        icon: 'warning',
        title: 'Family name already exists',
        text: `There is already a "${name.trim()}" family.`,
        showCancelButton: true,
        confirmButtonColor: '#004B3C',
        cancelButtonColor: '#4F625B',
        confirmButtonText: 'Use it anyway',
        cancelButtonText: 'Cancel',
    })
    return isConfirmed
}

// Not drawn inside a sheet: the sheet usually closes right after a success.
export const showSuccess = (title) =>
    Swal.fire({
        icon: 'success',
        title,
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
    })

export const confirmDelete = async (title, text) => {
    const { isConfirmed } = await Swal.fire({
        target: openSheet(),
        icon: 'warning',
        title,
        text,
        showCancelButton: true,
        focusCancel: true,
        confirmButtonColor: '#B3261E',
        cancelButtonColor: '#4F625B',
        confirmButtonText: 'Yes, delete',
        cancelButtonText: 'No, keep',
    })
    return isConfirmed
}
