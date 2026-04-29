import React, { useEffect, useState } from "react";

const VideoSlide = ({ title, description, videoSrc, resetVideo }) => {
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const handlePlayVideo = () => {
    setIsVideoPlaying(true);
  };

  // Effect to reset video playback when resetVideo changes
  useEffect(() => {
    if (resetVideo) {
      setIsVideoPlaying(false);
    }
  }, [resetVideo]);

  const styles = {
    centerContent: {
      marginTop: "10%",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      height: "100%",
      padding: "20px",
      textAlign: "center",
    },
    heading: {
      marginBottom: "10px",
    },
    paragraph: {
      marginBottom: "20px",
    },
    button: {
      padding: "10px 20px",
      fontSize: "16px",
      backgroundColor: "#4CAF50",
      color: "white",
      border: "none",
      borderRadius: "50px",
      cursor: "pointer",
      transition: "transform 0.3s ease, background-color 0.3s ease",
      display: "flex",
      alignItems: "center",
    },
    buttonHover: {
      fontSize: "18px",
      backgroundColor: "#45a049",
    },
    video: {
      width: "100%",
      height: "100%",
      animation: "fadeIn 1s ease-in-out",
    },
  };

  return (
    <div style={{ width: "100%", height: "100%" }}>
      {!isVideoPlaying ? (
        <div style={styles.centerContent}>
          <h3 style={styles.heading}>{title}</h3>
          <p style={styles.paragraph}>{description}</p>

          <button
            onClick={handlePlayVideo}
            style={styles.button}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor =
                styles.buttonHover.backgroundColor)
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = styles.button.backgroundColor)
            }
          >
            <span style={{ marginRight: "8px", transform: "scale(1.2)" }}>
              ▶
            </span>
            Play Video
          </button>
        </div>
      ) : (
        <video controls autoPlay style={styles.video} src={videoSrc}>
          Your browser does not support the video tag.
        </video>
      )}
    </div>
  );
};

export default VideoSlide;
