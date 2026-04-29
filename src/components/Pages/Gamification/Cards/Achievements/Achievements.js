import React, { useEffect, useState, useMemo} from "react";
import { Card, Badge, Tooltip, Typography } from "antd";
import { Paper } from "@mui/material";
import { TrophyOutlined, RiseOutlined } from "@ant-design/icons";
import dayjs from 'dayjs';
import RevenueRuler from "../../../../Assets/RevenuRuler.jpeg";
import LeadDynamo from "../../../../Assets/LeadDynamo.jpeg";
import AceOfSales from "../../../../Assets/AceOfSales.jpeg";
import { BASE_URL } from '../../../../../config/apiConfig';

const { Title } = Typography;
const badgeImages = {
  revenueRuler: RevenueRuler,
  leadDynamo: LeadDynamo,
  aceOfSales: AceOfSales,
};

const Achievements = () => {
  const [highestSalesData, setHighestSalesData] = useState("");
  const [highestActivityData, setHighestActivityData] = useState("");
  const [highestSalesPerson, setHighestSalesPerson] = useState("");

  useEffect(() => {
    fetch(`${BASE_URL}/getHighestSalesData`)
      .then(response => response.json())
      .then(data => {
        setHighestSalesData(data.highestSalesData.employeeName);
        setHighestSalesPerson(data.highestSalesPerson.employeeName);
      })
      .catch(error => console.error("Error fetching data:", error));
  }, []);

  useEffect(() => {
    fetch(`${BASE_URL}/get_highest_activity_points`)
      .then(response => response.json())
      .then(data => {
        if (data) {
          setHighestActivityData(data.data.employee_name);
          // console.log("data.data.employee_name", data);
        } else {
          console.error("Unexpected data format:", data);
        }
      })
      .catch(error => console.error("Error fetching data:", error));
  }, []);
  
  const memorizedSalesData = useMemo(() => highestSalesData, [highestSalesData]);
  const memorizedActivityData = useMemo(() => highestActivityData, [highestActivityData]);

  const badges = [
    {
      id: "aceOfSales",
      icon: <TrophyOutlined />,
      label: "Ace of Sales",
      description: "Exceptional sales performance",
      color: "red",
      employeeName: highestSalesPerson || "Loading...",
    },
    {
      id: "leadDynamo",
      icon: <RiseOutlined />,
      label: "Lead Dynamo",
      description: "Outstanding lead generation",
      color: "orange",
      employeeName: memorizedActivityData || "Loading...",
    },
    {
      id: "revenueRuler",
      icon: <TrophyOutlined />,
      label: "Revenue Ruler",
      description: "Top revenue generator",
      color: "purple",
      employeeName: memorizedSalesData || "Loading...",
    },
  ];

  const previousMonth = dayjs().subtract(1, 'month').format('MMMM');

  return (
    <Paper
      elevation={3}
      style={{
        width: "98.5%",
        margin: "10px 20px 20px 20px",
        borderRadius: "15px",
        boxSizing: "border-box",
      }}
    >
       <Title
    level={3}
    style={{
      textAlign: 'center',
      marginBottom: '20px',
      marginTop: '10px',
      color: '#4A90E2',
      fontWeight: 'bold',
      letterSpacing: '1.5px',
      textTransform: 'uppercase',
      textShadow: '2px 2px 4px rgba(0, 0, 0, 0.2)',
      padding: '10px 0',
      background: 'linear-gradient(to right,rgb(238, 197, 187),rgb(250, 246, 242))',
    }}
  >
    Achievements in {previousMonth}
  </Title>
      <Card
        style={{
          width: "100%",
          textAlign: "center",
          borderRadius: "8px",
          boxShadow: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-evenly",
          }}
        >
          {badges.map((badge) => (
            <div
              key={badge.id}
              style={{ marginBottom: "20px", marginRight: "10px" }}
            >
              <Tooltip title={badge.description}>
                <Badge
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    padding: "12px",
                    fontSize: "14px",
                    fontWeight: "500",
                    backgroundColor: badge.color,
                    color: "#fff",
                    borderRadius: "5px",
                    margin: "5px",
                  }}
                >
                  <img
                    src={badgeImages[badge.id]}
                    alt={badge.label}
                    style={{
                      width: "160px",
                      height: "160px",
                      marginRight: "8px",
                      borderRadius: "50%",
                    }}
                  />
                  <div>
                    <span
                      style={{
                        display: "block",
                        fontSize: "18px",
                        fontWeight: "bold",
                        textShadow: "0 1px 2px rgba(0, 0, 0, 0.3)",
                        marginTop: "10px",
                        textTransform: "uppercase",
                      }}
                    >
                      {badge.employeeName}
                    </span>
                  </div>
                </Badge>
              </Tooltip>
            </div>
          ))}
        </div>
      </Card>
    </Paper>
  );
};

export default Achievements;
