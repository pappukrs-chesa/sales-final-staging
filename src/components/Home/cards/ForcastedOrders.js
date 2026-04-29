import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import styled, { keyframes } from "styled-components";
import { SettingOutlined } from "@ant-design/icons";
import { Table } from "antd";
import { Form, Spinner, Button } from "react-bootstrap";
import { FaPlus } from "react-icons/fa";
import isBetween from "dayjs/plugin/isBetween";
import axios from "axios";
import toast from "react-hot-toast";
import { BASE_URL } from '../../../config/apiConfig';

dayjs.extend(isBetween);
const today = dayjs();
const isFirstFiveDays = today.date() <= 5;

const rotate = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

// Styled button container
const StyledButton = styled(Button)`
  background-color: #917bff;
  border: none;
  color: white;
  font-weight: bold;
  padding: 10px 20px;
  font-size: 16px;
  display: flex;
  align-items: center;
  transition:
    background-color 0.3s ease,
    transform 0.3s ease,
    box-shadow 0.3s;

  &:hover {
    background-color: #9056b3;
    transform: translateY(-2px);
    box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.15);
  }

  svg {
    margin-left: 8px;
    font-size: 20px;
    transition: transform 0.5s ease;
  }

  &:hover svg {
    animation: ${rotate} 1s infinite linear;
  }

  @media (max-width: 768px) {
  width : 120px;
  font-size : 10px;

  svg {
  font-size : 15px;
  }
}
`;

const StyledPointsButton = styled(Button)`
  background-color: #917bff;
  border: none;
  color: white;
  font-weight: bold;
  padding: 10px 20px;
  font-size: 16px;
  display: flex;
  align-items: center;
  transition:
    background-color 0.3s ease,
    transform 0.3s ease,
    box-shadow 0.3s;
  z-index: 1;

  &:hover {
    background-color: #9056b3;
    transform: translateY(-2px);
    box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.15);
  }

  svg {
    margin-left: 8px;
    font-size: 20px;
    transition: transform 0.5s ease;
  }

  @media (max-width: 768px) {
  width : 120px;
  font-size : 10px;

  svg {
  font-size : 15px;
  }
}
`;

const StyledCardContainer = styled.div`
  background-color: #ffffff;
  color: #333333;
  margin-left: 205px;
  height: 700px;
  border-radius: 12px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
  padding: 20px;
  width: calc(
    150.8% - ${({ isSidebarOpen }) => (isSidebarOpen ? "650px" : "0px")}
  );
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    background-color 0.3s ease;

  &:hover {
    transform: translateY(-4px) scale(1.01);
    box-shadow: 0px 8px 16px rgba(0, 0, 0, 0.15);
  }

  h3 {
    font-size: 18px;
    font-weight: 600;
    color: #007bff;
    margin-bottom: 20px;
    transition: color 0.3s ease;
  }

  .ant-table {
    border-radius: 10px;
    overflow: hidden;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); /* Adds a subtle shadow for a modern look */
    transition: box-shadow 0.3s ease-in-out;
  }

  .ant-table:hover {
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15); /* Hover effect on the table container */
  }

  .ant-table-thead > tr > th {
    background-color: #f57c00;
    color: white;
    font-weight: bold;
    padding: 10px; /* Adds more padding for a cleaner, more spacious feel */
    font-size: 13px;
    border-bottom: 2px solid #ff9110;
    transition:
      background-color 0.3s ease,
      transform 0.2s ease-in-out;
    text-align: left; /* Align text for a clean, modern look */
    white-space: normal; /* Allows wrapping between words */
    word-break: keep-all; /* Prevents breaking within a word */
  }

  .ant-table-thead > th {
    border-radius: 30px; /* Border-radius applied to headers */
  }

  .ant-table-thead th:hover {
    background-color: #ff8f00;
    transform: scale(1.05); /* Slightly enlarges on hover for interactivity */
    cursor: pointer;
  }

  .ant-table-tbody > tr {
    transition:
      background-color 0.2s ease,
      box-shadow 0.2s ease;
  }

  .ant-table-tbody > tr:hover {
    background-color: #fff3e0; /* Subtle background change on row hover */
    box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.05); /* Adds an inset shadow effect */
  }

  .ant-table-tbody > tr > td {
    color: #333;
    padding: 10px;
    font-size: 12px;
    white-space: normal; /* Allows wrapping between words */
    word-break: keep-all; /* Prevents breaking within a word */
  }

  .ant-table-pagination {
    padding: 16px 0;
    display: flex;
    justify-content: center; /* Centers pagination for a balanced look */
  }

  .ant-pagination-item {
    border-radius: 50%; /* Circular pagination buttons */
    transition: background-color 0.3s ease;
  }

  .ant-pagination-item:hover {
    background-color: #ffe0b2; /* Light orange hover effect for pagination */
  }

  .ant-pagination-item-active {
    background-color: #ffb74d;
    border-color: #ffb74d;
  }

  .ant-pagination-item-active a {
    color: white;
  }

  @media (max-width: 768px) {
    margin-left: 0px;
    height: auto;
    padding: 10px;
    width: 100%;
    h3 {
      font-size: 16px;
    }

    .ant-table {
      font-size: 12px;
    }

    .ant-table-thead > tr > th {
      font-size: 11px;
      padding: 8px;
    }

    .ant-table-tbody > tr > td {
      font-size: 10px;
      padding: 8px;
    }

    .ant-table-pagination {
      padding: 8px 0;
    }
  }

  @media (min-width: 1512px) and (max-width: 1550px) {
    margin-left: 230px;
  }
`;

