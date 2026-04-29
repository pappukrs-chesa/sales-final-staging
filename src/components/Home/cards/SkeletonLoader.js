import React from "react";
import styled, { keyframes } from "styled-components";

// Animation for the pulse effect
const pulseAnimation = keyframes`
  0% {
    background-color: #f0f0f0;
  }
  50% {
    background-color: #e0e0e0;
  }
  100% {
    background-color: #f0f0f0;
  }
`;

// Container for the skeleton loader
const SkeletonContainer = styled.div`
  background-color: #ffffff;
  border-radius: 12px;
  width: calc(
    298.8% - ${({ isSidebarOpen }) => (isSidebarOpen ? "650px" : "0px")}
  );
  height: 200px; // Adjust to match LeadsCard height
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  animation: ${pulseAnimation} 1.5s infinite ease-in-out;
  box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.1);
`;

// Style for individual skeleton rows
const SkeletonRow = styled.div`
  background-color: #e0e0e0;
  height: 20px;
  width: ${(props) => props.width || "100%"};
  border-radius: 4px;
  margin-bottom: 10px; // Add margin for spacing between rows
`;

// Style for the skeleton table layout
const SkeletonTable = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr); // Adjust based on table columns
  grid-gap: 15px;
`;

// Row layout for skeleton table
const SkeletonTableRow = styled.div`
  display: contents; // Allows children to inherit grid layout
`;

// Skeleton Loader Component
const SkeletonLoader = () => {
  return (
    <SkeletonContainer>
      {/* Header Row */}
      <SkeletonRow width="30%" />
      
      {/* Skeleton Table */}
      <SkeletonTable>
        <SkeletonTableRow>
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
        </SkeletonTableRow>
        <SkeletonTableRow>
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
        </SkeletonTableRow>
        <SkeletonTableRow>
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
        </SkeletonTableRow>
        <SkeletonTableRow>
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
          <SkeletonRow width="100%" />
        </SkeletonTableRow>
      </SkeletonTable>
    </SkeletonContainer>
  );
};

export default SkeletonLoader;
