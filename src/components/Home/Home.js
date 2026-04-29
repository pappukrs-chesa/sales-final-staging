import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "../Home/Home.css";
import Sidebar from "../Sidebar/Sidebar";
import { Card, Col } from "react-bootstrap";
import styled from "styled-components";
import dayjs from "dayjs";
import { motion } from "framer-motion";
import { Container } from "react-bootstrap";
import NotificationButton from "../../Notification/NotificationButton";
import { useSidebar } from "../../ContextAPI/SidebarContext";
import ChartComponent from "../Animations/Chart";
import {
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import "../Dashboard/Allorders.css";
import "react-circular-progressbar/dist/styles.css";
import AnimatedCircularProgressBar from "../Animations/ProgressBar";
import { useAuth } from "../../ContextAPI/AuthContext";
import { useNavigate } from "react-router-dom";
import EmployeeSalesCard from "./cards/SalesCard";
import ForcastedOrders from "./cards/ForcastedOrders";
import PaymentReceivedCard from "./cards/PaymentReceived";
import SalesEmployeeCard from "./cards/EmployeeSelect";
import LeadsCard from "./cards/LeadsCard";
import isoWeek from "dayjs/plugin/isoWeek";
import CompareChartComponent from "../Animations/CompareChart";
import Loader from "../Loader/Loader";
import LeaderBoard from "../Pages/Gamification/Cards/LeaderBoard/LeaderBoard";
import Achievements from "../Pages/Gamification/Cards/Achievements/Achievements";
import PointsContainer from "../../Notification/PointsContainer/PointsContainer";
import RewardCard from "../Reward/RewardCard";
import { Phone } from "react-bootstrap-icons";
import { BASE_URL } from '../../config/apiConfig';

dayjs.extend(isoWeek);
const GridContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 10px;
  padding: 20px;
  width: calc(
    100% - ${({ isSidebarOpen }) => (isSidebarOpen ? "250px" : "0px")}
  );
  margin-left: ${({ isSidebarOpen }) => (isSidebarOpen ? "250px" : "0px")};
  transition:
    width 0.3s ease,
    margin-left 0.3s ease;
  @media (min-width: 1440px) {
    padding: 15px;
    grid-template-columns: repeat(auto-fill, minmax(320px, 2fr));
    gap: 35px;
    margin-bottom: 40px;
  }
`;
const GridContainerNew = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 10px;
  padding: 20px;
  width: calc(
    100% - ${({ isSidebarOpen }) => (isSidebarOpen ? "250px" : "0px")}
  );
  margin-left: ${({ isSidebarOpen }) => (isSidebarOpen ? "250px" : "0px")};
  transition:
    width 0.3s ease,
    margin-left 0.3s ease;
  @media (min-width: 1440px) {
    margin-top: 40px;
    padding: 15px;
    grid-template-columns: repeat(auto-fill, minmax(320px, 2fr));
    gap: 35px;
  }
`;
const StyledCard = styled(motion.div)`
  background-color: #ffffff;
  color: #333333;
  border-radius: 12px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
  padding: 20px;
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    background-color 0.3s ease;
  &:hover {
    transform: translateY(-2px) scale(0.99);
    box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.2);
  }
  h5 {
    font-size: 20px;
    font-weight: 600;
    color: #333333;
    margin-bottom: 10px;
  }
  p {
    font-size: 24px;
    font-weight: 700;
    color: #007bff;
    margin: 10px 0;
  }
  hr {
    border: 1px solid #ddd;
    margin: 20px 0;
  }
  .ledger-card-sub {
    display: flex;
    justify-content: space-around;
    align-items: center;
    margin-top: 20px;
    div {
      text-align: left;
      margin: 0 10px;
      h6 {
        font-size: 16px;
        font-weight: 500;
        color: #555555;
        margin-bottom: 5px;
      }
      p {
        font-size: 18px;
        font-weight: 600;
        color: #333333;
      }
    }
  }
`;
const StyledCardNew = styled(motion.div)`
  background-color: #ffffff;
  color: #333333;
  border-radius: 12px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
  padding: 20px;
  width: calc(
    210% - ${({ isSidebarOpen }) => (isSidebarOpen ? "650px" : "0px")}
  );
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    background-color 0.3s ease;
  &:hover {
    transform: translateY(-2px) scale(0.99);
    box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.2);
  }
  h5 {
    font-size: 20px;
    font-weight: 600;
    color: #333333;
    margin-bottom: 10px;
  }
  p {
    font-size: 24px;
    font-weight: 700;
    color: #007bff;
    margin: 10px 0;
  }
  hr {
    border: 1px solid #ddd;
    margin: 20px 0;
  }
  .ledger-card-sub {
    display: flex;
    justify-content: space-around;
    align-items: center;
    margin-top: 20px;
    div {
      text-align: left;
      margin: 0 10px;
      h6 {
        font-size: 16px;
        font-weight: 500;
        color: #555555;
        margin-bottom: 5px;
      }
      p {
        font-size: 18px;
        font-weight: 600;
        color: #333333;
      }
    }
  }
  @media (max-width: 768px) {
    width: 95%;
    height: 400px;
    margin-top: 10px;
    .ledger-card-sub {
      overflow-x: auto;
      padding: 10px;
      div {
        display: inline-block;
        width: auto;
        text-align: left;
        margin: 0 10px;
      }
    }
  }
`;
const StyledCardNewnew = styled(motion.div)`
  background-color: #ffffff;
  color: #333333;
  margin-bottom: 30px;
  margin-left: 15px;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
  padding: 20px;
  width: calc(
    100% - ${({ isSidebarOpen }) => (isSidebarOpen ? "650px" : "0px")}
  );
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    background-color 0.3s ease;
  &:hover {
    transform: translateY(-2px) scale(0.99);
    box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.2);
  }
  h5 {
    font-size: 20px;
    font-weight: 600;
    color: #333333;
    margin-bottom: 10px;
  }
  p {
    font-size: 24px;
    font-weight: 700;
    color: #007bff;
    margin: 10px 0;
  }
  hr {
    border: 1px solid #ddd;
    margin: 20px 0;
  }
  .ledger-card-sub {
    display: flex;
    justify-content: space-around;
    align-items: center;
    margin-top: 20px;
    div {
      text-align: left;
      margin: 0 10px;
      h6 {
        font-size: 16px;
        font-weight: 500;
        color: #555555;
        margin-bottom: 5px;
      }
      p {
        font-size: 18px;
        font-weight: 600;
        color: #333333;
      }
    }
  }
`;
const Home = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [invoiceData, setInvoiceData] = useState(null);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isSidebarOpen } = useSidebar();
  const [salesEmployees, setSalesEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState([]);
  const [isInvoiceLoading, setIsInvoiceLoading] = useState(true);
  const [creditOrderData, setCreditOrderData] = useState(null);
  const [selectedEmployeeName, setSelectedEmployeeName] = useState("");
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [forecastedData, setForecastedData] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [currentMonthTotal, setCurrentMonthTotal] = useState("");
  const [rewardCardForecast, setRewardCardForecast] = useState(false);
  let selectedNames = selectedEmployeeName
    .split(",")
    .map((name) => name.trim().toLowerCase());
  const targetSale = salesEmployees.reduce((sum, employee) => {
    const employeeName = employee.username.trim().toLowerCase();
    if (selectedNames.includes(employeeName)) {
      const targetValue = Number(employee.target);
      if (!isNaN(targetValue)) {
        return sum + targetValue;
      }
    }
    return sum;
  }, 0);
  const progress = Math.min((currentMonthTotal / targetSale) * 100, 100) || 0;
  const [employeeData, setEmployeeData] = useState({
    total: 0,
    month: 0,
    week: 0,
  });

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, token, navigate]);

  useEffect(() => {
    const ParsedData = JSON.parse(sessionStorage.getItem("BookingCard"));
    if (ParsedData) {
      const employeeKeys = Object.keys(ParsedData.data);
      let totalCurrentMonth = 0;
      selectedEmployeeName.split(", ").forEach((name) => {
        const employeeKey = employeeKeys.find(
          (key) => key.toLowerCase() === name.toLowerCase()
        );
        if (employeeKey) {
          const PercentageData = ParsedData.data[employeeKey];
          totalCurrentMonth += PercentageData.currentMonthTotal || 0;
        }
      });
      setCurrentMonthTotal(totalCurrentMonth);
    } else {
      setCurrentMonthTotal(0);
    }
  }, [selectedEmployeeName]);

  const InvoiceData = sessionStorage.getItem("InvoiceCard");

  useEffect(() => {
    if (InvoiceData) {
      setInvoiceData(InvoiceData);
    }
  }, [InvoiceData]);

  useEffect(() => {
    setLoading(true);
    const fetchInvoicePipeline = async () => {
      setIsInvoiceLoading(true);
      try {
        const InvoiceData = sessionStorage.getItem("InvoiceCard");
        if (!InvoiceData) {
          const response = await axios.get(
            `${BASE_URL}/invoice_in_pipeline`
          );
          const data = response.data;
          const invoiceData = data;
          sessionStorage.setItem(
            "InvoiceCard",
            JSON.stringify(invoiceData.data)
          );
          setIsInvoiceLoading(false);
        } else {
          return InvoiceData;
        }
      } catch (error) {
        setIsInvoiceLoading(false);
      }
    };
    fetchInvoicePipeline();
    setIsInvoiceLoading(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    const fetchForecast = async () => {
      setLoading(true);
      try {
        const response = await axios.get(
          `${BASE_URL}/forecasted_orders`
        );
        const data = response.data;
        const currentDate = new Date();
        const endOfMonth = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() + 1,
          0
        );
        const filteredData = data.data.filter((order) => {
          const expectDate = new Date(order.expect_date);
          return expectDate <= endOfMonth;
        });
        setForecastedData(filteredData);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching forecasted data:", error);
      }
    };
    fetchForecast();
  }, []);

  useEffect(() => {
    const fetchBookingPipeline = async () => {
      try {
        setLoading(true);
        const BookingData = sessionStorage.getItem("BookingCard");
        if (!BookingData) {
          const response = await axios.get(
            `${BASE_URL}/booking_in_pipeline`
          );
          const data = response.data;
          const bookingData = data;
          sessionStorage.setItem("BookingCard", JSON.stringify(bookingData));
        } else {
          return BookingData;
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching Bookings in Pipeline:", error);
      }
    };
    fetchBookingPipeline();
  }, []);

  const fetchLeads = async (forceRefresh = false) => {
    try {
      setLoading(true);
      if (!forceRefresh) {
        const storedLeads = sessionStorage.getItem("leadsData");
        if (storedLeads) {
          setLeads(JSON.parse(storedLeads));
          setLoading(false);
          return;
        }
      }
      const response = await fetch(
        `${BASE_URL}/open_leads`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch leads data");
      }
      const salesEmpResponse = await fetch(
        `${BASE_URL}/sales_emp_names`
      );
      if (!salesEmpResponse.ok) {
        throw new Error("Failed to fetch sales employee names");
      }
      const salesEmpData = await salesEmpResponse.json();

      const salesEmpMap = salesEmpData.reduce((acc, emp) => {
        if (emp.SalesPersonCode !== null) {
          acc[emp.SalesPersonCode] = emp.SalesEmpName;
        }
        return acc;
      }, {});

      console.log("Sales Employee Data:", salesEmpMap);
      const data = await response.json();
      console.log("Leads data:", data);
      const now = new Date();
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      const extractedLeads = data.value
        .map((lead) => ({
          SequentialNo: lead.SalesOpportunities.SequentialNo,
          CardName: lead.BusinessPartners.CardName,
          Phone: lead.BusinessPartners.Cellular,
          SalesEmpName: salesEmpMap[lead.SalesOpportunities.SalesPerson],
          StartDate: lead.SalesOpportunities.StartDate,
          PredictedClosingDate: lead.SalesOpportunities.PredictedClosingDate,
          MaxLocalTotal: lead.SalesOpportunities.MaxLocalTotal,
          Source: lead.SalesOpportunities.Source,
          InterestLevel: lead.SalesOpportunities.InterestLevel,
          State: lead.BusinessPartners.BillToState,
          ProductInterested:
            lead.SalesOpportunities.SalesOpportunitiesInterests?.map(
              (interest) => interest.InterestDescription
            ).join(", "),
          City: lead.BusinessPartners.City,
          DataOwnershipfield: lead.SalesOpportunities.DataOwnershipfield,
          Remarks: lead.SalesOpportunities.Remarks || "",
          salesOpportunityDetails:
            lead.SalesOpportunities.SalesOpportunitiesLines,
          OpportunityName: lead.SalesOpportunities.OpportunityName,
        }))
        .filter((lead) => {
          const closingDate = new Date(lead.PredictedClosingDate);
          return (
            closingDate.setHours(0, 0, 0, 0) <= endOfMonth.setHours(0, 0, 0, 0)
          );
        });
      sessionStorage.setItem("leadsData", JSON.stringify(extractedLeads));
      setLeads(extractedLeads);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching leads:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleForceRefresh = () => {
    sessionStorage.removeItem("leadsData");
    fetchLeads(true);
  };

  useEffect(() => {
    axios
      .get(`${BASE_URL}/all_sales_employees_info`)
      .then((response) => {
        const salesPerson = sessionStorage.getItem("sales_person");
        const role = sessionStorage.getItem("role");
        let filteredData = [];
        const salesPersonLower = salesPerson ? salesPerson.toLowerCase() : "";
        if (role === "sale_staff") {
          filteredData = response.data.filter((staff) => {
            const staffUsernameLower = staff.username
              ? staff.username.toLowerCase()
              : "";
            return staffUsernameLower === salesPersonLower;
          });
        } else if (role === "coordinator") {
          const coordinatorId = {
            "sadul singh": 1,
            "sangeetha k": 2,
            samrin: 3,
            "kavya a": 4,
          }[salesPersonLower];
          filteredData = response.data.filter((staff) => {
            const staffCoordinator = Number(staff.coordinator);
            return staffCoordinator === coordinatorId;
          });
        } else if (role === "sale_head") {
          filteredData = response.data;
        }
        setSalesEmployees(filteredData);
      })
      .catch((error) => {
        console.error("Error fetching sales employees:", error);
      });
  }, []);

  useEffect(() => {
    const coordinator = sessionStorage.getItem("coordinator");
    const salesPerson = sessionStorage.getItem("sales_person");
    if (creditOrderData && salesPerson) {
      if (coordinator === "0") {
        handleEmployeeChange([salesPerson]);
      } else if (coordinator > 0) {
        handleEmployeeChange([salesPerson]);
      }
    }
  }, [creditOrderData]);

  const handleEmployeeChange = useCallback(
    (selectedEmployees) => {
      if (!Array.isArray(selectedEmployees)) {
        return;
      }
      setSelectedEmployee(selectedEmployees);
      const selectedEmployeeNames = selectedEmployees.map((employee) =>
        employee.toLowerCase()
      );
      const employeeNameMapping = {
        sangeetha: "sangeetha k",
        "paramjit singh": "parmajit singh",
      };
      const firstMatchedName = selectedEmployeeNames.map(
        (name) => employeeNameMapping[name] || name
      );
      setSelectedEmployeeName(firstMatchedName.join(", "));
    },
    [creditOrderData]
  );

  useEffect(() => {
    setLoading(true);
    axios
      .get(`${BASE_URL}/credit-order-details`)
      .then((response) => {
        const { creditOrderDetailsEmployee } = response.data;
        setCreditOrderData(creditOrderDetailsEmployee);
        setEmployeeData(creditOrderDetailsEmployee);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching order details:", error);
      });
  }, []);

  const getSaleStatus = () => {
    if (currentMonthTotal >= targetSale) {
      return {
        status: "success",
        icon: <CheckCircleOutlined />,
        difference: 0,
      };
    } else if (currentMonthTotal >= targetSale * 0.8) {
      return {
        status: "warning",
        icon: <ExclamationCircleOutlined />,
        difference: targetSale - currentMonthTotal,
      };
    } else {
      return {
        status: "error",
        icon: <CloseCircleOutlined />,
        difference: targetSale - currentMonthTotal,
      };
    }
  };

  const { status, difference } = getSaleStatus();
  const closeModal = () => setModalOpen(false);
  const applyFilters = (e) => {
    e.preventDefault();
    closeModal();
  };

  const handleRewardCardForecastChange = (newState) => {
    setRewardCardForecast(newState);
  };

  return (
    <>
      <div
        className={`sales-dashboard ${
          isSidebarOpen ? "sidebar-open" : "sidebar-closed"
        }`}
        style={{
          backgroundColor: "rgba(242, 242, 242, 1.97)",
          overflowY: "scroll",
        }}
      >
        <div>
          <NotificationButton />
          {/* <PointsContainer /> */}
        </div>
        <div className="header">
          <h1
            className="company-name1"
            style={{ position: "relative", top: "5px", left: "23px" }}
          >
            Performance Tracker
          </h1>
          <br />
          <div style={{ position: "relative", right: "5%" }}>{}</div>
        </div>
        <Sidebar />
        <Container
          fluid
          style={{
            minHeight: "100vh",
            padding: "30px",
            marginLeft: isSidebarOpen ? "-30px" : "0",
            marginTop: "-35px",
            transition: "margin-left 0.3s ease",
          }}
        >
          {isModalOpen && (
            <div className="modal">
              <div className="modal-content">
                <span className="close-buttonnew" onClick={closeModal}>
                  &times;
                </span>
                <h2>Filter Data</h2>
                <form className="filter-form">
                  <label className="filter-label">Select Month:</label>
                  <select
                    className="filter-select"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                  >
                    <option value="">Select a month</option>
                    <option value="January">January</option>
                    <option value="February">February</option>
                    <option value="March">March</option>
                    <option value="April">April</option>
                    <option value="May">May</option>
                    <option value="June">June</option>
                    <option value="July">July</option>
                    <option value="August">August</option>
                    <option value="September">September</option>
                    <option value="October">October</option>
                    <option value="November">November</option>
                    <option value="December">December</option>
                    {}
                  </select>
                  <label className="filter-label">Select Year:</label>
                  <select
                    className="filter-select"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                  >
                    <option value="">Select a year</option>
                    <option value="2024">2024</option>
                    <option value="2023">2023</option>
                    <option value="2022">2022</option>
                    {}
                  </select>
                  {}
                  <button
                    type="button"
                    onClick={applyFilters}
                    className="buttondow"
                  >
                    <span
                      type="button"
                      className="buttondow-content"
                      onClick={applyFilters}
                    >
                      Apply{" "}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          )}
          {loading ? (
            <div
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                backgroundColor: "rgba(0, 0, 0, 0.7)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 9999,
              }}
            >
              <Loader />
            </div>
          ) : (
            <GridContainer>
              <Col md={4}>
                <EmployeeSalesCard
                  selectedEmployeeName={selectedEmployeeName}
                  employeeData={employeeData}
                  targetSale={targetSale}
                />
              </Col>
              <Col md={6}>
                <SalesEmployeeCard
                  salesEmployees={salesEmployees}
                  selectedEmployee={selectedEmployee}
                  onEmployeeChange={handleEmployeeChange}
                  employeeSales={currentMonthTotal}
                  targetSale={targetSale}
                  status={status}
                  difference={difference}
                  monthlySales={currentMonthTotal}
                />
              </Col>
              <Col md={4}>
                <PaymentReceivedCard
                  selectedEmployeeName={selectedEmployeeName}
                  targetSale={targetSale}
                  employeeData={invoiceData}
                  isLoading={isInvoiceLoading}
                />
              </Col>
              <Col md={7}>
                <div>
                  <LeadsCard
                    leads={leads}
                    selectedEmployeeName={selectedEmployeeName}
                    refreshLeads={handleForceRefresh}
                    rewardCardForecast={rewardCardForecast}
                    setRewardCardForecast={handleRewardCardForecastChange}
                  />
                </div>
              </Col>
              <Col md={7}>
                <div>
                  <ForcastedOrders
                    leads={forecastedData}
                    selectedEmployeeName={selectedEmployeeName}
                    refreshLeads={handleForceRefresh}
                    rewardCardForecast={rewardCardForecast}
                    setRewardCardForecast={handleRewardCardForecastChange}
                  />
                </div>
              </Col>
            </GridContainer>
          )}
          {selectedEmployeeName &&
            selectedEmployeeName.split(", ").length > 1 && (
              <StyledCardNewnew>
                <Card.Body>
                  <CompareChartComponent
                    selectedEmployeeName={selectedEmployeeName}
                    employeeData={employeeData}
                  />
                </Card.Body>
              </StyledCardNewnew>
            )}
          <GridContainerNew style={{ marginTop: "-32px" }}>
            <StyledCard>
              <Card.Body>
                <h4 style={{ position: "relative", top: "-10px" }}>
                  This Month Sales Progress with target for Selected Employees:
                </h4>
                <div className="chart-container">
                  <AnimatedCircularProgressBar percentage={progress} />
                </div>
              </Card.Body>
            </StyledCard>

            <StyledCardNew>
              <Card.Body>
                <h4 style={{ position: "relative", top: "-10px" }}>
                  Last Six Months Sales Progress with target for Selected
                  Employees:
                </h4>
                <ChartComponent
                  salesperson={selectedEmployeeName}
                  employeeData={employeeData}
                  targetSale={targetSale}
                />
              </Card.Body>
            </StyledCardNew>
          </GridContainerNew>
          <LeaderBoard />
          <Achievements />
          {rewardCardForecast && (
            <RewardCard
              points={250}
              onClose={() => setRewardCardForecast(false)}
            />
          )}
        </Container>
      </div>
    </>
  );
};
export default Home;
