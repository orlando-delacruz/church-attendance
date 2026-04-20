// src/components/loading/loading.js
import styled from "styled-components";
import { ClipLoader } from "react-spinners";

// Styled components
const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  width: 100%;
`;

const LoadingWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  width: 100%;
`;


export function LoadingSpinner({ size = 40, color = "#F9A825" }) {
  return (
    <LoadingContainer>
      <ClipLoader size={size} color={color} />
    </LoadingContainer>
  );
}


export function FullPageLoader({ size = 60, color = "#F9A825" }) {
  return (
    <LoadingWrapper>
      <ClipLoader size={size} color={color} />
    </LoadingWrapper>
  );
}