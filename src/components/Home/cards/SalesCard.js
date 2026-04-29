import React, { useMemo, useState } from "react";
import { Card } from "react-bootstrap";
import styled from "styled-components";
import { motion } from "framer-motion";
import { FaUserLock, FaEllipsisV } from "react-icons/fa";
import FilterModal from "../Filter/NewFilter";
import PropTypes from "prop-types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import CardLoader from "../Filter/CardLoader";

const StyledCardContainer = styled(motion.div)`
  background-color: #ffffff;
  color: #333333;
  border-radius: 12px;
  height: 320px;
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

  .locked-container {
    display: flex;
    margin-top: 7px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #666;
    font-size: 18px;
    padding: 40px 0;

    svg {
      font-size: 46px;
      color: #ff6b6b;
      margin-bottom: 10px;
    }

    p {
      margin: 0;
    }
  }
`;

const EmployeeSalesCard = ({ selectedEmployeeName, targetSale }) => {
  const [isShowFilterModal, setIsShowFilterModal] = useState(false);
  const [filter, setFilter] = useState({ type: "months", value: 1 });

  const bookingCardData = JSON.parse(sessionStorage.getItem("BookingCard"));

  const handleApplyFilter = (selectedFilter) => {
    setFilter(selectedFilter);
    setIsShowFilterModal(false);
  };

  const handleCloseModal = () => {
    setIsShowFilterModal(false);
  };

  if (!selectedEmployeeName || !targetSale) {
    <CardLoader />;
  }

  const targetAmount =
    filter.type === "months"
      ? filter.value * targetSale
      : (filter.value / 4) * targetSale; // Adjust based on weeks

  const monthlyTotals = useMemo(() => {
    if (!bookingCardData || !bookingCardData.data || !selectedEmployeeName) {
      return [];
    }

    // Split the selected employee names into an array and convert to lower case
    const selectedEmployeeNames = selectedEmployeeName
      .split(", ")
      .map((name) => name.toLowerCase());

    // Initialize an object to hold the aggregated monthly totals
    const aggregatedMonthlyData = {};
    const weekData = {
      thisWeekTotal: 0,
      last4WeeksTotal: 0,
      last10WeeksTotal: 0,
      last20WeeksTotal: 0,
    };

    // Iterate over each selected employee name
    selectedEmployeeNames.forEach((employeeName) => {
      const employeeKey = Object.keys(bookingCardData.data).find(
        (key) => key.toLowerCase() === employeeName
      );

      if (!employeeKey) return;
      // console.log("employeeKey", employeeKey)

      if (employeeKey) {
        const employeeData = bookingCardData.data[employeeKey];

        // Aggregate monthly sales data
        if (employeeData && employeeData.monthlyTotals) {
          Object.entries(employeeData.monthlyTotals).forEach(
            ([month, sales]) => {
              const [monthName, year] = month.split(" ");
              const key = `${monthName} ${year}`; // Create a unique key for month/year
              // Initialize if not already
              if (!aggregatedMonthlyData[key]) {
                aggregatedMonthlyData[key] = 0;
              }
              aggregatedMonthlyData[key] += sales; // Sum the sales
            }
          );
        }

        // Aggregate weekly totals
        weekData.thisWeekTotal += employeeData.thisWeekTotal || 0;
        weekData.last4WeeksTotal += employeeData.lastFourWeeksTotal || 0;
        weekData.last10WeeksTotal += employeeData.lastTenWeeksTotal || 0;
        weekData.last20WeeksTotal += employeeData.lastTwentyWeeksTotal || 0;
      }
    });

    const monthOrder = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    // Convert the aggregated monthly data to an array
    const filteredMonths = Object.entries(aggregatedMonthlyData)
      .map(([month, sales]) => {
        const [monthName, year] = month.split(" ");
        return {
          name: monthName,
          year: parseInt(year, 10),
          Sales: Math.floor(sales),
          Target: targetSale, // Modify if needed
        };
      })
      .sort((a, b) => {
        if (a.year !== b.year) {
          return a.year - b.year;
        }
        return monthOrder.indexOf(a.name) - monthOrder.indexOf(b.name);
      });

    // console.log("filteredMonths", filteredMonths)

    // Prepare weekly data array
    const weeklyData = [
      {
        name: "This Week",
        Sales: weekData.thisWeekTotal,
        Target: targetSale,
      },
      {
        name: "Last 4 Weeks",
        Sales: weekData.last4WeeksTotal,
        Target: targetSale,
      },
      {
        name: "Last 10 Weeks",
        Sales: weekData.last10WeeksTotal,
        Target: targetSale * 2.5,
      },
      {
        name: "Last 20 Weeks",
        Sales: weekData.last20WeeksTotal,
        Target: targetSale * 5,
      },
    ];

    // Apply the filter for months
    if (filter.type === "months") {
      const filteredByMonth = filteredMonths.filter((item) => {
        const monthIndex = monthOrder.indexOf(item.name);
        const itemDate = new Date(item.year, monthIndex, 1); // item date is 1st of month

        const today = new Date();
        const startDate = new Date(
          today.getFullYear(),
          today.getMonth() - filter.value + 1,
          1
        );

        return itemDate >= startDate;
      });

      return filteredByMonth;
    }

    // Apply the filter for weeks
    if (filter.type === "weeks") {
      return weeklyData.filter((item) => item.Sales > 0); // Adjust the condition as necessary
    }

    return filteredMonths;
  }, [selectedEmployeeName, bookingCardData, filter, targetAmount]);

  const filteredTotal = useMemo(() => {
    if (!bookingCardData || !bookingCardData.data || !selectedEmployeeName)
      return "N/A";

    const selectedEmployeeNames = selectedEmployeeName
      .split(", ")
      .map((name) => name.toLowerCase());

    let total = 0;

    selectedEmployeeNames.forEach((employeeName) => {
      const employeeKey = Object.keys(bookingCardData.data).find(
        (key) => key.toLowerCase() === employeeName
      );

      if (employeeKey) {
        const employeeData = bookingCardData.data[employeeKey];

        switch (filter.type) {
          case "weeks":
            total += getWeeksTotal(filter.value, employeeData);
            break;
          case "months":
            total += getMonthsTotal(filter.value, employeeData);
            break;
          default:
            break;
        }
      }
    });

    return total || "0";
  }, [bookingCardData, selectedEmployeeName, filter]);

  function getWeeksTotal(value, employeeData) {
    switch (value) {
      case 1:
        return Math.floor(employeeData.currentWeekTotal) || 0;
      case 4:
        return Math.floor(employeeData.lastFourWeeksTotal) || 0;
      case 10:
        return Math.floor(employeeData.lastTenWeeksTotal) || 0;
      case 20:
        return Math.floor(employeeData.lastTwentyWeeksTotal) || 0;
      default:
        return 0;
    }
  }

  function getMonthsTotal(value, employeeData) {
    switch (value) {
      case 1:
        return Math.floor(employeeData.currentMonthTotal) || 0;
      case 3:
        return Math.floor(employeeData.lastThreeMonthsTotal) || 0;
      case 6:
        return Math.floor(employeeData.lastSixMonthsTotal) || 0;
      default:
        return 0;
    }
  }

  const handleFilterModalOpen = () => {
    setIsShowFilterModal(true);
  };

  return (
    <StyledCardContainer>
      <span
        style={{ position: "relative", right: "-145px", cursor: "pointer" }}
        onClick={handleFilterModalOpen}
        aria-label="Filter options"
      >
        <FaEllipsisV size={18} />
      </span>

      {/* Conditional Rendering for "No Data" */}
      {monthlyTotals.length === 0 || filteredTotal === "N/A" ? (
        <Card.Body className="locked-container">
          <FaUserLock />
          <p style={{ position: "relative", top: "8px" }}>
            PLEASE SELECT AN EMPLOYEE
          </p>
        </Card.Body>
      ) : (
        <>
          <Card.Body style={{ marginTop: "-21px" }}>
            <Card.Title>Total Booking vs Target</Card.Title>
            <Card.Text as="p">
              <span>₹ {filteredTotal?.toLocaleString() || "0"}</span>{" "}
              <span className="target">
                <span style={{ color: "red", fontWeight: "700" }}>vs</span> ₹{" "}
                {targetAmount?.toLocaleString() || "0"}
              </span>
            </Card.Text>

            <ResponsiveContainer width="100%" height={200}>
              <LineChart
                data={monthlyTotals}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" hide />
                <YAxis hide />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="Sales"
                  stroke="#8884d8"
                  activeDot={{ r: 8 }}
                />
                <Line type="monotone" dataKey="Target" stroke="#82ca9d" />
              </LineChart>
            </ResponsiveContainer>
            <hr />
          </Card.Body>
        </>
      )}

      <FilterModal
        isOpen={isShowFilterModal}
        handleClose={handleCloseModal}
        onApplyFilter={handleApplyFilter}
        currentFilterType={filter?.type}
      />

      {/* <FilterComponent
        open={isShowFilterModal}
        handleClose={handleCloseModal}
        onApplyFilter={handleApplyFilter}
        currentFilterType={filter?.type} 
      /> */}
    </StyledCardContainer>
  );
};

EmployeeSalesCard.propTypes = {
  selectedEmployeeName: PropTypes.string.isRequired,
  targetSale: PropTypes.number.isRequired,
};

export default EmployeeSalesCard;
