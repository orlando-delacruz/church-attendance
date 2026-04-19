// src/components/ThemeSwitcher.jsx
import styled from 'styled-components'
import { useAppTheme } from '../context/ThemeContext'

const themeColors = {
    indigo: '#4f46e5',
    emerald: '#059669',
    rose: '#e11d48',
    amber: '#d97706',
    sky: '#0284c7',
}

function ThemeSwitcher() {
    const { themeName, switchTheme, themes } = useAppTheme()

    return (
        <Wrapper>
            <Label>Theme</Label>
            <Swatches>
                {Object.keys(themes).map((key) => (
                    <Swatch
                        key={key}
                        color={themeColors[key]}
                        active={themeName === key}
                        title={themes[key].name}
                        onClick={() => switchTheme(key)}
                    >
                        {themeName === key && <Check>✓</Check>}
                    </Swatch>
                ))}
            </Swatches>
        </Wrapper>
    )
}

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`

const Label = styled.p`
  font-size: 13px;
  color: ${({ theme }) => theme.textSecondary};
  white-space: nowrap;
`

const Swatches = styled.div`
  display: flex;
  gap: 8px;
`

const Swatch = styled.button`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: ${({ color }) => color};
  border: 3px solid ${({ active, color }) => active ? color : 'transparent'};
  outline: ${({ active }) => active ? '2px solid #fff' : 'none'};
  box-shadow: ${({ active }) => active ? '0 0 0 3px currentColor' : 'none'};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s;

  &:hover {
    transform: scale(1.15);
  }
`

const Check = styled.span`
  color: white;
  font-size: 12px;
  font-weight: 700;
`

export default ThemeSwitcher