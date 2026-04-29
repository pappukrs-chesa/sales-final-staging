import React, { useRef, useState } from "react";
import { Modal, Carousel } from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import "antd/dist/reset.css"; 
import filterSelection from "../../Assets/filterSelection.mp4"; 
import filtering2 from "../../Assets/filtering2.mp4";
import filtering3 from "../../Assets/filtering3.mp4";
import postingOrder from "../../Assets/postingOrder.mp4";
import forecastOrderDate from "../../Assets/forecastOrderDate.mp4";
import enterLead from "../../Assets/EnterLeads.mp4";
import forecastLead from "../../Assets/forecastLead.mp4";
import followUpDate from "../../Assets/followUpDate.mp4";
import followUpDate2 from "../../Assets/followUpDate2.mp4";
import patchWon from "../../Assets/patchWon.mp4";
import VideoSlide from "./VideoSlide"; 

const DemoModal = ({ isVisible, onClose }) => {
  const carouselRef = useRef();
  const [resetVideoIndex, setResetVideoIndex] = useState(null); 

  const styles = {
    modalBody: {
      position: "relative",
      height: "100%",
    },
    video: {
      width: "100%",
      height: "100%",
      animation: "fadeIn 1s ease-in-out", 
    },
    arrow: {
      fontSize: "24px",
      color: "black",
      cursor: "pointer",
      zIndex: 1,
    },
  };

  const handleAfterChange = (current) => {
    setResetVideoIndex(current); 
  };

  const keyframes = `
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px); // Optional: slight upward motion
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}`;

  return (
    <div>
      <style>{keyframes}</style>
      <Modal
        open={isVisible}
        onCancel={onClose}
        footer={null}
        width={800}
        style={{ backdropFilter: "blur(5px)", color: "#ffe6e6" }}
        centered
      >
        <div style={styles.modalBody}>
          <Carousel
            ref={carouselRef}
            effect="fade"
            autoplay={false}
            afterChange={handleAfterChange}
          >
            {/* Slide 1 */}
            <VideoSlide
              title="Are you unsure about how to apply filters for booking and invoicing?"
              description="Watch our informative video below for a step-by-step guide that will help you navigate through the process with ease."
              videoSrc={filterSelection}
              resetVideo={resetVideoIndex === 0}
            />

            {/* Slide 2 */}
            <VideoSlide
              title="Are you unsure about how to apply filters for forecasted orders and Leads in pipeline?"
              description="Watch our informative video below for a step-by-step guide that will help you navigate through the process with ease."
              videoSrc={filtering2}
              resetVideo={resetVideoIndex === 1}
            />

            {/* Slide 3 */}
            <VideoSlide
              title="Are you a coordinator or sales head? Want to know filtering for Employees and time period?"
              description="Watch our informative video below for a step-by-step guide that will help you navigate through the process with ease."
              videoSrc={filtering3}
              resetVideo={resetVideoIndex === 2}
            />

            {/* Slide 4 */}
            <VideoSlide
              title="Having trouble with Posting Order?"
              description="Watch our informative video below for a step-by-step guide that will help you navigate through the process with ease."
              videoSrc={postingOrder}
              resetVideo={resetVideoIndex === 3}
            />

            {/* Slide 5 */}
            <VideoSlide
              title="How to forecast Dispatch Date of an Order?"
              description="Watch our informative video below for a step-by-step guide that will help you navigate through the process with ease."
              videoSrc={forecastOrderDate}
              resetVideo={resetVideoIndex === 4}
            />

            {/* Slide 6 */}
            <VideoSlide
              title="How to Enter a New Lead?"
              description="Watch our informative video below for a step-by-step guide that will help you navigate through the process with ease."
              videoSrc={enterLead}
              resetVideo={resetVideoIndex === 5}
            />

            {/* Slide 7 */}
            <VideoSlide
              title="How to forecast Predicted Closing Date of a Lead?"
              description="Watch our informative video below for a step-by-step guide that will help you navigate through the process with ease."
              videoSrc={forecastLead}
              resetVideo={resetVideoIndex === 6}
            />

             {/* Slide 8 */}
             <VideoSlide
              title="How to add followup for a lead on Open leads Page?"
              description="Watch our informative video below for a step-by-step guide that will help you navigate through the process with ease."
              videoSrc={followUpDate}
              resetVideo={resetVideoIndex === 7}
            />

            {/* Slide 9 */}
            <VideoSlide
              title="How to add followup for a lead on View Lead Page?"
              description="Watch our informative video below for a step-by-step guide that will help you navigate through the process with ease."
              videoSrc={followUpDate2}
              resetVideo={resetVideoIndex === 8}
            />

            {/* Slide 10 */}
            <VideoSlide
              title="Having trouble with patching a Lead to won Order?"
              description="Watch our informative video below for a step-by-step guide that will help you navigate through the process with ease."
              videoSrc={patchWon}
              resetVideo={resetVideoIndex === 9}
            />
          </Carousel>

          {/* Left and Right Arrows */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "0",
              transform: "translateY(-50%)",
            }}
          >
            <LeftOutlined
              style={styles.arrow}
              onClick={() => carouselRef.current.prev()}
            />{" "}
            {/* Go to previous slide */}
          </div>
          <div
            style={{
              position: "absolute",
              top: "50%",
              right: "0",
              transform: "translateY(-50%)",
            }}
          >
            <RightOutlined
              style={styles.arrow}
              onClick={() => carouselRef.current.next()}
            />{" "}
            {/* Go to next slide */}
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default DemoModal;
