import React, { useState, useEffect, useMemo } from "react";
import { Box, Typography } from "@mui/material";
import { BASE_URL } from '../config/apiConfig';

const AnimatedRibbon = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch(`${BASE_URL}/get_points_all`)
      .then((response) => response.json())
      .then((data) => {
        setData(data);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const { topThree, allZeroPoints } = useMemo(() => {
    const filteredData = data.filter(item => item.points > 0);
    const sortedData = filteredData.sort((a, b) => b.points - a.points);
    const topThree = sortedData.slice(0, 3);
    const allZeroPoints = filteredData.length === 0;
    return {
      topThree,
      allZeroPoints,
    };
  }, [data]);

  return (
    <Box
      sx={{
        height: "80px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "white",
        color: "black",
        position: "relative",
        overflow: "hidden",
        borderRadius: "12px",
        padding: "0 16px",
        gap: "12px",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          width: "100%",
          height: "100%",
          padding: "0 20px",
        }}
      >
        {data.length === 0 || allZeroPoints ? (
          <Typography
            sx={{
              color: "#000",
              fontSize: "14px",
              fontWeight: "600",
            }}
          >
            Top 3 Not Recognized
          </Typography>
        ) : (
          topThree.map((item, index) => (
            <Box
              key={index}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "100px", // Fixed width for each box
                textAlign: "center",
              }}
            >
              <Typography
                sx={{
                  backgroundColor: index === 0 ? "#FFD700" : index === 1 ? "#C0C0C0" : "#CD7F32",
                  color: "#fff",
                  fontWeight: "bold",
                  fontSize: "14px",
                  width: "30px",
                  height: "30px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  marginBottom: "5px",
                  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
                }}
              >
                {index + 1}
              </Typography>
              <Typography
                sx={{
                  color: "black",
                  fontSize: "12px",
                  fontWeight: "600",
                  textShadow: "1px 1px 2px rgba(0, 0, 0, 0.5)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  width: "100%", // Ensure text does not overflow the box
                }}
              >
                {item.employee_name === "A" ? "Anonymous SalesPerson" : item.employee_name}
              </Typography>
            </Box>
          ))
        )}
      </Box>
    </Box>
  );
};

export default AnimatedRibbon;
