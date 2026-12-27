import styled from 'styled-components'
import logo from '../assets/logo.png'

const Box = styled.span`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: ${({ $size }) => $size}px;
    height: ${({ $size }) => $size}px;
    border-radius: ${({ $size }) => Math.round($size * 0.3)}px;
    background: #ffffff;

    img {
        width: 80%;
        height: 80%;
        object-fit: contain;
    }
`

function Logo({ size = 50, className }) {
    return (
        <Box $size={size} className={className}>
            <img src={logo} alt="Seventh-day Adventist logo" />
        </Box>
    )
}

export default Logo
