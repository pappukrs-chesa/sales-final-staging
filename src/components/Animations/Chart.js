import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import { Bar, Pie } from 'react-chartjs-2';
import styled from 'styled-components';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';

// Registering ArcElement for Pie Chart
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const ChartContainer = styled.div`
  width: 91%;
  margin: 30px auto;
  background-color: ${({ theme }) => theme.cardBackground};
  color: ${({ theme }) => theme.textColor};
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0px 5px 15px rgba(0, 0, 0, 0.08);
  text-align: center;
  transition: box-shadow 0.2s ease;

  &:hover {
    box-shadow: 0px 8px 20px rgba(0, 0, 0, 0.1);
  }

  @media (max-width: 768px) {
  height: 280px;
    width: 100%;
    margin: 15px auto;
    padding: 20px;
    overflow-x: auto;
  }
`;

const NoDataMessage = styled.div`
  font-size: 20px;
  font-weight: 500;
  color: ${({ theme }) => theme.textColor};
  padding: 20px;
  opacity: 0.85;
`;

const LoadingMessage = styled.div`
  font-size: 20px;
  font-weight: 500;
  color: ${({ theme }) => theme.textColor};
  padding: 20px;
  animation: fadeIn 1.5s ease-in-out infinite;
  
  @keyframes fadeIn {
    0% { opacity: 0.3; }
    50% { opacity: 1; }
    100% { opacity: 0.3; }
  }
`;

const BarChartWrapper = styled.div`
  position: relative;
  width: 100%;
  height: 400px;
  animation: scaleIn 0.4s ease-in-out;

  @keyframes scaleIn {
    0% {
      transform: scale(0.95);
      opacity: 0;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }

  @media (max-width: 768px) {
    width: fit-content;
    height: 300px; /* Adjust height dynamically */
    overflow-x: scroll; /* Enable horizontal scrolling */
  }
`;

const ModalStyled = styled(Modal)`
  overlay {
    background-color: rgba(0, 0, 0, 0.5); /* Darker overlay */
    display: flex;
    justify-content: center;
    align-items: center;
  }
  content {
    max-width: 800px; /* Adjust max-width as needed */
    width: 100%;
    margin: auto;
    padding: 30px;
    border-radius: 16px; /* Rounded corners for modern look */
    background-color: ${({ theme }) => theme.modalBackground || '#ffffff'}; /* Default to white if no theme */
    border: 1px solid #ddd; /* Light gray border */
    box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2); /* Enhanced shadow */
    transition: transform 0.3s ease-in-out, opacity 0.3s ease-in-out; /* Smooth transitions */
    transform: scale(1);
    opacity: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    overflow: auto;
    
    /* Subtle animation for content */
    &:enter {
      opacity: 0;
      transform: scale(0.95);
    }
    &:enter-active {
      opacity: 1;
      transform: scale(1);
    }
    &:exit {
      opacity: 1;
      transform: scale(1);
    }
    &:exit-active {
      opacity: 0;
      transform: scale(0.95);
    }
  }
     @media (max-width: 768px) {
     height: 300px;
      max-width: 100%; /* Reduce width for mobile screens */
      padding: 20px;
      overflow-x: auto; /* Horizontal scrolling for smaller content */
    }

    @media (min-width: 1512px) and (max-width: 1550px) {
    height: 500px;
    max-width: 100%; 
  }
`;

const CardContainer = styled.div`
  width: 100%;
  max-width: 600px; /* Limit width for better fit */
  height: 450px; /* Adjust height as needed */
  position: relative;
  top: 95px;
  left: 25%;
  background: ${({ theme }) => theme.cardBackground || 'linear-gradient(145deg, #ffffff, #f0f0f0)'}; /* Gradient background */
  color: ${({ theme }) => theme.textColor || '#333333'}; /* Default text color */
  padding: 20px;
  border-radius: 16px; /* More rounded for a modern look */
  box-shadow: 0px 5px 15px rgba(0, 0, 0, 0.1), inset 0px 2px 4px rgba(0, 0, 0, 0.1); /* Outer and inner shadow for depth */
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out; /* Smooth transitions */


  &:active {
    transform: translateY(-5px); /* Slightly reduce the lift effect on click */
  }
  
  @media (max-width: 768px) {
    width: 90%;
    left: auto;
    top: 0;
    height: auto; 
    padding: 15px;
    overflow-x: auto; 
    margin: 50% 20px;
  }

  @media (min-width: 1512px) and (max-width: 1550px) {
    width: 90%;
    top: 200px;
  }
`;


