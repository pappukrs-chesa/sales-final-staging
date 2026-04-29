import React from 'react';
import errorImage from '../Error/Error.jpg';
import './NotFound.css';  // Adding a CSS file for styles
import { useNavigate } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);  // This will navigate to the previous page
  };

  return (
    <div className="not-found-container">
      <div className="not-found-content">
        <h1 className="error-title">500 - Internal Server Error</h1>
        <p className="error-message">Oops! There is some technical issues.</p>
        <img src={errorImage} alt="Error" className="error-image" />
        <button className="back-button" onClick={handleGoBack}>Go Back</button>
      </div>
    </div>
  );
};

export default NotFound;
