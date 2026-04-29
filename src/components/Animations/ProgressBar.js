import React, { useEffect, useState } from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const AnimatedCircularProgressBar = ({ percentage }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => setProgress(percentage), 100);
    return () => clearTimeout(timeout);
  }, [percentage]);

  // Dynamic color based on progress percentage
  const getColor = (percentage) => {
    if (percentage >= 0 && percentage <= 10) {
      return '#ff4c4c'; // Red
    } else if (percentage > 10 && percentage <= 30) {
      return '#f9844a'; // Light Yellow
    } else if (percentage > 30 && percentage <= 60) {
      return '#f9c74f'; // Orange
    } else if (percentage > 60 && percentage <= 90) {
      return '#90be6d'; // Light Green
    } else {
      return '#43aa8b'; // Green
    }
  };

  return (
    <div style={{ padding: '20px', boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)', borderRadius: '50%', width: '100%', margin: '0 auto' }}>
    <CircularProgressbar
      value={progress}
      text={`${Math.round(progress)}%`}
      styles={buildStyles({
        pathColor: getColor(progress),
        textColor: '#3e98c7',
        trailColor: '#d6d6d6',
        strokeLinecap: 'round',
        textSize: '18px',
        pathTransitionDuration: 2,
        // Additional styles
        pathShadow: true,
        pathShadowColor: getColor(progress),
        textShadow: '0px 1px 2px rgba(0, 0, 0, 0.3)', // Slight shadow for text
        background: {
          fill: '#f7f9fc', // Light background color for progress bar
        },
        backgroundPadding: 6,
      })}
    />
  </div>
  );
};

export default AnimatedCircularProgressBar;
