import styled from 'styled-components'
import Icon from './Icon'

const Thumb = styled.span`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    width: ${({ $size }) => $size}px;
    height: ${({ $size }) => $size}px;
    border-radius: 16px;
    background: ${({ theme }) => theme.primaryLight};
    color: ${({ theme }) => theme.primary};

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
`

const Banner = styled.img`
    display: block;
    flex: none;
    width: 100%;
    height: 190px;
    border-radius: ${({ theme }) => theme.radius.xl};
    object-fit: cover;
`

// A small square beside the group's name, which already says what it is.
export function GroupThumb({ photo, size = 56 }) {
    return (
        <Thumb $size={size} aria-hidden="true">
            {photo ? <img src={photo} alt="" /> : <Icon name="folder" size={Math.round(size * 0.47)} />}
        </Thumb>
    )
}

export const GroupBanner = ({ photo, name }) => <Banner src={photo} alt={`${name} group photo`} />
