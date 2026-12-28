import styled from 'styled-components'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import { IconTile } from '../../components/ui/ListRow'

const Steps = styled.ol`
    display: flex;
    flex-direction: column;
    gap: 14px;
    list-style: none;

    li {
        display: flex;
        align-items: center;
        gap: 16px;
    }

    b {
        display: block;
        font-size: 19px;
    }

    span span {
        color: ${({ theme }) => theme.textSecondary};
    }
`

function StepSheet({ title, steps, onClose }) {
    return (
        <BottomSheet title={title} onClose={onClose}>
            <Steps>
                {steps.map(([icon, tone, name, text], i) => (
                    <li key={name}>
                        <IconTile name={icon} tone={tone} size={30} />
                        <span>
                            <b>{i + 1}. {name}</b>
                            <span>{text}</span>
                        </span>
                    </li>
                ))}
            </Steps>
            <Button block onClick={onClose}>Got it</Button>
        </BottomSheet>
    )
}

export function HelpSheet({ onClose }) {
    return (
        <StepSheet
            title="How to use this app"
            onClose={onClose}
            steps={[
                ['clip', 'gold', 'Tap Attendance', 'The big yellow button.'],
                ['tap', 'teal', 'Open your group and tap each name', 'Yellow means the person is here.'],
                ['save', 'green', 'Tap Save attendance', 'That is all. You can change it later.'],
                ['offline', 'purple', 'No internet? Keep going', 'It is kept on this phone and sent when you open the app with internet.'],
            ]}
        />
    )
}

export function IosInstallSheet({ onClose }) {
    return (
        <StepSheet
            title="Install on iPhone"
            onClose={onClose}
            steps={[
                ['download', 'gold', 'Tap Share', 'The square with an arrow, in Safari.'],
                ['plus', 'teal', 'Add to Home Screen', 'Scroll down to find it.'],
                ['check', 'green', 'Tap Add', 'The app appears with your other apps.'],
            ]}
        />
    )
}
