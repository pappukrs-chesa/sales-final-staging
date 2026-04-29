import React, { useState, useEffect, useMemo } from "react";
import { Card, Avatar, List, Typography, Divider } from "antd";
import { Paper } from "@mui/material";
import { BASE_URL } from '../../../../../config/apiConfig';

const { Text, Title } = Typography;

const LeaderBoard = () => {
  const [data, setData] = useState([]);
  const isMobile = window.innerWidth <= 760;

  useEffect(() => {
    fetch(`${BASE_URL}/get_points_all`)
      .then((response) => response.json())
      .then((data) => {
        setData(data);
      })
      .catch((error) => console.error("Error fetching data:", error));
  }, []);

  const { topThree, employees } = useMemo(() => {
    const sortedData = [...data].sort((a, b) => b.points - a.points);
    return {
      topThree: sortedData.slice(0, 3),
      employees: sortedData.slice(3),
    };
  }, [data]);

  return (
    <Paper
      elevation={3}
      style={{
        width: "98.5%",
        margin: "-10px 20px 20px 20px",
        borderRadius: "15px",
        boxSizing: "border-box",
        padding: '30px',
      }}
    >
      <Title
        level={3}
        style={{
          textAlign: "center",
          marginBottom: "20px",
          marginLeft: '-30px',
          width: '106%',
          marginTop: "-30px",
          color: "#4A90E2",
          fontWeight: "bold",
          letterSpacing: "1.5px",
          textTransform: "uppercase",
          textShadow: "2px 2px 4px rgba(0, 0, 0, 0.2)",
          padding: "10px 0",
          background:
            "linear-gradient(to right,rgb(238, 197, 187),rgb(250, 246, 242))",
        }}
      >
        Leaderboard
      </Title>
      <Divider style={{ margin: "0 0 20px 0", width: '106%', marginLeft: '-30px' }} />
      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
        {/* Top 3 Card */}
        <Card
          title="Top 3"
          style={{
            flex: 1,
            textAlign: "center",
            borderRadius: "8px",
            margin: "5px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
            marginBottom: "5px",
            color: "#fff",
          }}
          headStyle={{ backgroundColor: "#fafafa", fontWeight: "bold" }}
        >
          <div
            style={{
              marginTop: "-50px",
              display: "flex",
              justifyContent: "center",
              alignItems: "flex-end",
              height: "240px",
              width: isMobile ? "160px" : "450px",
              position: "relative",
            }}
          >
            {/* 2nd Place */}
            {topThree[1] && (
              <div
                style={{
                  textAlign: "center",
                  position: "absolute",
                  left: "5%",
                  bottom: "0",
                }}
              >
                <Avatar size={70} style={{ backgroundColor: "#9c57c0", width: isMobile ? '30px' : '70px', height: isMobile ? '30px' : '70px'
                 }}>
                  {topThree[1].employee_name[0]}
                </Avatar>
                <Text style={{ display: "block", fontWeight: isMobile ? "300" : "500", }}>2nd</Text>
                <Text style = {{fontSize : isMobile ? "8px" : "15px"}}>{topThree[1].employee_name}</Text><br />
                <Text style = {{fontSize : isMobile ? "8px" : "15px"}}>Points: {topThree[1].points} </Text>
              </div>
            )}

            {/* 1st Place */}
            {topThree[0] && (
              <div
                style={{
                  textAlign: "center",
                  margin: "0 30px",
                }}
              >
                <Avatar
                  size={90}
                  style={{
                    border: "4px solid gold",
                    boxShadow: "0 0 30px gold",
                    backgroundColor: "#9c57c0",
                    marginBottom: "20px",
                    marginLeft: isMobile ? "20px" : "-20px",
                    width: isMobile ? '50px' : '90px', height: isMobile ? '50px' : '90px'
                  }}
                >
                  {topThree[0].employee_name[0]}
                </Avatar>
                <Text
                  style={{
                    display: "block",
                    fontWeight: isMobile ? "300" : "600",
                    fontSize: isMobile ? "16px" :"16px",
                    marginBottom: isMobile ? "20px" : "10px",
                    marginLeft: isMobile ? "20px" : "-20px",
                  }}
                >
                  1st
                </Text>
                <Text style={{ marginTop: isMobile ? "-60px" : "-20px", marginLeft: isMobile ? "30px" : "-20px", fontSize : isMobile ? "8px" : "15px" }}>
                  {topThree[0].employee_name}
                </Text> <br />
                <Text style = {{fontSize : isMobile ? "8px" : "15px", marginLeft: isMobile ? "30px" : "-20px" }}>Points: {topThree[0].points} </Text>
              </div>
            )}

            {/* 3rd Place */}
            {topThree[2] && (
              <div
                style={{
                  textAlign: "center",
                  position: "absolute",
                  right: isMobile ? "-20%" : "10%",
                  bottom: "0",
                }}
              >
                <Avatar size={70} style={{ backgroundColor: "#9c57c0", width: isMobile ? '30px' : '70px', height: isMobile ? '30px' : '70px' }}>
                  {topThree[2].employee_name[0]}
                </Avatar>
                <Text style={{ display: "block", fontWeight: isMobile ? "300" : "500",}}>3rd</Text>
                <Text style = {{fontSize : isMobile ? "8px" : "15px"}}>{topThree[2].employee_name}</Text> <br />
                <Text style = {{fontSize : isMobile ? "8px" : "15px"}}>Points: {topThree[2].points} </Text>
              </div>
            )}
          </div>
        </Card>

        {/* Leaderboard List */}
        <Card
          title="Leaderboard"
          style={{
            flex: 2,
            borderRadius: "8px",
            margin: "5px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
            maxHeight: "380px",
            overflowY: "auto",
          }}
          headStyle={{ backgroundColor: "#fafafa", fontWeight: "bold" }}
        >
          <List
            dataSource={employees}
            renderItem={(employee, index) => (
              <List.Item
                key={employee.employeeid}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "10px 20px",
                  background: "#fafafa",
                  borderRadius: "8px",
                  marginBottom: "10px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center" }}>
                  <Text style={{ fontWeight: "500" }}>#{index + 4}</Text>
                  <Avatar
                    style={{
                      height: "40px",
                      width: "40px",
                      marginLeft: "30px",
                      marginRight: "20px",
                      backgroundColor: "#87d068",
                    }}
                  >
                    {employee.employee_name[0]}
                  </Avatar>
                  <Text>{employee.employee_name}</Text>
                </div>
                <div>
                  <Text>Points: {employee.points}</Text>
                </div>
              </List.Item>
            )}
          />
        </Card>
      </div>
      <style jsx>{`
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </Paper>
  );
};

export default LeaderBoard;
