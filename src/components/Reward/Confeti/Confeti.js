import React from "react";
import Confetti from "react-confetti";

const ConfettiEffect = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <Confetti
      width={window.innerWidth}
      height={window.innerHeight}
      numberOfPieces={200}
      gravity={0.3}
      recycle={false}
      colors={["#ff0", "#ff4081", "#ff6f00", "#00c8ff"]}
    />
  );
};

export default ConfettiEffect;
