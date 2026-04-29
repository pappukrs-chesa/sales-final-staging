import React, { useCallback, useState } from "react";
import { Card, Form, Button } from "react-bootstrap";
import { motion } from "framer-motion";
import styled from "styled-components";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { useMemo } from "react";
import Select from "react-select";
import "./Cards.css";

// Styled component for the card
const StyledCardNew = styled(motion.div)`
  background-color: #ffffff; // Card background color
  color: #333333; // Dark text color for readability
  border-radius: 12px;
  height: 320px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.1);
  overflow-y: scroll;
  text-align: center;
  padding: 20px;
  width: calc(
    100% - ${({ isSidebarOpen }) => (isSidebarOpen ? "650px" : "0px")}
  );
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    background-color 0.3s ease;

  // Hover effect for the card
  &:hover {
    transform: translateY(-2px) scale(0.99);
    box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.2);
  }

  // Title styling
  h5 {
    font-size: 20px;
    font-weight: 600;
    color: #333333; // Darker color for title
    margin-bottom: 10px;
  }

  // Price styling
  p {
    font-size: 24px;
    font-weight: 700;
    color: #007bff; // Blue color for price to highlight
    margin: 10px 0;
  }

  // Divider styling
  hr {
    border: 1px solid #ddd;
    margin: 20px 0; // Increased margin for better separation
  }

  // Subtitle styling
  .ledger-card-sub {
    display: flex;
    justify-content: space-around; // Distribute space evenly
    align-items: center;
    margin-top: 0px;

    div {
      text-align: left; // Align text to the left within each section
      margin: 0 10px; // Margin for spacing between sections

      h6 {
        font-size: 16px;
        font-weight: 500;
        color: #555555; // Subtle color for subtitles
        margin-bottom: 5px;
      }

      p {
        font-size: 18px;
        font-weight: 600;
        color: #333333; // Dark color for amounts
      }
    }
  }
`;

const buttonStyle = {
  padding: "0.25rem 0.5rem",
  fontSize: "0.875rem",
  borderRadius: "5px",
  fontWeight: "500",
  letterSpacing: "0.5px",
  transition: "background-color 0.3s, color 0.3s",
};

// Styled component for the sales summary
const SalesSummary = styled.div`
  margin-top: 15px;
  padding: 10px;
  border-radius: 8px;
  background-color: #f7f7f7;
  box-shadow: 0px 2px 6px rgba(0, 0, 0, 0.1);

  h4 {
    font-size: 15px;
    font-weight: 600;
    margin-bottom: 10px;
  }

  ul {
    list-style-type: none;
    padding: 0;
    margin: 0;

    li {
      margin-bottom: 10px;
      font-size: 16px;
      display: flex;
      align-items: center;

      .status {
        display: flex;
        align-items: center;
      }

      span {
        margin-left: 10px;
      }
    }
  }
`;

