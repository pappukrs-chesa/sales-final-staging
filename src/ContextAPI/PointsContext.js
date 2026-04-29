import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { act } from "react";
import { BASE_URL } from '../config/apiConfig';

const PointsContext = createContext();

export const PointsProvider = ({ children }) => {
  const [earnedPoints, setEarnedPoints] = useState(null);

  const fetchPoints = async () => {
    try {
      const employeeId = sessionStorage.getItem("employeeID");
      if (!employeeId) throw new Error("No employee ID found in session");

      const response = await axios.get(`${BASE_URL}/get_points`, {
        params: { employeeid: employeeId },
      });

      const data = response.data;
      if (data && data.length > 0) {
        setEarnedPoints(data[0].points);
        sessionStorage.setItem("points", data[0].points);
      } else {
        setEarnedPoints(0);
      }
    } catch (error) {
      console.error("Error fetching points:", error);
      setEarnedPoints(0);
    }
  };

  useEffect(() => {
    fetchPoints();
  }, []);

  const addPointsToTable = async (points, activityType) => {
    try {
      const employeeId = sessionStorage.getItem("employeeID");
      if (!employeeId) throw new Error("No employee ID found in session");

      const response = await fetch(`${BASE_URL}/add_points`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          employeeid: employeeId,
          points: points,
          activity_type: activityType,
        }),
      });

      const result = await response.json();
      if (response.ok) {
        console.log("Points added successfully:", result);
        await fetchPoints(); 
        return true;
      } else {
        throw new Error(result.message || "Failed to add points");
      }
    } catch (error) {
      console.error("Error adding points:", error);
      return false;
    }
  }; 

  return (
    <PointsContext.Provider value={{ earnedPoints, addPointsToTable }}>
      {children}
    </PointsContext.Provider>
  );
};

export const usePoints = () => useContext(PointsContext);
