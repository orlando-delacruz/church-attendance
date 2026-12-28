import Swal from 'sweetalert2'

// An open BottomSheet covers the whole page, so a question or error must be drawn inside it.
const openSheet = () => document.querySelector('dialog[open]') || document.body
const position = () => (window.innerWidth < 768 ? 'bottom' : 'center')

export const showError = (error) =>
    Swal.fire({
        target: openSheet(),
        icon: 'error',
        title: 'Error!',
        text: error?.message?.replace(/^AbortError: /, ''),
        confirmButtonColor: '#004B3C',
    })

export const confirmDiscard = async () => {
    const { isConfirmed } = await Swal.fire({
        target: openSheet(),
        icon: 'warning',
        title: 'You have not saved yet',
        text: 'If you leave now, your marks will be lost.',
        position: position(),
        showCancelButton: true,
        confirmButtonColor: '#B3261E',
        cancelButtonColor: '#4F625B',
        confirmButtonText: 'Leave without saving',
        focusCancel: true,
        cancelButtonText: 'Stay here',
    })
    return isConfirmed
}

export const confirmLogout = async () => {
    const { isConfirmed } = await Swal.fire({
        target: openSheet(),
        position: position(),
        icon: 'question',
        title: 'Log out?',
        text: 'You will need your email and password to get back in.',
        showCancelButton: true,
        focusCancel: true,
        confirmButtonColor: '#B3261E',
        cancelButtonColor: '#4F625B',
        confirmButtonText: 'Yes, log out',
        cancelButtonText: 'Stay logged in',
    })
    return isConfirmed
}

// Logging out would delete work that was never sent. Resolves 'send', 'logout' or null.
export const confirmUnsentLogout = async (count) => {
    const first = await Swal.fire({
        position: position(),
        icon: 'warning',
        title: 'Not everything is saved yet',
        text: `${count} ${count === 1 ? 'change is' : 'changes are'} still only on this phone.`,
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonColor: '#004B3C',
        denyButtonColor: '#B3261E',
        cancelButtonColor: '#4F625B',
        confirmButtonText: 'Send now',
        denyButtonText: 'Log out anyway',
        cancelButtonText: 'Stay',
    })
    if (first.isConfirmed) return 'send'
    if (!first.isDenied) return null
    const lose = await confirmDelete('Delete unsent work?', 'It cannot be recovered after logging out.')
    return lose ? 'logout' : null
}

// Resolves true when the name is new, or the user chooses to use it anyway.
// what: 'Family', 'Group' or 'Position'. existing: the records with those names.
export const confirmDuplicate = async (what, name, existing, ownId) => {
    const wanted = name.trim().toLowerCase()
    const taken = existing.some(
        (x) => x.id !== ownId && (x.family_name ?? x.name).trim().toLowerCase() === wanted
    )
    if (!taken) return true

    const { isConfirmed } = await Swal.fire({
        target: openSheet(),
        icon: 'warning',
        title: `${what} name already exists`,
        text: `There is already a "${name.trim()}" ${what.toLowerCase()}.`,
        position: position(),
        showCancelButton: true,
        confirmButtonColor: '#004B3C',
        cancelButtonColor: '#4F625B',
        confirmButtonText: 'Use it anyway',
        cancelButtonText: 'Cancel',
    })
    return isConfirmed
}

// Changing group takes away the positions held in the old one.
export const confirmMove = async (names) => {
    const { isConfirmed } = await Swal.fire({
        target: openSheet(),
        icon: 'warning',
        title: 'Remove from positions?',
        text: `${names.join(', ')} will no longer hold a position in the old group.`,
        position: position(),
        showCancelButton: true,
        focusCancel: true,
        confirmButtonColor: '#004B3C',
        cancelButtonColor: '#4F625B',
        confirmButtonText: 'Yes, move',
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
        position: position(),
        showCancelButton: true,
        focusCancel: true,
        confirmButtonColor: '#B3261E',
        cancelButtonColor: '#4F625B',
        confirmButtonText: 'Yes, delete',
        cancelButtonText: 'No, keep',
    })
    return isConfirmed
}