// Main component
const SalesEmployeeCard = ({
  salesEmployees,
  selectedEmployee = [],
  onEmployeeChange,
  employeeSales,
  targetSale,
  status,
  difference,
}) => {
  const isCoordinator = useMemo(
    () => sessionStorage.getItem("coordinator") > 0,
    []
  );
  const [isAllSelected, setIsAllSelected] = useState(false);

  console.log("salesEmployees", salesEmployees);
  // console.log("selectedEmployee", selectedEmployee);
  // console.log("employeeSales", employeeSales);
  // console.log("onEmployeeChange", onEmployeeChange)

  const handleEmployeeChange = useCallback(
    (selectedOptions) => {
      const selectedEmployees = selectedOptions
        ? selectedOptions.map((option) => option.value)
        : [];
      onEmployeeChange(selectedEmployees);
    },
    [onEmployeeChange]
  );
  

  const handleEmployeeSelectChange = (selectedOptions) => {
    if (!selectedOptions) {
      handleEmployeeChange([]);
      setIsAllSelected(false);
      return;
    }

    const hasOthers = selectedOptions.some(
      (opt) => opt.value === "others_group"
    );

    // Expand "Others" group to actual employee entries
    const expandedSelection = selectedOptions.flatMap((opt) =>
      opt.value === "others_group"
        ? employeeOptions.filter((emp) => emp.return_type !== "1")
        : opt
    );

    handleEmployeeChange(expandedSelection);

    // Determine if all employees were selected
    const allEmployeeValues = employeeOptions.map((emp) => emp.value);
    const selectedValues = expandedSelection.map((emp) => emp.value);
    const isAll = allEmployeeValues.every((val) =>
      selectedValues.includes(val)
    );
    setIsAllSelected(isAll);
  };

  const toggleSelectAll = () => {
    if (isAllSelected) {
      // Deselect all
      handleEmployeeChange([]);
      setIsAllSelected(false);
    } else {
      // Select all employees (both return_type === "1" and !== "1")
      const selected = employeeOptions.map((emp) => emp);
      handleEmployeeChange(selected);
      setIsAllSelected(true);
    }
  };

  const employeeOptions = useMemo(() =>
    salesEmployees.map((employee) => ({
      value: employee.username,
      label: employee.username,
      return_type: employee.return_type,
    })), [salesEmployees]
  );  

  const transformedEmployeeOptions = [
    ...employeeOptions.filter((emp) => emp.return_type === "1"),
    {
      label: "Others",
      value: "others_group",
      isOthersGroup: true,
    },
  ];

  const selectedOptions = useMemo(() => {
    if (isCoordinator) {
      return employeeOptions.find(
        (employee) =>
          employee.value === sessionStorage.getItem("sales_person")
      );
    }
  
    const selectedMain = employeeOptions.filter(
      (emp) =>
        emp.return_type === "1" && selectedEmployee.includes(emp.value)
    );
  
    const selectedOthers = employeeOptions.filter(
      (emp) =>
        emp.return_type !== "1" && selectedEmployee.includes(emp.value)
    );
  
    const othersSelected =
      selectedOthers.length > 0 &&
      selectedOthers.length ===
        employeeOptions.filter((emp) => emp.return_type !== "1").length;
  
    return [
      ...selectedMain,
      ...(othersSelected
        ? [
            {
              label: "Others",
              value: "others_group",
              isOthersGroup: true,
            },
          ]
        : selectedOthers),
    ];
  }, [isCoordinator, selectedEmployee, employeeOptions]);
  

  return (
    <StyledCardNew>
      <Card.Body>
        <Form.Group controlId="salesEmployeeSelect">
          <Form.Label>Select Sales Employee(s):</Form.Label>
          {!isCoordinator && (
            <div className="mb-2 d-flex gap-2">
              <Button
                variant="outline-primary"
                className="btn-sm"
                style={buttonStyle}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = "#9056b3";
                  e.target.style.color = "#fff";
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = "transparent";
                  e.target.style.color = "#9056b3";
                }}
                onClick={toggleSelectAll}
              >
                {isAllSelected ? "Deselect All" : "Select All"}
              </Button>
            </div>
          )}

          <Select
            isMulti
            options={transformedEmployeeOptions}
            value={selectedOptions}
            onChange={handleEmployeeSelectChange}
            styles={{
              control: (base) => ({
                ...base,
                borderRadius: "8px",
                padding: "2px",
                fontSize: "1rem",
                border: "2px solid #ddd",
                backgroundColor: "#f7f7f7",
                transition: "border-color 0.3s",
                boxShadow: "inset 0 1px 3px rgba(0, 0, 0, 0.1)",
              }),
            }}
          />
        </Form.Group>

        {selectedEmployee.length > 0 && (
          <SalesSummary className="SalesSummary">
            <h4 style={{ fontSize: "16px" }}>
              Monthly Sales for Selected Employees:
            </h4>
            <ul>
              <>
                <li>This Month Sales: ₹{employeeSales.toLocaleString()}</li>
                <li>
                  Target Sales:{" "}
                  <span style={{ color: "green", fontWeight: 500 }}>
                    ₹{targetSale.toLocaleString()}
                  </span>
                </li>
                <li className="status">
                  <span>
                    {status === "success" ? (
                      <FaCheckCircle color="#28a745" size={20} />
                    ) : (
                      <FaTimesCircle color="#dc3545" size={20} />
                    )}
                  </span>
                  <span>
                    Target{" "}
                    {status === "success" ? (
                      <span style={{ color: "#28a745" }}>Reached</span>
                    ) : (
                      <span style={{ color: "#dc3545" }}>Not Reached</span>
                    )}
                  </span>
                  {status !== "success" && (
                    <span style={{ color: "#dc3545" }}>
                      ₹{difference.toLocaleString()} more needed
                    </span>
                  )}
                </li>
              </>
            </ul>
          </SalesSummary>
        )}
      </Card.Body>
    </StyledCardNew>
  );
};

export default SalesEmployeeCard;