const PieChartContainer = styled.div`
  width: 100%;
  height: 400px; /* Ensure height is appropriate */
  margin: 20px 0;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  
  /* Add subtle animation */
  animation: fadeIn 0.5s ease-in-out;

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

    @media (max-width: 768px) {
    height: 300px; 
    margin: 20px 0;
  }

  @media (min-width: 1512px) and (max-width: 1550px) {
    height: 400px; 
    margin: 20px 0;
  }
`;

const CloseButton = styled.button`
  background-color: #f57c00; /* Bright orange for a vibrant look */
  color: white;
   position: relative;
  left: 45%;
  border: none;
  border-radius: 12px; /* Slightly more rounded for a modern feel */
  padding: 8px 18px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600; /* Bolder font for better visibility */
  transition: background-color 0.3s ease, transform 0.3s ease; /* Smooth transition effects */
  margin-top: 25px;
  align-self: center;

  &:hover {
    background-color: #e64a19; /* Darker shade on hover */
    transform: scale(1.05); /* Slight zoom effect on hover */
  }

  &:focus {
    outline: none; /* Remove default focus outline */
    box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.2); /* Add subtle focus ring */
  }
`;


const ChartComponent = ({ salesperson, targetSale }) => {
  const [salesData, setSalesData] = useState({ months: [], salesValues: [] });
  const [loading, setLoading] = useState(true);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [selectedMonthData, setSelectedMonthData] = useState(null);

  useEffect(() => {
    const fetchSalesData = async () => {
      setLoading(true); // Set loading state to true when fetching starts
      let cachedData = sessionStorage.getItem("BookingCard");
  
      let selectedEmployees = salesperson.split(",").map(name => name.trim()); // Split by comma for multiple salespersons
  
      // console.log("Selected Employees:", selectedEmployees);
  
      if (cachedData) {
        let parsedData = JSON.parse(cachedData);
        // console.log("Parsed Data:", parsedData);
  
        if (parsedData.data) {
          const monthOrder = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
          ];
  
          // Initialize empty objects to accumulate sales data
          let aggregatedSalesData = {};
          let allMonths = new Set(); // To store unique months across all employees
  
          // Iterate over each selected employee
          selectedEmployees.forEach(employee => {
            let normalizedEmployeeName = employee.toLowerCase();
            const normalizedKeys = Object.keys(parsedData.data).map(key => key.toLowerCase());
            const employeeIndex = normalizedKeys.indexOf(normalizedEmployeeName);
  
            if (employeeIndex !== -1) {
              const originalKey = Object.keys(parsedData.data)[employeeIndex];
              const employeeData = parsedData.data[originalKey];
              // console.log(`Employee Data for ${employee}:`, employeeData);
  
              if (employeeData && employeeData.monthlyTotals) {
                const monthlyTotals = employeeData.monthlyTotals;
  
                Object.entries(monthlyTotals).forEach(([monthYear, sales]) => {
                  if (!aggregatedSalesData[monthYear]) {
                    aggregatedSalesData[monthYear] = 0; // Initialize if not present
                  }
                  aggregatedSalesData[monthYear] += sales; // Sum sales for multiple employees
                  allMonths.add(monthYear); // Add the month-year to the set
                });
              } else {
                console.error(`No data found for employee: ${employee}`);
              }
            } else {
              console.error(`No data found for employee: ${employee}`);
            }
          });
  
          // Sort data by month and year
          const sortedData = Array.from(allMonths)
            .map(monthYear => {
              const [monthName, year] = monthYear.split(" ");
              return {
                monthYear,
                monthName,
                year: parseInt(year),
                sales: aggregatedSalesData[monthYear]
              };
            })
            .sort((a, b) => {
              if (a.year !== b.year) {
                return a.year - b.year; // Sort by year first
              }
              return monthOrder.indexOf(a.monthName) - monthOrder.indexOf(b.monthName); // Sort by month
            });
  
          const months = sortedData.map(entry => entry.monthYear);
          const salesValues = sortedData.map(entry => entry.sales);
  
          setSalesData({
            months,
            salesValues
          });
        } else {
          console.error("Parsed data does not have a 'data' field");
          setSalesData({
            months: [],
            salesValues: []
          });
        }
      } else {
        console.error("No cached data found");
        setSalesData({
          months: [],
          salesValues: []
        });
      }
  
      setLoading(false); // Stop loading after fetch completes
    };
  
    fetchSalesData();
  }, [salesperson]);  
  

  const handleBarClick = (element) => {
    if (element[0]) {
      const month = salesData.months[element[0].index];
      const totalAmount = salesData.salesValues[element[0].index];
      
      // Sample target amount (You can replace it with your actual target data)
      const targetAmount = targetSale; // Assuming target is 20% more
      
      setSelectedMonthData({
        month,
        data: [
          { name: 'Sales', value: totalAmount },
          { name: 'Target', value: targetAmount },
        ],
      });
      setModalIsOpen(true);
    }
  };

  const closeModal = () => {
    setModalIsOpen(false);
    setSelectedMonthData(null);
  };

  if (loading) {
    return (
      <ChartContainer>
        <LoadingMessage>Loading data...</LoadingMessage>
      </ChartContainer>
    );
  }

  if (!salesData.months.length) {
    return (
      <ChartContainer>
        <NoDataMessage>No data to show for the sales employee {salesperson}</NoDataMessage>
      </ChartContainer>
    );
  }

  const { months, salesValues } = salesData;

  const data = {
    labels: months,
    datasets: [
      {
        label: 'Sales (in Lakhs)',
        data: salesValues,
        backgroundColor: '#f57c00',
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Month-wise Sales Data',
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: {
          display: false,
        },
        title: {
          display: true,
          text: 'Month',
        },
      },
      y: {
        beginAtZero: true,
        max: Math.max(...salesValues) * 1.1,
        ticks: {
          callback: value => `${(value / 100000).toFixed(2)} Lakhs`,
        },
        title: {
          display: true,
          text: 'Sales Amount',
        },
      },
    },
    onClick: (event, element) => handleBarClick(element),
  };

  const pieData = {
    labels: selectedMonthData ? selectedMonthData.data.map(d => d.name) : [],
    datasets: [
      {
        data: selectedMonthData ? selectedMonthData.data.map(d => d.value) : [],
        backgroundColor: ['#f57c00', '#ffeb3b'],
        borderColor: 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.raw || 0;
            return `${label}: ${(value / 100000).toFixed(2)} Lakhs`;
          },
        },
      },
    },
    animation: {
      animateScale: true,
      animateRotate: true,
    },
  };

  return (
    <ChartContainer onClick={closeModal}>
      <BarChartWrapper>
        <Bar data={data} options={options} />
      </BarChartWrapper>
      <ModalStyled
      style={{
        content: {
          top: "-19px",
          position: "relative",
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          height: "900px" 
        }
      }}
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        contentLabel="Pie Chart Modal"
      >
         <CardContainer >
        <h2 style={{position: "relative", left: "0px",top: "5px"}}>Sales vs Target for {selectedMonthData ? selectedMonthData.month : ''}</h2>
        <PieChartContainer style={{position : "relative", top: "-44px"}}>
        <Pie data={pieData} options={pieOptions} />
        </PieChartContainer>
        <CloseButton style={{position: "relative", left: "270px",top: "-525px", fontSize: "25px"}} onClick={closeModal}>&times;</CloseButton>
        </CardContainer>
      </ModalStyled>
    </ChartContainer>
  );
};

export default ChartComponent;

