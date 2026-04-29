import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";

const spinSoundUrl = "/slotmachinesound.wav"; // Replace with the actual path
const isMobile = window.innerWidth <= 760;
const SlotMachine = ({ value }) => {
  const [displayValues, setDisplayValues] = useState([]);
  const [hasRun, setHasRun] = useState(false);

  useEffect(() => {
    // Validate the value prop
    let targetValues;
    if (typeof value === "number") {
      if (isNaN(value)) {
        targetValues = [0];
      } else {
        const strValue = value.toString();
        targetValues = [...strValue].map((char) =>
          char === "-" ? "-" : Number(char)
        );
      }
    } else if (Array.isArray(value)) {
      targetValues =
        value.length &&
        value.every((num) => typeof num === "number" && !isNaN(num))
          ? value
          : [0];
    } else {
      targetValues = [0];
    }

    // Check localStorage to see if the animation has already run
    const animationRun = localStorage.getItem("slotMachineAnimationRun");

    if (!animationRun) {
      setDisplayValues(Array(targetValues.length).fill(0)); // Initialize as an array of zeros

      let interval;

      if (targetValues.length > 0) {
        interval = setInterval(() => {
          setDisplayValues((prev) => prev.map((val) => (val + 1) % 10)); // Simulate spinning each reel
        }, 100);
      }

      const timer = setTimeout(() => {
        clearInterval(interval);
        setDisplayValues(targetValues); // Stop at the provided array of values
        localStorage.setItem("slotMachineAnimationRun", "true"); // Mark animation as run
      }, 3000); // Runs for 3 seconds

      return () => {
        clearInterval(interval);
        clearTimeout(timer);
      };
    } else {
      // If the animation has already run, set displayValues directly to targetValues
      setDisplayValues(targetValues);
      setHasRun(true); // Update state to reflect that animation has run
    }
  }, [value]);

  return (
    <div style={styles.machineContainer}>
      <div style={styles.slotFrame}>
        {displayValues.map((val, index) => (
          <div
            key={index}
            style={{
              ...styles.slotReel,
              color:
                val === "-" || (typeof val === "number" && value < 0)
                  ? "red"
                  : "#fff",
            }}
          >
            {val}
          </div>
        ))}
      </div>
    </div>
  );
};

SlotMachine.propTypes = {
  value: PropTypes.oneOfType([
    PropTypes.number, // Allows a number
    PropTypes.arrayOf(PropTypes.number), // Allows an array of numbers
  ]).isRequired,
};

const styles = {
  machineContainer: {
    width: isMobile ? "80px" : "170px",
    height: isMobile ? "45px" : "60px",
    backgroundColor: "#333",
    borderRadius: "15px",
    border: "5px solid #d4af37",
    boxShadow: "0 8px 16px rgba(0, 0, 0, 0.6)",
    padding: isMobile ? "5px" : "10px",
    margin: isMobile ? "5px auto" : "0 auto",
    top: isMobile ? "15px" : "30px",
  },
  slotFrame: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: isMobile ? "20px" : "30px",
    backgroundColor: "#000",
    borderRadius: "10px",
    overflow: "hidden",
    border: "2px solid #d4af37",
  },
  slotReel: {
    width: isMobile ? "60px" : "80px",
    height: isMobile ? "60%" : "80%",
    fontSize: isMobile ? "16px" : "20px",
    fontWeight: "bold",
    color: "#fff",
    backgroundColor: "#222",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "5px",
  },
};

export default SlotMachine;
