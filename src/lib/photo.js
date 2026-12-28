const MAX_SIDE = 800

// Makes a chosen picture small enough to keep on the phone and send on a weak signal.
export async function shrinkPhoto(file) {
    let picture
    try {
        picture = await createImageBitmap(file)
    } catch {
        throw new Error('This file is not a photo the app can read.')
    }
    const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(picture.width * scale)
    canvas.height = Math.round(picture.height * scale)
    const context = canvas.getContext('2d')
    // JPEG has no see-through parts; without this they turn black.
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(picture, 0, 0, canvas.width, canvas.height)
    picture.close()
    return canvas.toDataURL('image/jpeg', 0.7)
}
