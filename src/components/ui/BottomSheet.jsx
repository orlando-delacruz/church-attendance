import { useEffect, useId, useRef } from 'react'
import styled, { keyframes } from 'styled-components'
import Icon from './Icon'

const rise = keyframes`
    from { transform: translateY(100%); }
    to { transform: translateY(0); }
`

// The dialog fills the screen, so popups drawn inside it are centred on the page.
const Dialog = styled.dialog`
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    border: 0;
    background: rgba(4, 34, 26, 0.6);

    &[open] {
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        align-items: center;
    }

    &::backdrop {
        background: transparent;
    }
`

const Panel = styled.div`
    display: flex;
    flex-direction: column;
    gap: 18px;
    width: 100%;
    max-width: 480px;
    max-height: 92dvh;
    overflow-y: auto;
    padding: 18px 20px calc(28px + env(safe-area-inset-bottom));
    border-radius: 30px 30px 0 0;
    background: ${({ theme }) => theme.surface};
    color: ${({ theme }) => theme.textPrimary};
    animation: ${rise} 0.22s ease-out;
`

const Head = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;

    h2 {
        color: ${({ theme }) => theme.primary};
        font-size: 25px;
    }
`

const Close = styled.button`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border: 0;
    border-radius: 50%;
    background: ${({ theme }) => theme.primaryLight};
    color: ${({ theme }) => theme.primary};
    cursor: pointer;
`

const popupOpen = () => Boolean(document.querySelector('.swal2-container'))

// Render it only while it should be open. The native dialog keeps focus inside,
// closes on Escape and gives focus back to the button that opened it.
function BottomSheet({ title, onClose, children }) {
    const ref = useRef(null)
    const titleId = useId()

    useEffect(() => {
        const dialog = ref.current
        const opener = document.activeElement
        dialog.showModal()
        return () => {
            dialog.close()
            opener?.focus()
        }
    }, [])

    return (
        <Dialog
            ref={ref}
            aria-labelledby={titleId}
            onCancel={(e) => {
                e.preventDefault()
                if (!popupOpen()) onClose()
            }}
            // The browser can close a dialog without "cancel" after repeated Escape.
            onClose={() => !ref.current?.open && onClose()}
            onClick={(e) => e.target === ref.current && onClose()}
        >
            <Panel>
                <Head>
                    <h2 id={titleId}>{title}</h2>
                    <Close type="button" aria-label="Close" onClick={onClose}>
                        <Icon name="x" />
                    </Close>
                </Head>
                {children}
            </Panel>
        </Dialog>
    )
}

export default BottomSheet
