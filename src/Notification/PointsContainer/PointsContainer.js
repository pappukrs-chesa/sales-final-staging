import React from "react";
import { usePoints } from "../../ContextAPI/PointsContext";
import Ccoin from '../../components/Assets/c-letter-coin-color-icon-600nw-1303381348-removebg-preview.png';

const PointsContainer = () => {
  const {earnedPoints} = usePoints();

  return (
    <div>
      <div>
        <img src={Ccoin} alt="Coin icon" style={{ width: "100px", height: "100px" }} />
        <span>{earnedPoints !== null ? earnedPoints : 'Loading...'}</span>
      </div>
    </div>
  );
};

export default PointsContainer;
