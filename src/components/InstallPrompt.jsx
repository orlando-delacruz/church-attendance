import { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'

function InstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] = useState(null)
    const [show, setShow] = useState(false)

    useEffect(() => {
        const handler = (e) => {
            e.preventDefault()
            setDeferredPrompt(e)
            setShow(true)
        }
        window.addEventListener('beforeinstallprompt', handler)
        return () => window.removeEventListener('beforeinstallprompt', handler)
    }, [])

    const handleInstall = async () => {
        if (!deferredPrompt) return
        deferredPrompt.prompt()
        const { outcome } = await deferredPrompt.userChoice
        if (outcome === 'accepted') setShow(false)
        setDeferredPrompt(null)
    }

    if (!show) return null

    return (
        <div style={{
            position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
            background: '#fff', border: '1.5px solid #F9A825', borderRadius: 16,
            boxShadow: '0 8px 32px rgba(0,0,0,0.15)', padding: '16px 20px',
            display: 'flex', alignItems: 'center', gap: 12,
            zIndex: 9999, width: 'calc(100% - 48px)', maxWidth: 400,
            fontFamily: "'Figtree', system-ui, sans-serif",
        }}>
            <Icon icon="mdi:download-circle" width={36} color="#F9A825" />
            <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 600, fontSize: 14, color: '#0C3C26' }}>
                    I-install ang App
                </p>
                <p style={{ margin: 0, fontSize: 12, color: '#6b7280' }}>
                    I-add sa home screen para mas mabilis na access
                </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button onClick={handleInstall} style={{
                    background: '#F9A825', color: '#fff', border: 'none',
                    borderRadius: 8, padding: '7px 14px', fontSize: 12,
                    fontWeight: 600, cursor: 'pointer',
                }}>
                    Install
                </button>
                <button onClick={() => setShow(false)} style={{
                    background: 'transparent', border: '1px solid #d1d5db',
                    borderRadius: 8, padding: '6px 14px', fontSize: 12,
                    color: '#6b7280', cursor: 'pointer',
                }}>
                    Mamaya
                </button>
            </div>
        </div>
    )
}

export default InstallPrompt