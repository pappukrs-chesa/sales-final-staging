import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import styled, { keyframes } from "styled-components";
import { SettingOutlined } from "@ant-design/icons";
import { Table } from "antd";
import { Form, Button } from "react-bootstrap";
import isBetween from "dayjs/plugin/isBetween";
import { FaPlus } from "react-icons/fa";
import axios from "axios";
import toast from "react-hot-toast";
import { StarFilled } from "@ant-design/icons";
import { HourglassOutlined } from "@ant-design/icons";
import { FaDownload } from "react-icons/fa";
import { saveAs } from "file-saver";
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
    width: 120px;
    font-size: 10px;

    svg {
      font-size: 15px;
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
    width: 120px;
    font-size: 12px;

    svg {
      font-size: 15px;
    }
  }
`;

const StyledCardContainer = styled.div`
  background-color: #ffffff;
  color: #333333;
  margin-right: 50px;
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
    font-size: 13px;
    padding: 10px; /* Adds more padding for a cleaner, more spacious feel */
    border-bottom: 2px solid #ff9110;
    transition:
      background-color 0.3s ease,
      transform 0.2s ease-in-out;
    text-align: left; /* Align text for a clean, modern look */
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
    text-wrap: nowrap;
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
    margin-right: 20px;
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

  @media (min-width: 1502px) and (max-width: 1580px) {
    margin-right: 30px;
  }
