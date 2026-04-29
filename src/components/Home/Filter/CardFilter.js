import React, { useState } from "react";
import { Modal, Button } from "react-bootstrap";
import styled from "styled-components";
import PropTypes from 'prop-types';

// Styled modal for filter
const StyledModal = styled(Modal)`
  /* Styles preserved as per the provided code */
  .modal-content {
    position: relative;
    top: 150px;
    left: 400px;
    border-radius: 12px;
    padding: 20px;
    background-color: #ffffff;
    box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.1);

    label {
      font-size: 16px;
      margin-left: -10px;
      color: #555555;
    }

    select,
    input {
      width: 100%;
      padding: 10px;
      margin-bottom: 15px;
      border-radius: 8px;
      border: 1px solid #ccc;
    }

    .modal-footer {
      display: flex;
      justify-content: space-between;
    }

    button {
      padding: 10px 20px;
      border-radius: 8px;
      font-weight: 600;

      &:first-of-type {
        background-color: #ff5722;
        border: none;
        color: white;
      }

      &:last-of-type {
        background-color: #999;
        border: none;
        color: white;
      }
    }
  }

  @media (max-width: 768px) {
    .modal-content {
      left: 20px;
      top: 100px;
      padding: 15px;

      label {
        font-size: 14px;
      }

      select,
      input {
        padding: 8px;
        font-size: 14px;
      }

      .radiooptions {
        flex-direction: column;
        align-items: flex-start;

        label {
          font-size: 14px;
        }

        input {
          margin-right: 10px;
        }
      }

      button {
        padding: 8px 15px;
        font-size: 14px;
      }
    }
  }
`;

const FilterComponent = ({
  open,
  handleClose,
  onApplyFilter,
  currentFilterType,
}) => {
  const [filterType, setFilterType] = useState(currentFilterType || "months");
  const [targetMonths, setTargetMonths] = useState(1);
  const [targetWeeks, setTargetWeeks] = useState(4);

  const handleApply = () => {
    const filter =
      filterType === "months"
        ? { type: "months", value: targetMonths }
        : { type: "weeks", value: targetWeeks };

    console.log("Applying filter:", filter); 
    onApplyFilter(filter);
    handleClose(); 
  };

  return (
    <StyledModal
      show={open}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
    >
      <Modal.Header closeButton>
        <Modal.Title>Filter Options</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div>
          <label>Select Filter Type</label>
          <div
            className="radiooptions"
            style={{ display: "flex", alignItems: "center", gap: "15px" }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <input
                type="radio"
                id="weekFilter"
                name="filterType"
                value="weeks"
                checked={filterType === "weeks"}
                onChange={() => setFilterType("weeks")}
                style={{ cursor: "pointer", marginRight: "30px" }}
              />
              <label htmlFor="weekFilter" style={{ cursor: "pointer" }}>
                Weeks
              </label>
            </div>

            <div style={{ display: "flex", alignItems: "center" }}>
              <input
                type="radio"
                id="monthFilter"
                name="filterType"
                value="months"
                checked={filterType === "months"}
                onChange={() => setFilterType("months")}
                style={{ cursor: "pointer", marginRight: "30px" }}
              />
              <label htmlFor="monthFilter" style={{ cursor: "pointer" }}>
                Months
              </label>
            </div>
          </div>

          {filterType === "weeks" ? (
            <div>
              <label htmlFor="weekTarget">Select Target Weeks</label>
              <select
                id="weekTarget"
                value={targetWeeks}
                onChange={(e) => setTargetWeeks(Number(e.target.value))}
              >
                <option value="1">This Week</option>
                <option value="4">Last 4 Weeks</option>
                <option value="10">Last 10 Weeks</option>
                <option value="20">Last 20 Weeks</option>
              </select>
            </div>
          ) : (
            <div>
              <label htmlFor="monthTarget">Select Target Months</label>
              <select
                id="monthTarget"
                value={targetMonths}
                onChange={(e) => setTargetMonths(Number(e.target.value))}
              >
                <option value="1">Last 1 Month</option>
                <option value="3">Last 3 Months</option>
                <option value="6">Last 6 Months</option>
              </select>
            </div>
          )}
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="primary" onClick={handleApply}>
          Apply Filter
        </Button>
        <Button variant="secondary" onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>
    </StyledModal>
  );
};

// PropTypes validation
FilterComponent.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  onApplyFilter: PropTypes.func.isRequired,
  currentFilterType: PropTypes.string,
};

export default FilterComponent;
