import React, { useState } from 'react';
import { BASE_URL } from '../../config/apiConfig';

const PriorityModal = ({ isOpen, onClose, row, onUpdate }) => {
  const [selectedPriority, setSelectedPriority] = useState(row?.Priority || '');
  const [isUpdating, setIsUpdating] = useState(false);

  const priorities = [
    { value: 'scp_High', label: 'High', color: '#ff4757' },
    { value: 'scp_Medium', label: 'Medium', color: '#ffa502' },
    { value: 'scp_Low', label: 'Low', color: '#2ed573' }
  ];

  const handleUpdate = async () => {
    if (!selectedPriority || !row) return;

    setIsUpdating(true);
    try {
      const response = await fetch(`${BASE_URL}/patchCallPriority`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ServiceCallID: row.ServiceCallID, 
          source: row.source,
          Priority: selectedPriority
        })
      });

      if (response.ok) {
        onUpdate(row.ServiceCallID, selectedPriority); // Update the local state
        onClose();
      } else {
        alert('Failed to update priority');
      }
    } catch (error) {
      console.error('Error updating priority:', error);
      alert('Error updating priority');
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '24px',
        borderRadius: '12px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
        minWidth: '320px',
        maxWidth: '400px'
      }}>
        <h3 style={{ 
          margin: '0 0 16px 0', 
          fontSize: '18px',
          fontWeight: '600'
        }}>
          Change Priority - {row?.CustomerName}
        </h3>
        
        <div style={{ marginBottom: '20px' }}>
          {priorities.map((priority) => (
            <div 
              key={priority.value}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px',
                marginBottom: '8px',
                borderRadius: '8px',
                cursor: 'pointer',
                backgroundColor: selectedPriority === priority.value ? '#f0f9ff' : 'transparent',
                border: selectedPriority === priority.value ? '2px solid #0ea5e9' : '2px solid transparent'
              }}
              onClick={() => setSelectedPriority(priority.value)}
            >
              <input
                type="radio"
                name="priority"
                value={priority.value}
                checked={selectedPriority === priority.value}
                onChange={() => setSelectedPriority(priority.value)}
                style={{ marginRight: '12px' }}
              />
              <span
                style={{
                  padding: "4px 8px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  fontWeight: "600",
                  textTransform: "uppercase",
                  backgroundColor: priority.color,
                  color: 'white',
                  marginRight: '8px'
                }}
              >
                {priority.label}
              </span>
              <span>{priority.label} Priority</span>
            </div>
          ))}
        </div>

        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'flex-end'
        }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              backgroundColor: 'white',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleUpdate}
            disabled={isUpdating || !selectedPriority}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: isUpdating ? '#9ca3af' : '#3b82f6',
              color: 'white',
              cursor: isUpdating ? 'not-allowed' : 'pointer'
            }}
          >
            {isUpdating ? 'Updating...' : 'Update Priority'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PriorityModal;