`;

const LeadsCard = ({
  leads,
  selectedEmployeeName,
  rewardCardForecast,
  setRewardCardForecast,
}) => {
  const currentMonthName = dayjs().format("MMMM");
  const [filterMode, setFilterMode] = useState("all");
  const [isForecastLoading, setIsForecastLoading] = useState(false);

  // console.log("leads",leads);
  // const storedRole = sessionStorage.getItem("role");

  const filterLeadsByCurrentMonth = (lead) => {
    const closingDate = dayjs(lead.PredictedClosingDate);
    const startOfMonth = today.startOf("month");
    const endOfMonth = today.endOf("month");

    return closingDate.isBetween(startOfMonth, endOfMonth, null, "[]");
  };

  const stages = {
    1: "Cold",
    2: "Warm",
    3: "Hot",
    4: "Closed",
    5: "First Call",
    6: "First Meeting",
    7: "Quotation",
    8: "Negotiation",
    9: "Payment Confirmation",
    10: "Order Confirmed",
    11: "Second Meeting",
    12: "Revision Of Products",
    13: "Second Call",
    14: "Third Call",
    15: "Lost",
  };

  const toggleFilterMode = () => {
    setFilterMode((prevMode) =>
      prevMode === "all"
        ? "currentMonth"
        : prevMode === "currentMonth"
          ? "starred"
          : "all"
    );
  };

  const filteredLeads = useMemo(() => {
    const employees = Array.isArray(selectedEmployeeName)
      ? selectedEmployeeName
      : selectedEmployeeName.split(",").map((name) => name.trim());

    const lowerCaseSelectedEmployeeNames = employees.map((name) =>
      name.toLowerCase()
    );

    let filtered = leads.filter((lead) => {
      const leadEmployeeName = lead.SalesEmpName
        ? lead.SalesEmpName.toLowerCase().trim()
        : "";

      return lowerCaseSelectedEmployeeNames.includes(leadEmployeeName);
    });

    if (filterMode === "currentMonth") {
      filtered = filtered.filter(filterLeadsByCurrentMonth);
    } else if (filterMode === "starred") {
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
    
      filtered = filtered.filter((lead) => {
        const hasOpportunityName = !!lead.OpportunityName;
        const predictedDate = lead.PredictedClosingDate;
    
        if (!hasOpportunityName || !predictedDate) return false;
    
        const closingDate = new Date(predictedDate);
        return (
          closingDate.getMonth() === currentMonth &&
          closingDate.getFullYear() === currentYear
        );
      });
    }    

    return filtered;
  }, [leads, selectedEmployeeName, filterMode]);

  const totalLeadsForMonth = useMemo(
    () => filteredLeads.length,
    [filteredLeads]
  );

  // console.log("det",salesOpportunityDetails)

  const columns = [
    {
      title: "Seq No",
      dataIndex: "SequentialNo",
      key: "SequentialNo",
      sorter: (a, b) => a.SequentialNo - b.SequentialNo,
      render: (text, record) => (
        <>
          {text}
          {record.OpportunityName?.toLowerCase().startsWith("new") ? (
            <StarFilled style={{ color: "gold", marginLeft: 8 }} />
          ) : record.OpportunityName?.toLowerCase().startsWith("old") ? (
            <HourglassOutlined style={{ color: "gray", marginLeft: 8 }} />
          ) : null}
        </>
      ),
    },
    {
      title: "Customer Name",
      dataIndex: "CardName",
      key: "CardName",
      sorter: (a, b) => a.CardName.localeCompare(b.CardName),
    },
    {
      title: "Closing Date",
      dataIndex: "PredictedClosingDate",
      key: "PredictedClosingDate",
      render: (date) => dayjs(date).format("YYYY-MM-DD"),
      sorter: (a, b) =>
        new Date(a.PredictedClosingDate) - new Date(b.PredictedClosingDate),
    },
    {
      title: "Value",
      dataIndex: "MaxLocalTotal",
      key: "MaxLocalTotal",
      sorter: (a, b) => a.MaxLocalTotal - b.MaxLocalTotal,
    },
    {
      title: "Sales Employee",
      dataIndex: "SalesEmpName",
      key: "SalesEmpName",
      sorter: (a, b) => a.SalesEmpName.localeCompare(b.SalesEmpName),
    },
    {
      title: "Recent Stage",
      dataIndex: "salesOpportunityDetails",
      key: "StageKey",
      render: (salesOpportunityDetails) => {
        // Check if details and salesOpportunityDetails are present
        if (
          salesOpportunityDetails &&
          Array.isArray(salesOpportunityDetails) &&
          salesOpportunityDetails.length > 0
        ) {
          const lastIndex = salesOpportunityDetails.length - 1;
          const stageKey = salesOpportunityDetails[lastIndex]?.StageKey;

          return stages[stageKey] || "Unknown";
        }

        return "";
      },
      sorter: (a, b) => {
        const getStage = (details) => {
          if (details && Array.isArray(details) && details.length > 0) {
            const lastIndex = details.length - 1;
            const stageKey = details[lastIndex]?.StageKey;
            return stageKey || 0;
          }
          return 0;
        };
        return (
          getStage(a.salesOpportunityDetails) -
          getStage(b.salesOpportunityDetails)
        );
      },
    },
  ];

  const stateCodeMap = {
    AN: { name: "Andaman and Nicobar Islands", zone: 2 },
    AP: { name: "Andhra Pradesh", zone: 2 },
    AR: { name: "Arunachal Pradesh", zone: 4 },
    AS: { name: "Assam", zone: 4 },
    BR: { name: "Bihar", zone: 4 },
    CG: { name: "Chhattisgarh", zone: 5 },
    CH: { name: "Chandigarh", zone: 3 },
    DN: { name: "Dadra and Nagar Haveli", zone: 1 },
    DD: { name: "Daman and Diu", zone: 1 },
    DL: { name: "Delhi", zone: 3 },
    GA: { name: "Goa", zone: 1 },
    GJ: { name: "Gujarat", zone: 1 },
    HR: { name: "Haryana", zone: 3 },
    HP: { name: "Himachal Pradesh", zone: 3 },
    JK: { name: "Jammu and Kashmir", zone: 3 },
    JH: { name: "Jharkhand", zone: 4 },
    KT: { name: "Karnataka", zone: 2 },
    KL: { name: "Kerala", zone: 2 },
    LD: { name: "Lakshadweep", zone: 2 },
    MP: { name: "Madhya Pradesh", zone: 5 },
    MH: { name: "Maharashtra", zone: 1 },
    MN: { name: "Manipur", zone: 4 },
    ML: { name: "Meghalaya", zone: 4 },
    MZ: { name: "Mizoram", zone: 4 },
    NL: { name: "Nagaland", zone: 4 },
    NP: { name: "Nepal", zone: 4 },
    OD: { name: "Odisha", zone: 4 },
    PN: { name: "Punjab", zone: 3 },
    PY: { name: "Puducherry", zone: 2 },
    RJ: { name: "Rajasthan", zone: 3 },
    SK: { name: "Sikkim", zone: 4 },
    TN: { name: "Tamil Nadu", zone: 2 },
    TS: { name: "Telangana", zone: 2 },
    TR: { name: "Tripura", zone: 4 },
    UK: { name: "Uttarakhand", zone: 3 },
    UP: { name: "Uttar Pradesh", zone: 3 },
    WB: { name: "West Bengal", zone: 4 },
  };

  const handleForecastLeadsClick = async () => {
    const employeeID = Number(sessionStorage.getItem("employeeID"));
    const storedUser = JSON.parse(sessionStorage.getItem("user"));
    const employeeCode = Number(storedUser?.employeeCode);
    const employeeTarget = Number(storedUser?.target);
    let loadingToastId;
    setIsForecastLoading(true);
    loadingToastId = toast.loading("Checking forecast details...");
    const forecastData = {
      employeeid: employeeID,
      activity_type: 1,
      target: employeeTarget,
      salesPerson: employeeCode,
    };
    console.log("Forecast Data:", forecastData);
    try {
      const forecastResponse = await axios.post(
        `${BASE_URL}/add_activity_points`,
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
        console.log("error", error.response.status);
        console.error("Error during forecast leads:", error.message);
        toast.dismiss();
        toast.error("Forecast failed");
      }
    } finally {
      setIsForecastLoading(false);
      toast.dismiss(loadingToastId);
    }
  };

  const buttonText =
    filterMode === "all"
      ? `Filter ${currentMonthName}'s Leads`
      : filterMode === "currentMonth"
        ? "Show Forecasted Leads"
        : "Show All Leads";

  const exportToCSV = () => {
    if (filteredLeads.length === 0) {
      alert("No data to export.");
      return;
    }

    const formattedLeads = filteredLeads.map(
      ({
        salesOpportunityDetails,
        OpportunityName,
        State,
        DataOwnershipfield,
        ...lead
      }) => {
        // Get last remarks if available
        const lastRemarks =
          salesOpportunityDetails && salesOpportunityDetails.length > 0
            ? salesOpportunityDetails[salesOpportunityDetails.length - 1]
                .Remarks
            : "";

        const lastStageKey =
          salesOpportunityDetails && salesOpportunityDetails.length > 0
            ? salesOpportunityDetails[salesOpportunityDetails.length - 1]
                .StageKey
            : null;

        const StageName = lastStageKey
          ? stages[lastStageKey] || "Unknown"
          : "Unknown";

        const stateInfo = stateCodeMap[State] || {
          name: "Unknown",
          zone: "Unknown",
        };
        const StateName = stateInfo.name;
        const Zone = stateInfo.zone;

        return { ...lead, StageName, OpportunityName, StateName, Zone, lastRemarks };
      }
    );

    const csvHeader = Object.keys(formattedLeads[0]).join(",") + "\n";
    const csvRows = formattedLeads
      .map((lead) =>
        Object.values(lead)
          .map((value) =>
            typeof value === "string" ? `"${value.replace(/"/g, '""')}"` : value
          )
          .join(",")
      )
      .join("\n");

    const csvContent = csvHeader + csvRows;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });

    saveAs(blob, `Filtered_Leads_${currentMonthName}.csv`);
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
          <StyledButton onClick={toggleFilterMode}>
            {buttonText}
            <SettingOutlined />
          </StyledButton>
        </div>
        <StyledPointsButton
          onClick={() => handleForecastLeadsClick()}
          style={{ display: isFirstFiveDays ? "inline-block" : "none" }}
        >
          Check Forecasting
          <FaPlus />
        </StyledPointsButton>
        <StyledPointsButton onClick={exportToCSV}>
          <FaDownload />
        </StyledPointsButton>
      </div>
      <Table
        dataSource={filteredLeads.length > 0 ? filteredLeads : []}
        rowKey="SequentialNo"
        title={() => (
          <Form.Label>
            <div>
              <h3
                style={{
                  marginTop: "-18px",
                  color: "black",
                  fontWeight: "600",
                }}
              >
                {filterMode === "all"
                  ? `Leads in pipeline Till ${currentMonthName}`
                  : filterMode === "currentMonth"
                    ? `Leads in pipeline for ${currentMonthName}`
                    : "Forecasted Leads in Pipeline"}{" "}
                ({filteredLeads.length} Leads)
              </h3>

              <h4
                style={{
                  marginTop: "-10px",
                  color: "gray",
                  fontWeight: "500",
                  fontSize: "17px",
                }}
              >
                Total value of leads:{" "}
                <span style={{ color: "green" }}>
                  ₹
                  {filteredLeads
                    .reduce((acc, lead) => acc + lead.MaxLocalTotal, 0)
                    .toLocaleString()}
                </span>
              </h4>
            </div>
          </Form.Label>
        )}
        columns={columns}
        pagination={{
          pageSize: 5,
        }}
        scroll={{ y: 300 }}
        loading={leads.length === 0}
      />
    </StyledCardContainer>
  );
};

export default LeadsCard;
