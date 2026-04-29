import React from "react";
import styled from "styled-components";
import { motion } from "framer-motion";

// Styled component using framer-motion for animations and styled-components for styling
const StyledCardContainer = styled(motion.div)`
  background-color: #ffffff; // Card background color
  color: #333333; // Dark text color for readability
  border-radius: 12px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
  padding: 20px;
  transition: transform 0.3s ease, box-shadow 0.3s ease, background-color 0.3s ease;

  // Hover effect for the card
  &:hover {
    transform: translateY(-2px) scale(0.99);
    box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.2);
  }

  // Title styling
  h5 {
    font-size: 20px;
    font-weight: 600;
    color: #333333; // Darker color for title
    margin-bottom: 10px;
  }

  // Price styling
  p {
    font-size: 24px;
    font-weight: 700;
    color: #007bff; // Blue color for price to highlight
    margin: 10px 0;
  }

  // Divider styling
  hr {
    border: 1px solid #ddd;
    margin: 20px 0; // Increased margin for better separation
  }

  // Subtitle styling
  .ledger-card-sub {
    display: flex;
    justify-content: space-around; // Distribute space evenly
    align-items: center;
    margin-top: 20px;

    div {
      text-align: left; // Align text to the left within each section
      margin: 0 10px; // Margin for spacing between sections

      h6 {
        font-size: 16px;
        font-weight: 500;
        color: #555555; // Subtle color for subtitles
        margin-bottom: 5px;
      }

      p {
        font-size: 18px;
        font-weight: 600;
        color: #333333; // Dark color for amounts
      }
    }
  }
`;

// Functional component to render the StyledCard with dynamic content via props
const StyledCard = ({ title, content }) => (
  <StyledCardContainer whileHover={{ scale: 1.02 }}>
    <h5>{title}</h5>
    {content}
  </StyledCardContainer>
);

export default StyledCard;
