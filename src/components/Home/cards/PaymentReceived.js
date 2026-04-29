import React, { useMemo, useState } from "react";
import { Card } from "react-bootstrap";
import styled from "styled-components";
import { motion } from "framer-motion";
import PropTypes from 'prop-types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import FilterModal from "../Filter/NewFilter";
import { FaUserLock, FaEllipsisV } from "react-icons/fa";
import CardLoader from "../Filter/CardLoader";

// Styled card component using styled-components and framer-motion for animations
const StyledCardContainer = styled(motion.div)`
  background-color: #ffffff;
  color: #333333;
  border-radius: 12px;
  height: 320px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
  text-align: center;
  padding: 20px;
  transition: transform 0.3s ease, box-shadow 0.3s ease, background-color 0.3s ease;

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
    margin-top: 30px;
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

const PaymentReceivedCard = ({ selectedEmployeeName, employeeData, targetSale }) => {
  const [isVisibleFilterModal, setIsVisibleFilterModal] = useState(false);
  const [filter, setFilter] = useState({ type: "months", value: 1 });
  //  console.log("invoiceemployeeData", employeeData)

  const parsedData = employeeData ? JSON.parse(employeeData) : null;
  const handleApplyFilter = (selectedFilter) => {
    setFilter(selectedFilter);
    setIsVisibleFilterModal(false);
  };

  const handleCloseModal = () => {
    setIsVisibleFilterModal(false);
  }

  if(!employeeData || !selectedEmployeeName || !targetSale){
    <CardLoader/>
  }

  // Compute target amount based on the selected filter
  const targetAmount =
  filter.type === "months"
    ? filter.value * targetSale
    : (filter.value / 4) * targetSale; 

    const monthOrder = [
      "January", "February", "March", "April", "May", "June", "July",
      "August", "September", "October", "November", "December",
    ];


  // Memoized filtering of employee data based on selected employee name
  const selectedparsedData = useMemo(() => {
    if (!parsedData || !selectedEmployeeName || !employeeData) {
      return []; // Handle loading or no data
    }
  
    const selectedEmployeeNames = selectedEmployeeName
      .split(", ")
      .map((name) => name.toLowerCase());
  
    // Initialize totals and monthly sales data
    let currentMonthTotal = 0;
    let lastThreeMonthsTotal = 0;
    let lastSixMonthsTotal = 0;
    let thisWeekTotal = 0;
    let last4WeeksTotal = 0;
    let last10WeeksTotal = 0;
    let last20WeeksTotal = 0;
  
    // Object to accumulate monthly sales data by month and year
    const monthlySalesMap = {};
  
    selectedEmployeeNames.forEach(employeeName => {
      const employeeKey = Object.keys(parsedData).find(
        key => key.toLowerCase() === employeeName
      );
      if (!employeeKey ) return ;
  
      const employee = parsedData[employeeKey];
      if (!employee) return; 
  
      // Accumulate totals
      currentMonthTotal += employee.currentMonthTotal || 0;
      lastThreeMonthsTotal += employee.lastThreeMonthsTotal || 0;
      lastSixMonthsTotal += employee.lastSixMonthsTotal || 0;
      thisWeekTotal += employee.thisWeekTotal || 0;
      last4WeeksTotal += employee.last4WeeksTotal || 0;
      last10WeeksTotal += employee.last10WeeksTotal || 0;
      last20WeeksTotal += employee.last20WeeksTotal || 0;
  
      // Process monthly totals
      if (employee.monthlyTotals) {
        Object.entries(employee.monthlyTotals).forEach(([monthYear, sales]) => {
          const [monthName, year] = monthYear.split(" ");
          
          const key = `${monthName} ${year}`; // Create a unique key for month/year
          monthlySalesMap[key] = (monthlySalesMap[key] || 0) + sales; // Sum the sales for that month/year
        });
      }
    });
  
    // Convert the accumulated monthly sales data to an array
    const sortedMonthlyTotals = Object.entries(monthlySalesMap)
      .map(([monthYear, sales]) => {
        const [monthName, year] = monthYear.split(" ");
        return {
          name: monthName,
          year,
          Sales: sales,
          Target: targetSale, // Modify if needed
        };
      })
      .sort((a, b) => {
        if (a.year !== b.year) {
          return a.year - b.year; // Sort by year
        }
        return monthOrder.indexOf(a.name) - monthOrder.indexOf(b.name); // Sort by month order
      });
  
    return {
      currentMonthTotal,
      lastThreeMonthsTotal,
      lastSixMonthsTotal,
      thisWeekTotal,
      last4WeeksTotal,
      last10WeeksTotal,
      last20WeeksTotal,
      monthlyTotals: sortedMonthlyTotals,
    };
  }, [parsedData, selectedEmployeeName]);

  // // console.log("selectedparsedData",selectedparsedData)

  const filteredTotalAmount = useMemo(() => {
    if (filter.type === "months") {
      switch (filter.value) {
        case 1:
          return Math.floor(selectedparsedData.currentMonthTotal) || "0";
        case 3:
          return Math.floor(selectedparsedData.lastThreeMonthsTotal) || "0";
        case 6:
          return Math.floor(selectedparsedData.lastSixMonthsTotal) || "0";
        default:
          return "0";
      }
    } else if (filter.type === "weeks") {
      
      switch (filter.value) {
        case 1:
          return Math.floor(selectedparsedData.thisWeekTotal) || "0";
        case 4:
          return Math.floor(selectedparsedData.last4WeeksTotal) || "0";
        case 10:
          return Math.floor(selectedparsedData.last10WeeksTotal) || "0";
        case 20:
          return Math.floor(selectedparsedData.last20WeeksTotal) || "0";
        default:
          return "0";
      }
    }
    return "0";
  }, [filter, selectedparsedData]);
  

  // Preparing chart data for each month
  const chartData = useMemo(() => {
    if (!selectedparsedData || !selectedparsedData.monthlyTotals) return [];
  
    // Check filter type for months
    if (filter.type === 'months') {
      // Calculate the threshold date for filtering
      const now = new Date();
      const monthsAgo = new Date(now.setMonth(now.getMonth() - filter.value));
  
      // Filter the monthly totals based on the months
      const filteredByMonth = selectedparsedData.monthlyTotals.filter((item) => {
        const monthIndex = monthOrder.indexOf(item.name);
        const itemDate = new Date(item.year, monthIndex);
  
        // Return months within the last X months
        return itemDate >= monthsAgo;
      });
  
      // Prepare the chart data for the filtered months
      return filteredByMonth.map((data) => ({
        name: `${data.name} ${data.year}`, // Month name and year
        Sales: Math.floor(data.Sales), // Sales data
        Target: data.Target, // Target value
        isAboveTarget: Math.floor(data.Sales) >= data.Target, // Check if above target
      }));
    }
  
    // If filter type is not months, return all weekly data without filtering
    return [
      {
        name: "This Week",
        Sales: Math.floor(selectedparsedData.thisWeekTotal) || 0,
        Target: targetSale / 4 || 0, // Assuming a fixed target, modify if needed
        isAboveTarget: Math.floor(selectedparsedData.thisWeekTotal) >= targetSale,
      },
      {
        name: "Last 4 Weeks",
        Sales: Math.floor(selectedparsedData.last4WeeksTotal) || 0,
        Target: targetSale,
        isAboveTarget: Math.floor(selectedparsedData.last4WeeksTotal) >= targetSale,
      },
      {
        name: "Last 10 Weeks",
        Sales: Math.floor(selectedparsedData.last10WeeksTotal) || 0,
        Target: targetSale * 2.5,
        isAboveTarget: Math.floor(selectedparsedData.last10WeeksTotal) >= targetSale,
      },
      {
        name: "Last 20 Weeks",
        Sales: Math.floor(selectedparsedData.last20WeeksTotal) || 0,
        Target: targetSale * 5,
        isAboveTarget: Math.floor(selectedparsedData.last20WeeksTotal) >= targetSale,
      },
    ];
  }, [selectedparsedData, filter]);

  const handleFilterModalOpen = () => {
    setIsVisibleFilterModal (true);
  }


  

  return (
    <StyledCardContainer>
  <span
    style={{ position: "relative", right: "-145px", cursor: "pointer" }}
    onClick={handleFilterModalOpen}
    aria-label="Filter options"
  >
    <FaEllipsisV size={18} />
  </span>
  
  <Card.Body style={{ marginTop: "-21px" }}>
    {selectedparsedData.length === 0 || filteredTotalAmount === "N/A" ? (
      <Card.Body className="locked-container">
        <FaUserLock />
         <p style={{ position: "relative", top: "8px" }}>
          PLEASE SELECT AN EMPLOYEE
        </p>
      </Card.Body>
    ) : (
      <>
        <Card.Title>Total Invoice Done vs Target</Card.Title>
        <Card.Text as="p">
          <span>
            ₹ {filteredTotalAmount?.toLocaleString() || "N/A"}
          </span>{" "}
          <span className="target">
            <span style={{ color: "red", fontWeight: "700" }}>vs</span> ₹ {targetAmount?.toLocaleString() || "0"}
          </span>
        </Card.Text>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart
            data={chartData}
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
            <Tooltip formatter={(value) => value.toLocaleString()} />
            <Legend />
            <Line type="monotone" dataKey="Sales" stroke="#8884d8" activeDot={{ r: 8 }} />
            <Line type="monotone" dataKey="Target" stroke="#82ca9d" />
          </LineChart>
        </ResponsiveContainer>
        <hr />
        <div className="ledger-card-sub">
          {/* Additional details for other months or weeks could go here */}
        </div>
      </>
    )}
  </Card.Body>
{/* 
  <FilterComponent
    open={isVisibleFilterModal} 
    handleClose={handleCloseModal}
    onApplyFilter={handleApplyFilter}
    currentFilterType={filter?.type} 
  /> */}
  <FilterModal
   isOpen={isVisibleFilterModal}
   handleClose={handleCloseModal}
   onApplyFilter={handleApplyFilter}
   currentFilterType={filter?.type} />
</StyledCardContainer>
  );
};

PaymentReceivedCard.propTypes = {
  selectedEmployeeName: PropTypes.string.isRequired,
    targetSale: PropTypes.number.isRequired,
    employeeData: PropTypes.string.isRequired
};

export default PaymentReceivedCard;
