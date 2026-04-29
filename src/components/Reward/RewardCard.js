import React, { useState, useEffect, useRef } from "react";
import "./RewardCard.css";
import Confetti from "react-confetti";
import rewardCardBg from "../Assets/rewardCardBg.jpg";

const RewardCard = ({ points, onClose }) => {
  const [visible, setVisible] = useState(true);
  const confettiRef = useRef(null);
  const [borderWidth, setBorderWidth] = useState(100);

  useEffect(() => {
    const totalTime = 3000; 
    const intervalTime = 100; 
    const steps = totalTime / intervalTime;
    const decrement = 100 / steps;

    const interval = setInterval(() => {
      setBorderWidth((prev) => Math.max(prev - decrement, 0));
    }, intervalTime);

    const timeout = setTimeout(() => {
      setVisible(false);
      onClose();
      clearInterval(interval);
    }, totalTime);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [onClose]);

  useEffect(() => {
    if (visible && confettiRef.current) {
      setTimeout(() => {
        confettiRef.current({
          spread: 90,
          startVelocity: 30,
          elementCount: 500,
          dragFriction: 0.1,
          duration: 3000,
          delay: 0,
          width: 0.2,
          height: 0.2,
          colors: ["#FF5733", "#FFC300", "#C70039", "#900C3F", "#581845"],
        });
      }, 2000);
    }
  }, [visible]);

  return (
    <>
      {visible && (
        <div className="reward-card-overlay">
          <Confetti
            width={window.innerWidth}
            height={window.innerHeight}
            numberOfPieces={200}
            gravity={0.3}
            recycle={false}
            colors={["#ff0", "#ff4081", "#ff6f00", "#00c8ff"]}
          />
          <div className="coupon-container">
            <div
              className="coupon-message"
              style={{
                backgroundImage: `url(${rewardCardBg})`,
                maxHeight: "90px",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <p>Woohoo! Congratulations! You earned points</p>
            </div>
            <div className="coupon-details">
              <p className="coupon-code">{points}</p>
              <p className="total-saving">Total Earned Points!</p>
            </div>
            <div
              className="progress-bar"
              style={{
                width: `${borderWidth}%`,
                height: '5px',
                backgroundColor: 'red',
                transition: 'width 0.1s linear',
              }}
            ></div>
          </div>
        </div>
      )}
    </>
  );
};

export default RewardCard;
