// Runs in the page: fits, readable, big enough to tap, and named.
export function audit() {
    const problems = []
    const visible = (el) => {
        const box = el.getBoundingClientRect()
        const style = getComputedStyle(el)
        return box.width > 1 && box.height > 1 && style.visibility !== 'hidden' && style.opacity !== '0'
    }
    if (document.documentElement.scrollWidth > innerWidth) problems.push('wider than the screen')

    for (const el of document.querySelectorAll('button, a, input, select, label')) {
        if (!visible(el) || (el.tagName === 'LABEL' && !el.querySelector('input[type=checkbox]'))) continue
        const box = el.getBoundingClientRect()
        // A field inside a taller box is tapped through the box.
        const tall = el.tagName === 'INPUT' ? el.parentElement.getBoundingClientRect().height : box.height
        const what = `${el.tagName} "${(el.getAttribute('aria-label') || el.innerText || el.placeholder || '').slice(0, 30)}"`
        if (tall < 44 || box.width < 44) problems.push(`small target: ${what} ${Math.round(box.width)}x${Math.round(tall)}`)
        const named = el.innerText?.trim() || el.getAttribute('aria-label') || el.labels?.length || el.placeholder
        if (!named) problems.push(`no name: ${what}`)
    }

    const rgb = (color) => (color.match(/[\d.]+/g) || []).map(Number)
    const light = ([r, g, b]) => {
        const f = (c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    }
    const background = (el) => {
        for (let node = el; node; node = node.parentElement) {
            const c = rgb(getComputedStyle(node).backgroundColor)
            if (c.length === 3 || c[3] === 1) return c
        }
        return [255, 255, 255]
    }
    for (const el of document.querySelectorAll('body *')) {
        const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
        if (!text || !visible(el) || el.closest('svg, button:disabled, option')) continue
        const style = getComputedStyle(el)
        const size = parseFloat(style.fontSize)
        const words = el.innerText.slice(0, 30)
        if (size < 13) problems.push(`small text ${size}px: ${words}`)
        const fg = rgb(style.color)
        if (fg[3] !== undefined && fg[3] < 1) continue
        const [hi, lo] = [light(fg), light(background(el))].sort((a, b) => b - a)
        const ratio = (hi + 0.05) / (lo + 0.05)
        const large = size >= 24 || (size >= 18.6 && Number(style.fontWeight) >= 700)
        if (ratio < (large ? 3 : 4.5)) problems.push(`low contrast ${ratio.toFixed(1)}: ${words}`)
    }
    return [...new Set(problems)]
}
