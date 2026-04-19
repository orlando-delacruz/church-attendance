// src/pages/LoginPage/LoginPage.styled.js
import styled, { keyframes } from 'styled-components'


/* ─── Animations ─────────────────────────────────────────── */
const fadeUp = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
`

/* ─── Styled Components ──────────────────────────────────── */

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f9fafb;
  padding: 20px;

  /* Mobile-first: full-screen feel on small devices */
  @media (max-width: 480px) {
    padding: 0;
    align-items: stretch;
  }
`

const Card = styled.div`
  background: #ffffff;
  width: 100%;
  max-width: 402px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  padding: 25px 20px;
  animation: ${fadeUp} 0.4s ease both;

  /* Desktop: floating card */
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
  border-radius: 16px;

  /* Mobile: full height, no rounded corners */
  @media (max-width: 480px) {
    border-radius: 0;
    box-shadow: none;
    min-height: 100vh;
    justify-content: center;
    max-width: 100%;
  }
`

const Header = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  align-self: stretch;
`

const LogoWrapper = styled.div`
  width: 100px;
  height: 100px;
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
`

const Logo = styled.img`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
`

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
`

const Title = styled.h1`
  font-family: 'Poppins', sans-serif;
  font-size: 20px;
  font-weight: 600;
  line-height: 30px;
  color: #000000;
  margin: 0;
`

const Subtitle = styled.p`
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 21px;
  color: #000000;
  margin: 0;
`

const Form = styled.form`
  align-self: stretch;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
`

const FieldsWrapper = styled.div`
  align-self: stretch;
  display: flex;
  flex-direction: column;
  gap: 15px;
`

const FormGroup = styled.div`
  align-self: stretch;
  display: flex;
  flex-direction: column;
  gap: 5px;
`

const Label = styled.label`
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  font-weight: 400;
  line-height: 18px;
  color: #0c3c26; /* --secondary-color */
`

const InputWrapper = styled.div`
  align-self: stretch;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: #ffffff;
  border-radius: 9999px; /* pill shape from Figma */
  outline: 1.5px solid ${({ $focused }) => ($focused ? '#B8870D' : '#F9A825')};
  outline-offset: -1px;
  transition: outline-color 0.18s ease;
`

const Input = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  font-weight: 400;
  line-height: 21px;
  color: #1a1a2e;

  &::placeholder {
    color: #6b7280; /* --text-secondary */
  }
`

const ErrorText = styled.p`
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  color: #ef4444;
  text-align: center;
  margin: 0;
`

const LoginButton = styled.button`
  align-self: stretch;
  padding: 10px 20px;
  background: #f9a825; /* --primary-new */
  border: 1px solid #f9a825;
  border-radius: 9999px; /* pill shape from Figma */
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;

  font-family: 'Poppins', sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 21px;
  color: #ffffff; /* --text-white */
  text-align: center;

  &:hover:not(:disabled) {
    background-color: #b8870d;
    border-color: #b8870d;
  }

  &:disabled {
    background-color: #9ca3af;
    border-color: #9ca3af;
    cursor: not-allowed;
  }
`

export {
    Container, Card, Header, LogoWrapper, Logo,
    TitleGroup, Title, Subtitle, Form, FieldsWrapper,
    FormGroup, Label, InputWrapper, Input, ErrorText, LoginButton,
}