const ForcastedOrders = ({
  leads,
  selectedEmployeeName,
  rewardCardForecast,
  setRewardCardForecast,
}) => {
  const currentMonthName = dayjs().format("MMMM");
  const [isFiltered, setIsFiltered] = useState(false);
  const [isForecastLoading, setIsForecastLoading] = useState(false);

  const storedRole = sessionStorage.getItem("role");

  const filterLeadsByCurrentMonth = (lead) => {
    const closingDate = dayjs(lead.expect_date);
    const startOfMonth = today.startOf("month");
    const endOfMonth = today.endOf("month");
    return closingDate.isBetween(startOfMonth, endOfMonth, null, "[]");
  };

  const filteredLeads = useMemo(() => {
    try {
      // Ensure `leads` is an array
      if (!Array.isArray(leads)) {
        console.error(
          "Error: `leads` is not an array. Defaulting to an empty array."
        );
        return [];
      }

      // Ensure `selectedEmployeeName` is an array or convert it
      const employees = Array.isArray(selectedEmployeeName)
        ? selectedEmployeeName
        : selectedEmployeeName.split(",").map((name) => name.trim());

      const lowerCaseSelectedEmployeeNames = employees.map((name) => {
        if (name.toLowerCase() === "nitish ray") {
          return "nithish"; // Handle special case
        }
        return name.toLowerCase();
      });

      let filtered = leads.filter((lead) => {
        const leadEmployeeName = lead.SalesEmployee.toLowerCase();
        return lowerCaseSelectedEmployeeNames.includes(leadEmployeeName);
      });

      // Apply additional filtering if required
      if (isFiltered) {
        filtered = filtered.filter(filterLeadsByCurrentMonth);
      }

      return filtered;
    } catch (error) {
      console.error("Error filtering leads:", error);
      return []; // Return an empty array on error
    }
  }, [leads, selectedEmployeeName, isFiltered]);

  const totalLeadsForMonth = useMemo(
    () => filteredLeads.length,
    [filteredLeads]
  );

  const columns = [
    {
      title: "Order ID",
      dataIndex: "orderid",
      key: "orderid",
    },
    {
      title: "Order Number",
      dataIndex: "ordernumber",
      key: "ordernumber",
    },
    {
      title: "Customer Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Closing Date",
      dataIndex: "expect_date",
      key: "expect_date",
      render: (date) => dayjs(date).format("YYYY-MM-DD"),
    },
    {
      title: "Value",
      dataIndex: "value",
      key: "value",
    },
    {
      title: "Sales Employee",
      dataIndex: "SalesEmployee",
      key: "SalesEmployee",
    },
  ];

  const handleForecastOrdersClick = async () => {
    const employeeID = Number(sessionStorage.getItem("employeeID"));
    const storedUser = JSON.parse(sessionStorage.getItem("user"));
    const employeeTarget = Number(storedUser?.target);
    let loadingToastId;
    setIsForecastLoading(true);
    loadingToastId = toast.loading("Checking forecast details...");
    const forecastData = {
      employeeid: employeeID,
      activity_type: 2,
      target: employeeTarget,
    };
    console.log("Forecast Data:", forecastData);
    try {
      const forecastResponse = await axios.post(
        `${BASE_URL}/add_order_forecast_points`,
        forecastData
      );
      toast.dismiss();
      toast.success("Forecasted checked Successfully");
      if (
        forecastResponse.status === 200 &&
        forecastResponse.data &&
        forecastResponse.data.data
      ) {
        const pointsData = forecastResponse.data.data.data;
        console.log("Forecasted Points Data:", pointsData);
        const forecastPoints = pointsData.points;
        console.log("Forecasted Points:", forecastPoints);
        setRewardCardForecast(true);
      }
    } catch (error) {
      if (error.response.status === 404) {
        setRewardCardForecast(false);
        toast.success("Forecast checked no points added");
      } else {
        console.error("Error during forecast leads:", error.message);
        toast.dismiss();
        toast.success("Forecast checked no points added");
        toast.dismiss(loadingToastId);
      }
    } finally {
      setIsForecastLoading(false);
      toast.dismiss(loadingToastId);
    }
  };

  return (
    <StyledCardContainer>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <div>
          <StyledButton onClick={() => setIsFiltered(!isFiltered)}>
            {isFiltered
              ? "Show All Orders"
              : `Filter ${currentMonthName}'s Orders`}
            <SettingOutlined />
          </StyledButton>
        </div>
          <StyledPointsButton
            onClick={() => handleForecastOrdersClick()}
            style={{ display: isFirstFiveDays ? 'inline-block' : 'none' }}
          >
            Check Forecasting
            <FaPlus />
          </StyledPointsButton>
      </div>
      <Table
        dataSource={filteredLeads.length > 0 ? filteredLeads : []}
        rowKey="SequentialNo"
        title={() => (
          <Form.Label>
            {leads.length === 0 ? (
              <div style={{ display: "flex", justifyContent: "center" }}>
                <Spinner animation="border" />
              </div>
            ) : (
              <div>
                {isFiltered ? (
                  <div>
                    <h3
                      style={{
                        marginTop: "-20px",
                        color: "black",
                        fontWeight: "600",
                      }}
                    >
                      Forcasted Orders for {currentMonthName} (
                      {totalLeadsForMonth} Orders)
                    </h3>
                    <h4
                      style={{
                        marginTop: "-10px",
                        color: "gray",
                        fontWeight: "500",
                        fontSize: "17px",
                      }}
                    >
                      Total value of orders:{" "}
                      <span style={{ color: "green" }}>
                        ₹
                        {filteredLeads
                          .reduce(
                            (acc, lead) =>
                              acc + (lead.value ? parseFloat(lead.value) : 0),
                            0
                          )
                          .toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                      </span>
                    </h4>
                  </div>
                ) : (
                  <div>
                    <h3
                      style={{
                        marginTop: "-20px",
                        color: "black",
                        fontWeight: "600",
                      }}
                    >
                      Forecasted Orders in pipeline Till {currentMonthName} (
                      {filteredLeads.length})
                    </h3>
                    <h4
                      style={{
                        marginTop: "-10px",
                        color: "gray",
                        fontWeight: "500",
                        fontSize: "17px",
                      }}
                    >
                      Total value of orders:{" "}
                      <span style={{ color: "green" }}>
                        ₹
                        {filteredLeads
                          .reduce(
                            (acc, lead) =>
                              acc + (lead.value ? parseFloat(lead.value) : 0),
                            0
                          )
                          .toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                      </span>
                    </h4>
                  </div>
                )}
              </div>
            )}
          </Form.Label>
        )}
        columns={columns}
        pagination={{
          pageSize: 5,
        }}
        scroll={{ y: 300 }}
        locale={{
          emptyText: "No data available", // Display message when no data is present
        }}
        loading={leads.length === 0} // Show loading spinner only while leads are being fetched
      />
    </StyledCardContainer>
  );
};

export default ForcastedOrders;
