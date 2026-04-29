import React, { useState } from 'react';
import PropTypes from 'prop-types';
import Modal from 'react-modal';
import styled from 'styled-components';

// Styled components for professional design
const StyledModal = styled(Modal)`
  max-width: 500px;
  margin: 160px auto;
  padding: 20px;
  border-radius: 8px;
  background-color: #ffffff;
  box-shadow: 0px 4px 20px rgba(0, 0, 0, 0.3);
  outline: none;
  position: relative;
  opacity: 0;
  transform: translateY(-20px);
  transition: opacity 0.3s ease, transform 0.3s ease;

  &.ReactModal__Content--after-open {
    opacity: 1;
    transform: translateY(0);
  }

  &.ReactModal__Content--before-close {
    opacity: 0;
    transform: translateY(-20px);
  }
`;

const ModalHeader = styled.h2`
  font-size: 24px;
  margin-bottom: 20px;
  text-align: center;
  color: #333;
`;

const FilterOptions = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 45%;

  label {
    font-size: 18px;
    margin-bottom: 10px;
    cursor: pointer;
    color: #555;
  }

  input {
    margin-right: 8px;
  }
`;

const Select = styled.select`
  padding: 10px;
  width: 100%;
  font-size: 16px;
  border-radius: 4px;
  border: 1px solid #ccc;
  background-color: #f9f9f9;
  margin-bottom: 20px;
  transition: border-color 0.3s;

  &:focus {
    border-color: #007bff;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  justify-content: space-between;
`;

const Button = styled.button`
  padding: 10px 20px;
  font-size: 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.3s;

  &:first-child {
    background: #28a745;
    color: #fff;

    &:hover {
      background: #218838;
    }
  }

  &:last-child {
    background: #dc3545;
    color: #fff;

    &:hover {
      background: #c82333;
    }
  }
`;

const FilterModal = ({ isOpen, handleClose, onApplyFilter, currentFilterType }) => {
    const [filterType, setFilterType] = useState(currentFilterType || 'months');
    const [filterValue, setFilterValue] = useState(1);

    const handleFilterTypeChange = (e) => {
        const selectedType = e.target.value;
        setFilterType(selectedType);
        setFilterValue(selectedType === 'months' ? 1 : 1);
    };

    const handleFilterValueChange = (e) => {
        setFilterValue(e.target.value);
    };

    const applyFilter = () => {
        const filter = filterType === 'months'
            ? { type: 'months', value: parseInt(filterValue) }
            : { type: 'weeks', value: parseInt(filterValue) };

        console.log("Applying filter:", filter);
        onApplyFilter(filter);
        handleClose();
    };

    return (
        <StyledModal
            isOpen={isOpen}
            onRequestClose={handleClose}
            contentLabel="Filter Modal"
            className="filter-modal"
            overlayClassName="modal-overlay"
            closeTimeoutMS={300}
            ariaHideApp={false}
        >
            <ModalHeader>Filter Data</ModalHeader>
            <FilterOptions>
                <FilterGroup>
                    <label>
                        <input
                            type="radio"
                            value="months"
                            checked={filterType === 'months'}
                            onChange={handleFilterTypeChange}
                        />
                        Months
                    </label>
                </FilterGroup>
                <FilterGroup>
                    <label>
                        <input
                            type="radio"
                            value="weeks"
                            checked={filterType === 'weeks'}
                            onChange={handleFilterTypeChange}
                        />
                        Weeks
                    </label>
                </FilterGroup>
            </FilterOptions>
            <Select value={filterValue} onChange={handleFilterValueChange}>
                {filterType === 'months' ? (
                    <>
                        <option value={1}>1 Month</option>
                        <option value={3}>3 Months</option>
                        <option value={6}>6 Months</option>
                    </>
                ) : (
                    <>
                        <option value={1}>This Week</option>
                        <option value={4}>4 Weeks</option>
                        <option value={10}>10 Weeks</option>
                        <option value={20}>20 Weeks</option>
                    </>
                )}
            </Select>
            <ButtonGroup>
                <Button onClick={applyFilter}>Apply Filter</Button>
                <Button onClick={handleClose}>Close</Button>
            </ButtonGroup>
        </StyledModal>
    );
};

FilterModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    handleClose: PropTypes.func.isRequired,
    onApplyFilter: PropTypes.func.isRequired,
    currentFilterType: PropTypes.string,
};

export default FilterModal;
